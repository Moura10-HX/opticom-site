/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS test harness imports separately compiled TypeScript. */
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {randomUUID}=require("node:crypto");
const path=require("node:path");
const root=process.env.CADASTRO_TEST_COMPILED;
if(!root)throw Error("Compiled test path required.");
const consentModule=require(path.join(root,"consent.js"));
const validConsent={version:consentModule.transferConsentVersion,accepted:true,acceptedAt:new Date().toISOString()};
const schema=require(path.join(root,"schema.js"));
const server=require(path.join(root,"server.js"));
const mail=require(path.join(root,"mail.js"));
const resend=require(path.join(root,"resend-mail.js"));
const delivery=require(path.join(root,"delivery.js"));
const submission=require(path.join(root,"submission.js"));
const turnstile=require(path.join(root,"turnstile.js"));
const fakeKey="re_synthetic_only_not_real";
const fixture=()=>Object.assign(schema.parseRegistration({
 company:{cnpj:"L9.J5B.YRT/0001-01",legalName:"ÓTICA DEMONSTRAÇÃO LTDA (FICTÍCIA)",tradeName:"Ótica Exemplo",status:"Ativa (simulada)",stateRegistration:"ISENTO",email:"contato@example.invalid",phone:"43900000000",whatsapp:"43900000001",cep:"86000000",street:"Rua Exemplo",number:"100",district:"Centro",city:"Londrina",uf:"PR",complement:"Sala fictícia"},
 administrator:{name:"Pessoa de Exemplo",cpf:"123.456.789-09",birthDate:"15/06/1980",whatsapp:"43900000002"},
 references:[{company:"Fornecedor fictício",phone:"43900000003"}],
 extra:{...schema.emptyExtra,businessType:"Ótica independente",interested:["Hayamax","Varilux","Zeiss","Hoya","Outros"],channel:"Loja física",origin:"Indicação",notes:"Somente exemplo fictício",marketing:false,acknowledged:true}
}),{transferConsent:validConsent});
const protocol=submission.submissionProtocol(randomUUID());
const all={
 CADASTRO_GLOBAL_RATE_HOST:"opticom-cadastro-limit.synthetic-test.workers.dev",CADASTRO_GLOBAL_RATE_SECRET:"A".repeat(43),CADASTRO_EMAIL_PROVIDER:"resend",CADASTRO_RESEND_API_KEY:fakeKey,CADASTRO_FROM_EMAIL:"Opticom Cadastro <cadastro@mailer.opticom.com.br>",
 OPTICOM_CADASTRO_PRIVACY_APPROVED:"1",OPTICOM_CADASTRO_EDGE_RATE_LIMIT_READY:"1",CADASTRO_RESEND_PROVIDER_APPROVED:"1",CADASTRO_RESEND_ACCOUNT_PROTECTED:"1",CADASTRO_FINANCE_MAILBOX_PROTECTED:"1",CADASTRO_INTERNATIONAL_TRANSFER_APPROVED:"1",CADASTRO_RESEND_TRANSFER_APPROVED:"1",CADASTRO_RESEND_RETENTION_APPROVED:"1",
 CADASTRO_TITAN_PROVIDER_APPROVED:"1",CADASTRO_TITAN_DEDICATED_SENDER_APPROVED:"1",CADASTRO_TITAN_SMTP_USER:"cadastro@opticom.com.br",CADASTRO_TITAN_SMTP_APP_PASSWORD:"fake-only-not-real"
};
function setEnv(changes,callback){
 const old={};
 for(const key of Object.keys(all)){old[key]=process.env[key];delete process.env[key];}
 for(const [key,value] of Object.entries({...all,...changes}))if(value!==undefined)process.env[key]=value;
 try{const result=callback();if(result?.then)return result.finally(restore);restore();return result;}catch(e){restore();throw e;}
 function restore(){for(const key of Object.keys(all)){if(old[key]===undefined)delete process.env[key];else process.env[key]=old[key];}}
}
test("explicit provider, independently fail-closed approvals, no default or fallback; real registration remains false",()=>{
 for(const key of Object.keys(all).filter(k=>!k.startsWith("CADASTRO_TITAN"))){
  setEnv({[key]:undefined},()=>assert.equal(delivery.configuredDelivery(),null,key));
 }
 setEnv({CADASTRO_EMAIL_PROVIDER:"invalid"},()=>assert.equal(delivery.configuredDelivery(),null));
 setEnv({},()=>{
  assert.equal(delivery.configuredDelivery().provider,"resend");assert.equal(server.registrationEnabled(),false);
 });
 setEnv({CADASTRO_EMAIL_PROVIDER:"titan",CADASTRO_RESEND_API_KEY:undefined},()=>{
  assert.equal(delivery.configuredDelivery().provider,"titan");assert.equal(server.registrationEnabled(),false);
 });
 setEnv({CADASTRO_EMAIL_PROVIDER:"titan",CADASTRO_TITAN_PROVIDER_APPROVED:undefined},()=>assert.equal(delivery.configuredDelivery(),null));
});
test("dedicated Resend key only, sender exact, generic contact key never fallback",()=>{
 assert.equal(resend.resendRegistrationConfig({RESEND_API_KEY:fakeKey,CADASTRO_FROM_EMAIL:"cadastro@mailer.opticom.com.br"}),null);
 for(const sender of ["cadastro@opticom.com.br","financeiro@opticom.com.br","anything@mailer.opticom.com.br","cadastro@mailer.opticom.com.br\nBcc:evil.invalid","cadastro@mailer.opticom.com.br,evil.invalid"])assert.equal(resend.resendRegistrationConfig({CADASTRO_RESEND_API_KEY:fakeKey,CADASTRO_FROM_EMAIL:sender}),null);
 assert.equal(resend.resendRegistrationConfig(all).apiKey,fakeKey);
 assert.equal(resend.resendRegistrationConfig({...all,CADASTRO_RESEND_API_KEY:"bad"}),null);
});
test("approved formatter same four sections and fields for both providers, safe headers, fixed recipient",()=>{
 const form=fixture();form.company.legalName="ÓTICA FICTÍCIA\r\nBcc: external@example.invalid";form.extra.interested=["Hayamax","Varilux","Zeiss","Hoya","Outros"];
 const payload=resend.buildResendRegistrationMail(form,protocol);
 const smtp=mail.buildRegistrationMail(form,"cadastro@opticom.com.br",protocol);
 assert.deepEqual(Object.keys(payload),["from","to","subject","text"]);
 assert.equal(payload.from,"Opticom Cadastro <cadastro@mailer.opticom.com.br>");
 assert.deepEqual(payload.to,["financeiro@opticom.com.br"]);assert.equal(payload.text,smtp.text);assert.equal(payload.subject,smtp.subject);
 for(const text of ["01 — DADOS DA EMPRESA","02 — SÓCIO ADMINISTRADOR","03 — REFERÊNCIAS COMERCIAIS","04 — PERFIL COMERCIAL","CPF: 123.456.789-09","Data de nascimento: 15/06/1980","Hayamax, Varilux, Zeiss, Hoya, Outros","ERP SAO"])assert.ok(payload.text.includes(text));
 assert.ok(!payload.text.includes("\nBcc:"));assert.ok(!payload.subject.includes("123.456.789-09"));
 assert.throws(()=>resend.buildResendRegistrationMail(form,"bad"));
});
test("one POST HTTPS with no-store, timeout, no redirect, no user PII in URL/headers and deterministic key",async()=>{
 const original=global.fetch,calls=[];global.fetch=async(url,opts)=>{
  calls.push({url,opts});return Response.json({id:"4d1d108d-8aa4-4ec4-b52d-8103df4c6b2f"});
 };
 try{
  await resend.sendRegistrationResend(fixture(),{apiKey:fakeKey},protocol);assert.equal(calls.length,1);
  const {url,opts}=calls[0];assert.equal(url,"https://api.resend.com/emails");assert.equal(opts.method,"POST");assert.equal(opts.cache,"no-store");assert.equal(opts.redirect,"error");assert.ok(opts.signal instanceof AbortSignal);
  assert.equal(opts.headers.Authorization,"Bearer "+fakeKey);assert.equal(opts.headers["Idempotency-Key"],"opticom-registration-v1/"+protocol);assert.ok(!JSON.stringify(opts.headers).includes("123.456.789-09"));
  const payload=JSON.parse(opts.body);assert.equal(payload.from,"Opticom Cadastro <cadastro@mailer.opticom.com.br>");assert.deepEqual(payload.to,["financeiro@opticom.com.br"]);
 }finally{global.fetch=original;}
});
test("provider rejection, malformed success, network exception, timeout: never retry/fallback and no provider error returned",async()=>{
 const original=global.fetch,oldTimeout=AbortSignal.timeout;let calls=0;
 try{
  for(const handler of [async()=>Response.json({message:"secret content"}, {status:409}),async()=>Response.json({message:"secret content"},{status:429}),async()=>Response.json({id:"invalid"}),async()=>new Response("not json",{status:200}),async()=>{throw Error("secret exception")}]) {
   global.fetch=async(...args)=>{calls++;return handler(...args);};
   await assert.rejects(()=>delivery.deliverRegistration(fixture(),{provider:"resend",config:{apiKey:fakeKey}},protocol),{message:"Aceitação de envio não confirmada."});
  }
  AbortSignal.timeout=()=>oldTimeout(3);
  global.fetch=async(url,opts)=>{calls++;return new Promise((_,reject)=>{opts.signal.addEventListener("abort",()=>reject(opts.signal.reason),{once:true});setTimeout(()=>reject(Error("test timeout guard")),100);});};
  await assert.rejects(()=>resend.sendRegistrationResend(fixture(),{apiKey:fakeKey},protocol),{message:"Aceitação de envio não confirmada."});assert.equal(calls,6);
 }finally{global.fetch=original;AbortSignal.timeout=oldTimeout;}
});
test("submission with real server Turnstile verifier mocked, same ID across restart same protocol/provider key, no duplicate in process",async()=>{
 const original=global.fetch;const keyNames=["CADASTRO_TURNSTILE_SITE_KEY","CADASTRO_TURNSTILE_SECRET_KEY"];
 const saved=keyNames.map(k=>process.env[k]);for(const key of keyNames)process.env[key]="synthetic_key_test_123456789";
 const calls=[];global.fetch=async(url,opts)=>{
  if(url==="https://challenges.cloudflare.com/turnstile/v0/siteverify")return Response.json({success:true,action:"register_submit",hostname:"www.opticom.com.br",challenge_ts:new Date().toISOString()});
  assert.equal(url,"https://api.resend.com/emails");calls.push({headers:opts.headers,body:opts.body});return Response.json({id:"4d1d108d-8aa4-4ec4-b52d-8103df4c6b2f"});
 };
 const id=randomUUID(),body={registration:fixture(),transferConsent:validConsent,submissionId:id,turnstileToken:"synthetic-"+randomUUID()};
 const makeDeps=()=>({ledger:new submission.SubmissionLedger(),takeRate:()=>true,takeDistributedRate:async()=>"allowed",verify:token=>turnstile.verifyTurnstile(token,"register_submit","https://www.opticom.com.br"),send:(form,p)=>delivery.deliverRegistration(form,{provider:"resend",config:{apiKey:fakeKey}},p)});
 try{
  const deps=makeDeps(),first=await submission.submitByEmail(body,deps);assert.equal(first.status,200);
  assert.equal((await submission.submitByEmail(body,deps)).status,403);assert.equal(calls.length,1);
  const matched=await submission.submitByEmail({...body,turnstileToken:"new-"+randomUUID()},deps);assert.equal(matched.body.protocol,first.body.protocol);assert.equal(calls.length,1);
  const restarted=await submission.submitByEmail({...body,turnstileToken:"new-"+randomUUID()},makeDeps());assert.equal(restarted.body.protocol,first.body.protocol);
  assert.equal(calls.length,2);assert.equal(calls[0].headers["Idempotency-Key"],calls[1].headers["Idempotency-Key"]);assert.equal(calls[0].body,calls[1].body);
  assert.ok(!JSON.stringify([...deps.ledger.entries]).includes("123.456.789-09"));
 }finally{global.fetch=original;for(let i=0;i<keyNames.length;i++){if(saved[i]===undefined)delete process.env[keyNames[i]];else process.env[keyNames[i]]=saved[i];}}
});
test("ambiguous delivery blocks duplicate; validation/anti-bot/rate before provider",async()=>{
 let sent=0;
 const body={registration:fixture(),transferConsent:validConsent,submissionId:randomUUID(),turnstileToken:"synthetic"};
 const deps={ledger:new submission.SubmissionLedger(),takeRate:()=>true,takeDistributedRate:async()=>"allowed",verify:async()=>"ok",send:async()=>{sent++;throw Error("provider PII never surface");}};
 assert.equal((await submission.submitByEmail({...body,registration:{}},deps)).status,400);
 assert.equal((await submission.submitByEmail(body,{...deps,verify:async()=>"invalid"})).status,403);
 const unavailable=await submission.submitByEmail(body,{...deps,verify:async()=>"unavailable"});assert.equal(unavailable.status,503);assert.equal(unavailable.body.retrySafe,true);
 assert.equal((await submission.submitByEmail(body,{...deps,takeRate:()=>false})).status,429);assert.equal(sent,0);
 const fail=await submission.submitByEmail(body,deps);assert.equal(fail.status,503);assert.equal(fail.body.uncertain,true);assert.ok(!JSON.stringify(fail).includes("provider PII"));
 const repeat=await submission.submitByEmail(body,deps);assert.equal(repeat.status,409);assert.equal(repeat.body.uncertain,true);assert.equal(sent,1);
});

