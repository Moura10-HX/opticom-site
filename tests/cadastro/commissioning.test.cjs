/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS test harness imports separately compiled TypeScript. */
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {createHash,randomBytes}=require("node:crypto");
const path=require("node:path");
const root=process.env.CADASTRO_TEST_COMPILED;
if(!root)throw Error("Compiled test path required.");
const pending=[];
global.fetch=async (url,options)=>{
  // Never permit any network. Exercise the actual installed Resend SDK.
  assert.equal(String(url),"https://api.resend.com/emails");
  pending.push({url:String(url),options});
  return new Response(JSON.stringify({id:"test-synthetic-id"}),{status:200,headers:{"Content-Type":"application/json"}});
};
const {createCommissioningHandler,commissioningConfig,commissioningMessage}=require(path.join(root,"commissioning.js"));
const {registrationEnabled}=require(path.join(root,"server.js"));
const now=Date.parse("2027-01-01T00:02:00Z");
const token=randomBytes(32).toString("base64url");
const env={
 CADASTRO_RESEND_TEST_ENABLED:"1",CADASTRO_RESEND_TEST_NOT_BEFORE:"2027-01-01T00:00:00Z",CADASTRO_RESEND_TEST_EXPIRES_AT:"2027-01-01T00:15:00Z",
 CADASTRO_RESEND_TEST_TOKEN_SHA256:createHash("sha256").update(token).digest("hex"),CADASTRO_RESEND_API_KEY:"re_fake_only_mock_credential",
 CADASTRO_FROM_EMAIL:"Opticom Cadastro <cadastro@mailer.opticom.com.br>"
};
const request=({method="POST",url="https://www.opticom.com.br/api/cadastro/teste-resend",body,headers={}}={})=>new Request(url,{
 method,body,headers:{host:"www.opticom.com.br",origin:"https://www.opticom.com.br",authorization:"Bearer "+token,...headers}
});
const assertUnavailable=async response=>{
 assert.equal(response.status,404);assert.deepEqual(await response.json(),{status:"unavailable"});
 assert.match(response.headers.get("cache-control"),/no-store/);assert.match(response.headers.get("x-robots-tag"),/noindex/);
};
test("closed by default; no bypass of real intake, via any flag, or wrong/missing key, sender, token digest/window",async()=>{
 assert.equal(registrationEnabled(),false);
 for(const changes of [{CADASTRO_RESEND_TEST_ENABLED:"0"},{OPTICOM_CADASTRO_PREVIEW:"1"},{CADASTRO_RESEND_API_KEY:undefined,RESEND_API_KEY:"re_other_key_never_use"},{CADASTRO_FROM_EMAIL:"financeiro@opticom.com.br"},{CADASTRO_FROM_EMAIL:"cadastro@opticom.com.br"},{CADASTRO_RESEND_TEST_TOKEN_SHA256:"invalid"},{CADASTRO_RESEND_TEST_EXPIRES_AT:"2027-01-01T00:01:00Z"},{CADASTRO_RESEND_TEST_NOT_BEFORE:"2027-01-01T00:03:00Z"},{CADASTRO_RESEND_TEST_EXPIRES_AT:"2027-01-01T00:16:00Z"},{CADASTRO_RESEND_TEST_EXPIRES_AT:"2027-02-30T00:15:00Z"}]){
  const handler=createCommissioningHandler({env:{...env,...changes},now:()=>now,send:()=>{throw Error("must not send")}});
  await assertUnavailable(await handler(request()));
 }
});
test("wrong origin/host/forwarded host, method, token, query and nonempty payload rejected",async()=>{
 const handler=createCommissioningHandler({env,now:()=>now,takeRate:()=>true,send:()=>{throw Error("must not send")}});
 for(const opts of [
 {headers:{origin:"https://evil.invalid"}},{headers:{origin:"https://opticom.com.br"}},{headers:{host:"evil.invalid"}},{headers:{"x-forwarded-host":"evil.invalid"}},{method:"GET"},{headers:{authorization:""}},{headers:{authorization:"Bearer "+"A".repeat(43)}},{url:"https://www.opticom.com.br/api/cadastro/teste-resend?x=1"},{body:"{}"},{headers:{"content-length":"2"}},{headers:{"transfer-encoding":"chunked"}}]){
  await assertUnavailable(await handler(request(opts)));
 }
});
test("rate limit and expiration at exact boundary",async()=>{
 await assertUnavailable(await createCommissioningHandler({env,now:()=>now,takeRate:()=>false})(request()));
 await assertUnavailable(await createCommissioningHandler({env,now:()=>Date.parse(env.CADASTRO_RESEND_TEST_EXPIRES_AT)})(request()));
});
test("actual Resend SDK mock: fixed sender/recipient/content, opaque idempotency, no token in payload, no retry",async()=>{
 const handler=createCommissioningHandler({env,now:()=>now,takeRate:()=>true});
 const response=await handler(request());
 assert.equal(response.status,200);assert.deepEqual(await response.json(),{status:"accepted"});
 assert.match(response.headers.get("cache-control"),/no-store/);
 assert.equal(pending.length,1);
 const {options}=pending[0],headers=new Headers(options.headers),body=JSON.parse(options.body);
 assert.equal(headers.get("authorization"),"Bearer "+env.CADASTRO_RESEND_API_KEY);
 assert.equal(body.from,"Opticom Cadastro <cadastro@mailer.opticom.com.br>");
 assert.deepEqual(body.to,["financeiro@opticom.com.br"]);
 assert.match(body.subject,/^\[TESTE FICTÍCIO\] Novo cadastro Opticom — protocolo CAD-[A-F0-9]{32}$/);
 assert.match(body.text,/Não cadastrar no ERP SAO/);
 assert.match(body.text,/01 — DADOS DA EMPRESA/);assert.match(body.text,/04 — PERFIL COMERCIAL/);
 assert.ok(!JSON.stringify(body).includes(token));assert.equal(body.reply_to,undefined);
 assert.equal(body.cc,undefined);assert.equal(body.bcc,undefined);assert.equal(body.html,undefined);
 assert.match(headers.get("idempotency-key"),/^opticom-resend-test-[a-f0-9]{64}$/);
 await assertUnavailable(await handler(request()));assert.equal(pending.length,1);
 const config=commissioningConfig(env,now);
 assert.deepEqual(commissioningMessage(config),commissioningMessage(commissioningConfig(env,now)));
});
test("concurrent requests consume only one attempt",async()=>{
 let calls=0,release;
 const waiting=new Promise(resolve=>release=resolve);
 const handler=createCommissioningHandler({env,now:()=>now,takeRate:()=>true,send:async()=>{calls++;await waiting;return {data:{id:"mock"}};}});
 const first=handler(request());
 await assertUnavailable(await handler(request()));assert.equal(calls,1);release();
 assert.equal((await first).status,200);
});
test("ambiguous exceptions/provider errors/missing provider id return opaque uncertainty and consume attempt",async()=>{
 for(const send of [async()=>{throw Error("secret never returned")},async()=>({error:{message:"secret"},data:null}),async()=>({data:{}})]){
  const handler=createCommissioningHandler({env,now:()=>now,takeRate:()=>true,send});
  const response=await handler(request());assert.equal(response.status,503);assert.deepEqual(await response.json(),{status:"uncertain"});
  await assertUnavailable(await handler(request()));
 }
});
