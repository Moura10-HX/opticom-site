import {demoCnpjs,normalizeCnpj,parseRegistration} from "@/lib/cadastro/schema";
import {allowedOrigin,previewRequest,registrationEnabled,result,smallJson,rateAvailable} from "@/lib/cadastro/server";
import {verifyTurnstile,publicTurnstileSiteKey} from "@/lib/cadastro/turnstile";
import {configuredDelivery,deliverRegistration} from "@/lib/cadastro/delivery";
import {submitByEmail} from "@/lib/cadastro/submission";
import {takeGlobalRate} from "@/lib/cadastro/global-rate";

export const runtime="nodejs";
export async function POST(request: Request) {
  const preview=previewRequest(request);
  // Structural gate remains false. No credential or environment flag opens
  // the public path until explicit approved release of this implementation.
  if(!preview&&!registrationEnabled())return result({error:"Envio de cadastro ainda indisponível."},404);
  if(!allowedOrigin(request))return result({error:"Origem não permitida."},403);
  const config=preview?null:configuredDelivery();
  if(!preview&&(!publicTurnstileSiteKey()||!config))return result({error:"Envio de cadastro ainda indisponível."},503);
  let body:unknown;
  try{body=await smallJson(request,20000);}catch{return result({error:"Dados inválidos."},400);}
  if(preview){
    const registration=parseRegistration(body);
    if(!registration||!demoCnpjs.some(id=>id===normalizeCnpj(registration.company.cnpj)))return result({error:"Revise o preenchimento com dados fictícios."},400);
    return result({simulated:true,message:"Simulação concluída. Nenhum cadastro foi gravado ou enviado."});
  }
  if(!config)return result({error:"Envio de cadastro ainda indisponível."},503);
  try{
    const response=await submitByEmail(body,{
      verify:token=>verifyTurnstile(token,"register_submit",request.headers.get("origin")),
      takeRate:()=>rateAvailable("envio-global",30,3600000),
      takeDistributedRate:()=>takeGlobalRate("enviar"),
      send:(registration,protocol)=>deliverRegistration(registration,config,protocol)
    });
    return result(response.body,response.status);
  }catch{return result({error:"Não foi possível confirmar o envio. Consulte a Opticom antes de repetir.",uncertain:true},503);}
}
