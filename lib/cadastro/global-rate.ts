// Server-only fixed Worker endpoint. The configured workers.dev host must be
// the dedicated, verified Opticom Worker; no arbitrary URL, path or redirect.
export type GlobalRateAction="consultar"|"enviar"|"homologacao";
export type GlobalRateResult="allowed"|"limited"|"unavailable";
const HOST=/^opticom-cadastro-limit\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.workers\.dev$/;
const SECRET=/^[A-Za-z0-9_-]{43}$/;
export function globalRateConfig(env:NodeJS.ProcessEnv=process.env){
  const host=env.CADASTRO_GLOBAL_RATE_HOST,secret=env.CADASTRO_GLOBAL_RATE_SECRET;
  if(!host||!HOST.test(host)||!secret||!SECRET.test(secret))return null;
  return {host,secret};
}
export function globalRateConfigured(){
  return globalRateConfig()!==null;
}
export async function takeGlobalRate(action:GlobalRateAction):Promise<GlobalRateResult>{
  const config=globalRateConfig();
  if(!config||!["consultar","enviar","homologacao"].includes(action))return "unavailable";
  try{
    // No body, no client IP, CNPJ/CPF, forwarding headers, tokens, request
    // IDs or idempotency key. Only constant action and dedicated server secret.
    const response=await fetch("https://"+config.host+"/v1/"+action,{
      method:"POST",headers:{Authorization:"Bearer "+config.secret},
      cache:"no-store",redirect:"error",signal:AbortSignal.timeout(3500)
    });
    // No provider response body/metadata surfaced or logged. A timeout can
    // consume a slot; never retry automatically or fall back to local counters.
    if(response.status===204)return "allowed";
    void response.body?.cancel().catch(()=>{});
    return response.status===429?"limited":"unavailable";
  }catch{return "unavailable";}
}