test("consent: reject missing, false, wrong version and expired before challenge, counter or send; receipt reconstructs evidence", async()=>{
 const id=randomUUID(); let verified=0,sent=0,globalCount=0;
 const deps={ledger:new submission.SubmissionLedger(),takeRate:()=>true,verify:async()=>{verified++;return "ok"},takeDistributedRate:async()=>{globalCount++;return "allowed"},send:async(form,protocol)=>{sent++;assert.deepEqual(form.transferConsent,validConsent);const message=resend.buildResendRegistrationMail(form,protocol);assert.ok(message.text.includes(consentModule.transferConsentText));assert.ok(!message.text.includes("Autorização específica em destaque"));assert.ok(message.text.includes("REGISTRO DE ACEITE — CADASTRO"));assert.ok(message.text.includes(validConsent.acceptedAt));assert.ok(message.text.includes(validConsent.version));assert.ok(message.text.includes("ERP SAO"))}};
 const body={registration:fixture(),submissionId:id,turnstileToken:"fake"};
 for(const invalid of [undefined,{...validConsent,accepted:false},{...validConsent,version:"old"}, {...validConsent,acceptedAt:"2020-01-01T00:00:00.000Z"}]){
  assert.equal((await submission.submitByEmail({...body,transferConsent:invalid},deps)).status,400);
 }
 assert.deepEqual([verified,globalCount,sent],[0,0,0]);
 assert.equal((await submission.submitByEmail({...body,transferConsent:{...validConsent,text:"forged"}},deps)).status,200);
 assert.deepEqual([verified,globalCount,sent],[1,1,1]);
});
test("go-live switch requires consent approval, privacy and rate config, Resend only",()=>{
 const names=["OPTICOM_CADASTRO_ENABLED","CADASTRO_TRANSFER_CONSENT_APPROVED","OPTICOM_CADASTRO_PREVIEW"];
 const previous=Object.fromEntries(names.map(k=>[k,process.env[k]]));
 try{
  setEnv({},()=>{process.env.OPTICOM_CADASTRO_ENABLED="1";delete process.env.CADASTRO_TRANSFER_CONSENT_APPROVED;delete process.env.OPTICOM_CADASTRO_PREVIEW;assert.equal(server.registrationEnabled(),false);process.env.CADASTRO_TRANSFER_CONSENT_APPROVED="1";assert.equal(server.registrationEnabled(),true);process.env.OPTICOM_CADASTRO_PREVIEW="1";assert.equal(server.registrationEnabled(),false);delete process.env.OPTICOM_CADASTRO_PREVIEW;delete process.env.OPTICOM_CADASTRO_PRIVACY_APPROVED;assert.equal(server.registrationEnabled(),false);process.env.OPTICOM_CADASTRO_PRIVACY_APPROVED="1";process.env.CADASTRO_EMAIL_PROVIDER="titan";assert.equal(server.registrationEnabled(),false);});
 }finally{for(const [key,val] of Object.entries(previous)){if(val===undefined)delete process.env[key];else process.env[key]=val;}}
});
