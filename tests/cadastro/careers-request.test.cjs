const {test}=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const compiled=process.env.CAREERS_TEST_COMPILED;
const {handleCareersRequest}=require(path.join(compiled,"careers-request.js"));
const {parseCandidate,buildCareersMail,sendCareersMail}=require(path.join(compiled,"careers-mail.js"));
const {CAREERS_BODY_LIMIT,CAREERS_PDF_LIMIT}=require(path.join(compiled,"careers-schema.js"));
const origin="https://www.opticom.com.br";
const pdf=Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n").toString("base64");
const fixture={name:"Pessoa Fictícia",email:"teste@example.invalid",whatsapp:"43900000000",area:"producao",accept:true,pdf,turnstileToken:"synthetic-careers"};
function request(body=fixture,overrides={}){
 const {headers={},...other}=overrides;
 return new Request(origin+"/api/candidatura",{method:"POST",headers:{Origin:origin,"Content-Type":"application/json",...headers},body:JSON.stringify(body),...other});
}
function deps(overrides={}){
 const calls={verify:0,send:0};
 return {calls,dep:{configured:()=>true,allowRead:()=>true,verify:async()=>{calls.verify++;return "ok";},allowDelivery:()=>true,send:async()=>{calls.send++;return true;},...overrides}};
}
test("only exact HTTPS Opticom origins; fail closed if configuration missing",async()=>{
 const {dep,calls}=deps();
 for(const bad of ["https://evil.example","https://opticom.com.br.evil.example","http://www.opticom.com.br","null",""]){
  assert.equal((await handleCareersRequest(request(fixture,{headers:{Origin:bad}}),dep)).status,403);
 }
 assert.equal((await handleCareersRequest(request(),{...dep,configured:()=>false})).status,503);
 assert.deepEqual(calls,{verify:0,send:0});
});
test("bounded payload, required fields, consent and canonical PDF format",async()=>{
 const {dep,calls}=deps();
 for(const invalid of [{...fixture,name:""},{...fixture,email:"evil\r\n@example.invalid"},{...fixture,whatsapp:"x"},{...fixture,area:"invalid"},{...fixture,accept:false},{...fixture,pdf:"abc="},{...fixture,pdf:Buffer.from("not a pdf").toString("base64")},{...fixture,pdf:Buffer.from("%PDF-1.4\n"+"x".repeat(100)).toString("base64")},{...fixture,pdf:Buffer.alloc(CAREERS_PDF_LIMIT+1).toString("base64")}]) {
  assert.equal(parseCandidate(invalid),null);
  assert.equal((await handleCareersRequest(request(invalid),dep)).status,400);
 }
 for(const r of [request(fixture,{headers:{"Content-Length":String(CAREERS_BODY_LIMIT+1)}}),request(fixture,{headers:{"Content-Type":"text/plain"}}),request(fixture,{body:"{"})])assert.equal((await handleCareersRequest(r,dep)).status,400);
 assert.deepEqual(calls,{verify:0,send:0});
});
test("oversized chunked body is cancelled and never reaches verification",async()=>{
 let cancelled=false;const stream=new ReadableStream({pull(c){c.enqueue(new Uint8Array(65536));},cancel(){cancelled=true;}});
 const {dep,calls}=deps();assert.equal((await handleCareersRequest(request(fixture,{body:stream,duplex:"half"}),dep)).status,400);
 assert.equal(cancelled,true);assert.deepEqual(calls,{verify:0,send:0});
});
test("verification, limits, send failure and provider IDs remain private",async()=>{
 for(const [overrides,status,code] of [[{allowRead:()=>false},429,"limited"],[{verify:async()=>"invalid"},403,"security_invalid"],[{verify:async()=>"unavailable"},503,"unavailable"],[{allowDelivery:()=>false},429,"limited"],[{send:async()=>false},503,"delivery"]]){
  const {dep}=deps(overrides);const r=await handleCareersRequest(request(),dep);assert.equal(r.status,status);assert.equal((await r.json()).code,code);
 }
 const {dep,calls}=deps();const r=await handleCareersRequest(request(),dep);
 assert.equal(r.status,200);assert.deepEqual(await r.json(),{success:true,code:"sent"});assert.deepEqual(calls,{verify:1,send:1});assert.match(r.headers.get("cache-control"),/no-store/);
});
test("Resend message contains fixed destination and PDF attachment; no real send",async()=>{
 const candidate=parseCandidate(fixture);assert.ok(candidate);
 const mail=buildCareersMail(candidate);assert.deepEqual(mail.to,["financeiro@opticom.com.br"]);assert.equal(mail.subject,"[Trabalhe Conosco] Nova candidatura");
 assert.deepEqual(mail.attachments,[{filename:"curriculo.pdf",content:pdf,content_type:"application/pdf"}]);assert.match(mail.text,/Pessoa Fictícia/);assert.equal("turnstileToken" in mail,false);
 const env={CADASTRO_RESEND_API_KEY:"re_synthetic_no_real_delivery",CADASTRO_FROM_EMAIL:"cadastro@mailer.opticom.com.br"};
 let calls=0;
 assert.equal(await sendCareersMail(candidate,env,async(url,opts)=>{calls++;assert.equal(url,"https://api.resend.com/emails");assert.equal(opts.redirect,"error");assert.deepEqual(JSON.parse(opts.body),mail);return Response.json({id:"12345678-1234-1234-1234-123456789abc"});}),true);
 assert.equal(calls,1);assert.equal(await sendCareersMail(candidate,{},()=>{throw Error("unexpected")}),false);
 assert.equal(await sendCareersMail(candidate,env,async()=>new Response("provider private failure",{status:500})),false);
});
test("production path uses distinct single-use action and fixed recipient with mocked providers",async()=>{
 process.env.CADASTRO_TURNSTILE_SITE_KEY="fake-site-local-only-abcdefghijkl";
 process.env.CADASTRO_TURNSTILE_SECRET_KEY="fake-secret-local-only-abcdefghijkl";
 process.env.CADASTRO_RESEND_API_KEY="re_synthetic_no_real_delivery";
 process.env.CADASTRO_FROM_EMAIL="cadastro@mailer.opticom.com.br";
 const orig=global.fetch;let action="contact_submit",send=0;
 global.fetch=async(url,opts)=>{
  if(url==="https://challenges.cloudflare.com/turnstile/v0/siteverify")return Response.json({success:true,action,hostname:"www.opticom.com.br",challenge_ts:new Date().toISOString()});
  if(url==="https://api.resend.com/emails"){send++;assert.deepEqual(JSON.parse(opts.body).to,["financeiro@opticom.com.br"]);return Response.json({id:"12345678-1234-1234-1234-123456789abc"});}
  throw Error("unexpected");
 };
 try{assert.equal((await handleCareersRequest(request({...fixture,turnstileToken:"wrongaction-careers"}))).status,403);action="careers_submit";assert.equal((await handleCareersRequest(request({...fixture,turnstileToken:"valid-careers-unique"}))).status,200);assert.equal((await handleCareersRequest(request({...fixture,turnstileToken:"valid-careers-unique"}))).status,403);assert.equal(send,1);}
 finally{global.fetch=orig;for(const k of ["CADASTRO_TURNSTILE_SITE_KEY","CADASTRO_TURNSTILE_SECRET_KEY","CADASTRO_RESEND_API_KEY","CADASTRO_FROM_EMAIL"])delete process.env[k];}
});
