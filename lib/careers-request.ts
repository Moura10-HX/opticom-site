import { CAREERS_BODY_LIMIT } from "./careers-schema";
import { careersDeliveryConfigured,parseCandidate,sendCareersMail,type Candidate } from "./careers-mail";
import { rateAvailable,result,smallJson } from "./cadastro/server";
import { publicTurnstileSiteKey,turnstileHostname,verifyTurnstile,type Verification } from "./cadastro/turnstile";

type Dependencies={configured:()=>boolean;allowRead:()=>boolean;verify:(token:unknown,origin:string)=>Promise<Verification>;allowDelivery:()=>boolean;send:(candidate:Candidate)=>Promise<boolean>};
const production:Dependencies={
 configured:()=>!!publicTurnstileSiteKey()&&careersDeliveryConfigured(),
 allowRead:()=>rateAvailable("careers-read",30,60_000),
 verify:(token,origin)=>verifyTurnstile(token,"careers_submit",origin),
 allowDelivery:()=>rateAvailable("careers-send-minute",3,60_000)&&rateAvailable("careers-send-hour",15,3_600_000),
 send:sendCareersMail,
};
const reply=(status:number,code:string)=>result({success:status===200,code},status);
export async function handleCareersRequest(request:Request,deps:Dependencies=production):Promise<Response> {
 const origin=request.headers.get("origin");
 if(!origin||!turnstileHostname(origin))return reply(403,"origin");
 if(!deps.configured())return reply(503,"unavailable");
 if(!deps.allowRead())return reply(429,"limited");
 let body:unknown;
 try{body=await smallJson(request,CAREERS_BODY_LIMIT);}catch{return reply(400,"invalid");}
 const candidate=parseCandidate(body);
 if(!candidate)return reply(400,"invalid");
 try{
   const verified=await deps.verify((body as Record<string,unknown>).turnstileToken,origin);
   if(verified!=="ok")return reply(verified==="invalid"?403:503,verified==="invalid"?"security_invalid":"unavailable");
   if(!deps.allowDelivery())return reply(429,"limited");
   return await deps.send(candidate)?reply(200,"sent"):reply(503,"delivery");
 }catch{return reply(503,"delivery");}
}
