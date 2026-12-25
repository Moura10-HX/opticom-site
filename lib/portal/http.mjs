const COOKIE="__Secure-opticom_portal",ENROLL="__Secure-opticom_enroll",path="/cadastro/administracao";
const responseHeaders={"Cache-Control":"private, no-store, max-age=0","Pragma":"no-cache","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","Vary":"Cookie"};
function json(body,status=200,token,enroll){
 const headers=new Headers(responseHeaders);
 if(token!==undefined)headers.set("Set-Cookie",COOKIE+"="+token+"; Secure; HttpOnly; SameSite=Strict; Path="+path+"; Max-Age="+(token?28800:0));
 if(enroll!==undefined)headers.append("Set-Cookie",ENROLL+"="+enroll+"; Secure; HttpOnly; SameSite=Strict; Path="+path+"; Max-Age="+(enroll?600:0));
 return Response.json(body,{status,headers});
}
export const unavailable=()=>json({error:"Não encontrado."},404);
function cookie(request,name=COOKIE){
 const matches=(request.headers.get("cookie")||"").split(";").map(v=>v.trim()).filter(v=>v.startsWith(name+"="));
 return matches.length===1?matches[0].slice(name.length+1):null;
}
export async function portalGet(request,runtime){
 if(!runtime)return unavailable();
 try {
  const service=runtime.service,p=await service.principal(cookie(request));
  if(!p)return json({error:"Sessão não autenticada."},401);
  const url=new URL(request.url),view=url.searchParams.get("view")||"session";
  if(view==="session")return json({authenticated:true,role:p.role,csrf:p.csrf});
  if(view==="list")return json({items:await service.list(p)});
  if(view==="detail"){
   const detail=await service.detail(p,url.searchParams.get("protocol"));
   return detail?json(detail):json({error:"Cadastro não encontrado."},404);
  }
  if(view==="retention"){
   if(p.role!=="admin")return json({error:"Acesso não autorizado."},403);
   return json({items:await service.retention(p)});
  }
  return unavailable();
 }catch{return json({error:"Serviço indisponível."},503);}
}
export async function portalPost(request,runtime,smallJson){
 if(!runtime)return unavailable();
 if(request.headers.get("origin")!==runtime.origin)return json({error:"Origem não permitida."},403);
 let obj;try{obj=await smallJson(request,8000);if(!obj||typeof obj!=="object"||Array.isArray(obj))throw Error("Invalid JSON");}catch{return json({error:"Dados inválidos."},400);}
 try{
  const service=runtime.service;
  if(obj.action==="activation-start"){
   const activation=await service.startActivation(obj.login,obj.token);
   if(!activation)return json({error:"Convite inválido, expirado ou limitado."},401);
   return json({secret:activation.secret,csrf:activation.csrf},200,undefined,activation.enrollmentToken);
  }
  if(obj.action==="activation-finish"){
   const ok=await service.finishActivation(cookie(request,ENROLL),request.headers.get("x-csrf-token"),obj.password,obj.code);
   if(!ok)return json({error:"Dados inválidos ou ativação expirada. Confira a senha e o código."},400);
   return json({success:true},200,undefined,"");
  }
  if(obj.action==="login"){
   const token=await service.login(obj.login,obj.password,obj.code);
   if(!token)return json({error:"Credenciais inválidas ou tentativa limitada."},401);
   const old=await service.principal(cookie(request));if(old)await service.logout(old);
   return json({success:true},200,token);
  }
  const p=await service.principal(cookie(request));
  if(!p)return json({error:"Sessão não autenticada."},401);
  if(!service.csrf(p,request.headers.get("x-csrf-token")))return json({error:"Verificação de segurança inválida."},403);
  if(obj.action==="logout"){await service.logout(p);return json({success:true},200,"");}
  if(!["status","transfer","hold","release_hold"].includes(obj.action))return json({error:"Ação não permitida."},400);
  if(["hold","release_hold"].includes(obj.action)&&p.role!=="admin")return json({error:"Acesso não autorizado."},403);
  const mutation={type:obj.action,status:obj.status,confirm:obj.confirm,reason:obj.reason,reviewAt:obj.reviewAt};
  const meta=await service.mutate(p,obj.protocol,obj.version,mutation);
  return meta?json({meta}):json({error:"Alteração não permitida ou cadastro atualizado."},409);
 }catch{return json({error:"Serviço indisponível."},503);}
}
