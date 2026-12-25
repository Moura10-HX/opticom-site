/* eslint-disable @typescript-eslint/no-require-imports -- tests import separately compiled TS. */
const {test}=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const {randomUUID}=require("node:crypto");
const root=process.env.CADASTRO_TEST_COMPILED;if(!root)throw Error("Compiled test path required.");
const consentModule=require(path.join(root,"consent.js"));
const validConsent={version:consentModule.transferConsentVersion,accepted:true,acceptedAt:new Date().toISOString()};
const rate=require(path.join(root,"global-rate.js")),server=require(path.join(root,"server.js"));
const schema=require(path.join(root,"schema.js")),submission=require(path.join(root,"submission.js"));
const serpro=require(path.join(root,"serpro.js"));
const host="opticom-cadastro-limit.synthetic-test.workers.dev",secret="A".repeat(43);
const env={CADASTRO_GLOBAL_RATE_HOST:host,CADASTRO_GLOBAL_RATE_SECRET:secret};
const fixture=()=>schema.parseRegistration({company:{...serpro.mockCompany("L9J5BYRT000101"),stateRegistration:"ISENTO",whatsapp:"43900000001"},administrator:{...schema.emptyAdministrator,name:"Pessoa Exemplo",cpf:"123.456.789-09",birthDate:"15/06/1980",whatsapp:"43900000000"},references:[],extra:{...schema.emptyExtra,businessType:"Ótica independente",interested:["Hayamax","Zeiss"],channel:"Loja física",acknowledged:true}});
async function withEnv(callback){
 const saved={};for(const k of Object.keys(env)){saved[k]=process.env[k];process.env[k]=env[k];}
 try{return await callback();}finally{for(const k of Object.keys(env)){if(saved[k]===undefined)delete process.env[k];else process.env[k]=saved[k];}}
}
test("known dedicated HTTPS host only; no raw URL/port/custom domain; readiness requires config and structural gate remains off",()=>{
 for(const bad of ["https://"+host,host+"/v1/consultar",host+":443","evil.workers.dev","127.0.0.1","opticom-cadastro-limit.example.com","opticom-cadastro-limit.a.workers.dev.evil.invalid"])assert.equal(rate.globalRateConfig({...env,CADASTRO_GLOBAL_RATE_HOST:bad}),null);
 assert.equal(rate.globalRateConfig({...env,CADASTRO_GLOBAL_RATE_SECRET:"bad"}),null);
 assert.deepEqual(rate.globalRateConfig(env),{host,secret});
 assert.equal(server.registrationEnabled(),false);
});
test("only fixed action and dedicated auth; 204/429/503 mapping and no retry, no body/PII/forwarded headers",async()=>withEnv(async()=>{
 const old=global.fetch,calls=[];let status=204;
 global.fetch=async(url,opts)=>{calls.push({url,opts});return new Response(null,{status});};
 try{
  assert.equal(await rate.takeGlobalRate("consultar"),"allowed");status=429;assert.equal(await rate.takeGlobalRate("enviar"),"limited");
  status=503;assert.equal(await rate.takeGlobalRate("homologacao"),"unavailable");status=200;assert.equal(await rate.takeGlobalRate("enviar"),"unavailable");
  assert.equal(await rate.takeGlobalRate("other"),"unavailable");assert.equal(calls.length,4);
  for(const {url,opts} of calls){assert.match(url,/^https:\/\/opticom-cadastro-limit\.synthetic-test\.workers\.dev\/v1\/(consultar|enviar|homologacao)$/);assert.deepEqual(opts.headers,{Authorization:"Bearer "+secret});assert.equal(opts.body,undefined);assert.equal(opts.cache,"no-store");assert.equal(opts.redirect,"error");assert.equal(opts.method,"POST");assert.ok(opts.signal instanceof AbortSignal);}
 }finally{global.fetch=old;}
}));
test("network/timeout errors fail closed without retry or exposing provider exceptions",async()=>withEnv(async()=>{
 const old=global.fetch,oldTimer=AbortSignal.timeout;let count=0;
 try{
  global.fetch=async()=>{count++;throw Error("sensitive provider failure");};assert.equal(await rate.takeGlobalRate("enviar"),"unavailable");
  AbortSignal.timeout=()=>oldTimer(3);
  global.fetch=async(url,opts)=>{count++;return new Promise((_,reject)=>{opts.signal.addEventListener("abort",()=>reject(opts.signal.reason),{once:true});setTimeout(()=>reject(Error("guard")),100);});};
  assert.equal(await rate.takeGlobalRate("consultar"),"unavailable");assert.equal(count,2);
 }finally{global.fetch=old;AbortSignal.timeout=oldTimer;}
}));
test("new submission only after valid Turnstile then distributed authorization; rate denial/unavailability no send and safe release",async()=>{
 let calls=0,send=0,events=[];
 const body={registration:fixture(),transferConsent:validConsent,submissionId:randomUUID(),turnstileToken:"synthetic"};
 const deps={ledger:new submission.SubmissionLedger(),takeRate:()=>true,verify:async()=>{events.push("verify");return "ok";},takeDistributedRate:async()=>{events.push("global");calls++;return "allowed";},send:async()=>{events.push("send");send++;}};
 assert.equal((await submission.submitByEmail(body,{...deps,verify:async()=>"invalid"})).status,403);assert.equal(calls,0);
 for(const [result,status] of [["limited",429],["unavailable",503]]){
  const response=await submission.submitByEmail(body,{...deps,takeDistributedRate:async()=>result});assert.equal(response.status,status);assert.equal(response.body.retrySafe,true);assert.equal(send,0);assert.equal(deps.ledger.entries.size,0);
 }
 assert.equal((await submission.submitByEmail(body,{...deps,takeDistributedRate:async()=>{throw Error("network")}})).status,503);assert.equal(send,0);
 events=[];assert.equal((await submission.submitByEmail(body,deps)).status,200);assert.deepEqual(events,["verify","global","send"]);
 assert.equal((await submission.submitByEmail(body,deps)).status,200);assert.equal(send,1);assert.equal(calls,1);
});
