import {DurableObject} from "cloudflare:workers";

const HOUR=3600000;
const POLICIES=Object.freeze({
  consultar:{limit:120,interval:HOUR,object:"cadastro-global-v1"},
  enviar:{limit:30,interval:HOUR,object:"cadastro-global-v1"},
  homologacao:{limit:3,interval:60000,object:"cadastro-homologacao-v1"}
});
const SECRET=/^[A-Za-z0-9_-]{43}$/;
const encoder=new TextEncoder();
const reply=(status,extra={})=>new Response(null,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff",...extra}});
function actionFor(request){
  const url=new URL(request.url);
  if(request.method!=="POST"||request.url.includes("?")||
     request.headers.has("transfer-encoding")||!["0",null].includes(request.headers.get("content-length")))return null;
  const match=/^\/v1\/(consultar|enviar|homologacao)$/.exec(url.pathname);
  return match?.[1]??null;
}
async function emptyBody(request){
  if(request.body===null)return true;
  // Some runtime adapters expose an empty stream for Content-Length: 0.
  // Reject unknown-length streams and any actual data without retaining it.
  if(request.headers.get("content-length")!=="0")return false;
  const reader=request.body.getReader();
  let timeout;
  try{
    return await Promise.race([reader.read().then(chunk=>chunk.done===true),new Promise(resolve=>{timeout=setTimeout(()=>resolve(false),1000);})]);
  }catch{return false;}
  finally{if(timeout)clearTimeout(timeout);void reader.cancel().catch(()=>{});}
}
async function authorized(request,secret){
  if(typeof secret!=="string"||!SECRET.test(secret))return false;
  const token=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(request.headers.get("authorization")||"")?.[1];
  if(!token)return false;
  const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",encoder.encode(token)),crypto.subtle.digest("SHA-256",encoder.encode(secret))]);
  return crypto.subtle.timingSafeEqual(a,b);
}
export function windowBounds(now,interval){
  const start=Math.floor(now/interval)*interval;
  return {start,end:start+interval};
}
export default {
  async fetch(request,env){
    try{
      if(new URL(request.url).protocol!=="https:")return reply(404);
      const action=actionFor(request);
      if(!action||!await authorized(request,env.COUNTER_SHARED_SECRET)||!await emptyBody(request))return reply(404);
      // A fixed name, not a request-derived identity. No headers, body, user ID,
      // source IP or authentication secret forwarded to the storage object.
      const policy=POLICIES[action];
      const stub=env.COUNTERS.get(env.COUNTERS.idFromName(policy.object));
      const result=await stub.fetch(new Request("https://counter.internal/v1/"+action,{method:"POST"}));
      if(result.status===204)return reply(204);
      if(result.status===429){
        const after=result.headers.get("retry-after");
        return reply(429,after&&/^\d{1,4}$/.test(after)?{"Retry-After":after}:{});
      }
      return reply(503);
    }catch{return reply(503);}
  }
};
export class CadastroCounter extends DurableObject{
  constructor(ctx,env){
    super(ctx,env);
    this.storage=ctx.storage;
    this.sql=ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS counters (bucket TEXT PRIMARY KEY CHECK(bucket IN ('consultar','enviar','homologacao')), expires INTEGER NOT NULL, count INTEGER NOT NULL CHECK(count BETWEEN 0 AND 120))");
  }
  async fetch(request){
    try{
      const action=actionFor(request);
      if(!action||new URL(request.url).hostname!=="counter.internal"||!await emptyBody(request))return reply(404);
      // Object identity is bound to one fixed group; the public Worker never
      // dispatches arbitrary object IDs, and there is no direct public DO URL.
      const policy=POLICIES[action],now=Date.now(),{end}=windowBounds(now,policy.interval);
      const granted=this.storage.transactionSync(()=>{
        this.sql.exec("DELETE FROM counters WHERE expires <= ?",now);
        const row=this.sql.exec("SELECT count,expires FROM counters WHERE bucket = ?",action).toArray()[0];
        if(row&&row.count>=policy.limit)return false;
        this.sql.exec("INSERT INTO counters(bucket, expires, count) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET expires=excluded.expires,count=counters.count+1",action,end);
        return true;
      });
      // Expired aggregates are removed both on access and via one alarm, even
      // if the object receives no subsequent traffic. No history or request logs.
      await this.scheduleExpiry();
      if(!granted)return reply(429,{"Retry-After":String(Math.max(1,Math.ceil((end-now)/1000)))});
      return reply(204);
    }catch{return reply(503);}
  }
  async scheduleExpiry(){
    const row=this.sql.exec("SELECT MIN(expires) AS next FROM counters").one();
    if(row.next===null){await this.storage.deleteAlarm();return;}
    const next=Number(row.next);
    if(await this.storage.getAlarm()!==next)await this.storage.setAlarm(next);
  }
  async alarm(){
    this.sql.exec("DELETE FROM counters WHERE expires <= ?",Date.now());
    await this.scheduleExpiry();
  }
}
