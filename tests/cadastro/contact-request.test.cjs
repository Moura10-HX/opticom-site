const {test}=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const compiled=process.env.CONTACT_MAIL_TEST_COMPILED;
const {handleContactRequest,CONTACT_BODY_LIMIT}=require(path.join(compiled,"contact-request.js"));
const {parseContact}=require(path.join(compiled,"contact-mail.js"));
const ts=require(path.join(compiled,"cadastro","turnstile.js"));
const origin="https://www.opticom.com.br";
const fixture={name:"Pessoa Fictícia",company:"Empresa Fictícia",whatsapp:"43900000000",email:"example@example.invalid",city:"Londrina",state:"PR",subject:"parceiro",message:"Teste sintético",turnstileToken:"synthetic-contact"};
function request(body=fixture,override={}){
 const {headers={},...other}=override;
 return new Request(origin+"/api/contact",{method:"POST",headers:{"Origin":origin,"Content-Type":"application/json",...headers},body:JSON.stringify(body),...other});
}
function deps(overrides={}){
 let verified=0,sent=0,limited=0;
 const dep={
   verify:async()=>{verified++;return "ok";},
   allowVerification:()=>true,
   allowDelivery:()=>{limited++;return true;},
   send:async()=>{sent++;return "provider-id-ignored";},
   ...overrides
 };
 return {dep,calls:()=>({verified,sent,limited})};
}
test("contact rejects foreign and missing origin before parsing or provider calls",async()=>{
 for(const bad of ["https://evil.example", "https://www.opticom.com.br.evil.example", "http://www.opticom.com.br","https://www.opticom.com.br:444","null",""]){
  const {dep,calls}=deps();const r=await handleContactRequest(request(fixture,{headers:{Origin:bad}}),dep);
  assert.equal(r.status,403);assert.equal((await r.json()).code,"origin");assert.deepEqual(calls(),{verified:0,sent:0,limited:0});
 }
 const {dep}=deps();assert.equal((await handleContactRequest(new Request(origin,{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"}),dep)).status,403);
});
test("contact rejects invalid JSON, content type, oversized declared and actual UTF-8/stream body without provider calls",async()=>{
 const {dep,calls}=deps(); const enc=new TextEncoder();let cancelled=false;
 const stream=new ReadableStream({pull(controller){controller.enqueue(enc.encode("x".repeat(8192)));},cancel(){cancelled=true;}});
 for(const r of [
   request(fixture,{headers:{"Content-Type":"text/plain"}}),
   request(fixture,{body:"{"}),
   request(fixture,{headers:{"Content-Length":String(CONTACT_BODY_LIMIT+1)}}),
   request(fixture,{body:stream,duplex:"half"}),
   request({...fixture,message:"x".repeat(CONTACT_BODY_LIMIT+1)}),
   request({...fixture,email:"x\x00@example.invalid"}),
   request({...fixture,name:null}),
 ]){
   const res=await handleContactRequest(r,dep);assert.equal(res.status,400);
 }
 assert.equal(cancelled,true);assert.deepEqual(calls(),{verified:0,sent:0,limited:0});
 assert.equal(parseContact({...fixture,email:"bad\x00address@example.invalid"}),null);
});
test("contact verifies the distinct action before delivery, separates rate budgets and does not expose provider IDs",async()=>{
 const sent=[];
 const {dep}=deps({verify:async(token,actualOrigin)=>{assert.equal(token,fixture.turnstileToken);assert.equal(actualOrigin,origin);return "ok";},send:async(value)=>{sent.push(value);return "never-return-provider-id";}});
 const res=await handleContactRequest(request(),dep);assert.equal(res.status,200);assert.equal(res.headers.get("cache-control"),"private, no-store, max-age=0");
 const data=await res.json();assert.equal(data.success,true);assert.equal(data.code,"sent");assert.equal("id" in data,false);
 assert.equal(sent.length,1);assert.equal("turnstileToken" in sent[0],false);
 for(const [overrides,status,code] of [
   [{allowVerification:()=>false},429,"limited"],
   [{verify:async()=>"invalid"},403,"security_invalid"],
   [{verify:async()=>"unavailable"},503,"security_unavailable"],
   [{allowDelivery:()=>false},429,"limited"],
 ]){
   let count=0;const {dep}=deps({...overrides,send:async()=>{count++;return null}});
   const result=await handleContactRequest(request(),dep);assert.equal(result.status,status);assert.equal((await result.json()).code,code);assert.equal(count,0);
 }
 const {dep:failed}=deps({send:async()=>{throw Error("PRIVATE_PROVIDER_ERROR");}});
 const out=await handleContactRequest(request(),failed);assert.equal(out.status,503);assert.doesNotMatch(await out.text(),/PRIVATE_PROVIDER_ERROR/);
});
test("production contact verification rejects other actions and replays; one valid synthetic request sends only once",async()=>{
 process.env.CADASTRO_TURNSTILE_SITE_KEY="fake-site-local-only-abcdefghijkl";
 process.env.CADASTRO_TURNSTILE_SECRET_KEY="fake-secret-local-only-abcdefghijkl";
 process.env.RESEND_API_KEY="re_synthetic_no_real_delivery";
 process.env.CONTACT_EMAIL="recipient@example.invalid";
 const original=global.fetch;let action="register_submit",verificationCalls=0,deliveryCalls=0;
 global.fetch=async(url,opts)=>{
   if(url==="https://challenges.cloudflare.com/turnstile/v0/siteverify"){
     verificationCalls++;
     assert.deepEqual([...opts.body.keys()],["secret","response"]);
     return Response.json({success:true,action,hostname:"www.opticom.com.br",challenge_ts:new Date().toISOString()});
   }
   if(url==="https://api.resend.com/emails"){
     deliveryCalls++;assert.equal(opts.redirect,"error");
     return Response.json({id:"12345678-1234-1234-1234-123456789abc"});
   }
   throw Error("Unexpected request");
 };
 try {
   assert.equal((await handleContactRequest(request({...fixture,turnstileToken:"synthetic-wrong-action"}))).status,403);
   action="contact_submit";
   assert.equal((await handleContactRequest(request({...fixture,turnstileToken:"synthetic-good-action"}))).status,200);
   assert.equal((await handleContactRequest(request({...fixture,turnstileToken:"synthetic-good-action"}))).status,403);
   assert.equal(verificationCalls,2);assert.equal(deliveryCalls,1);
 }finally{global.fetch=original;delete process.env.CADASTRO_TURNSTILE_SITE_KEY;delete process.env.CADASTRO_TURNSTILE_SECRET_KEY;delete process.env.RESEND_API_KEY;delete process.env.CONTACT_EMAIL;}
 assert.equal(ts.publicTurnstileSiteKey(),null);
});
