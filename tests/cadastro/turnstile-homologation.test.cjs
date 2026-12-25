/* eslint-disable @typescript-eslint/no-require-imports -- compiled TS harness. */
const {test}=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const {randomBytes,createHash,randomUUID}=require("node:crypto");
const root=process.env.CADASTRO_TEST_COMPILED;if(!root)throw Error("Compiled test path required.");
const {createHomologationHandler,testWindow}=require(path.join(root,"turnstile-homologation.js"));
const {registrationEnabled}=require(path.join(root,"server.js"));
const token=randomBytes(32).toString("base64url"),now=Date.parse("2027-01-01T00:05:00Z");
const env={CADASTRO_TURNSTILE_TEST_ENABLED:"1",CADASTRO_TURNSTILE_TEST_NOT_BEFORE:"2027-01-01T00:00:00Z",CADASTRO_TURNSTILE_TEST_EXPIRES_AT:"2027-01-01T00:15:00Z",CADASTRO_TURNSTILE_TEST_TOKEN_SHA256:createHash("sha256").update(token).digest("hex")};
function request(body={lookupToken:"lookup-"+randomUUID(),submitToken:"submit-"+randomUUID()},headers={},url="https://www.opticom.com.br/api/cadastro/homologacao-turnstile"){
 return new Request(url,{method:"POST",headers:{host:"www.opticom.com.br",origin:"https://www.opticom.com.br",authorization:"Bearer "+token,"content-type":"application/json",...headers},body:JSON.stringify(body)});
}
const deps={env,now:()=>now,configured:()=>true,rate:()=>true,verify:async()=>"ok",counter:async()=>"allowed"};
test("closed without explicit hash/window, overlong/expired/future, preview, rate, real intake remains false",async()=>{
 for(const changes of [{CADASTRO_TURNSTILE_TEST_ENABLED:"0"},{CADASTRO_TURNSTILE_TEST_EXPIRES_AT:"2027-01-01T00:16:00Z"},{CADASTRO_TURNSTILE_TEST_EXPIRES_AT:"2027-01-01T00:04:00Z"},{CADASTRO_TURNSTILE_TEST_NOT_BEFORE:"2027-01-01T00:06:00Z"},{CADASTRO_TURNSTILE_TEST_TOKEN_SHA256:"bad"},{OPTICOM_CADASTRO_PREVIEW:"1"}])assert.equal(testWindow({...env,...changes},now),null);
 assert.equal((await createHomologationHandler({...deps,configured:()=>false})(request())).status,404);
 assert.equal((await createHomologationHandler({...deps,rate:()=>false})(request())).status,404);
 assert.equal(registrationEnabled(),false);
});
test("foreign host/origin/bearer/query or extra field/duplicate/oversized tokens cannot verify",async()=>{
 let calls=0;const handler=createHomologationHandler({...deps,verify:async()=>{calls++;return "ok";}});
 for(const req of [request(undefined,{origin:"https://evil.invalid"}),request(undefined,{host:"evil.invalid"}),request(undefined,{"x-forwarded-host":"evil.invalid"}),request(undefined,{authorization:"Bearer "+"A".repeat(43)}),request(undefined,{},"https://www.opticom.com.br/api/cadastro/homologacao-turnstile?x=1"),request({lookupToken:"a",submitToken:"b",cnpj:"ficticio"}),request({lookupToken:"same",submitToken:"same"}),request({lookupToken:"A".repeat(3000),submitToken:"b"})])assert.equal((await handler(req)).status,404);
 assert.equal(calls,0);
});
test("both real Siteverify paths mocked, exact different actions/hostname, Worker only after both; no real external",async()=>{
 const savedFetch=global.fetch,keys=["CADASTRO_TURNSTILE_SITE_KEY","CADASTRO_TURNSTILE_SECRET_KEY"],saved=keys.map(k=>process.env[k]);
 for(const key of keys)process.env[key]="synthetic_key_test_123456789";
 let calls=0,counter=0;
 global.fetch=async(url,options)=>{
  assert.equal(url,"https://challenges.cloudflare.com/turnstile/v0/siteverify");assert.deepEqual([...options.body.keys()],["secret","response"]);
  calls++;return Response.json({success:true,action:calls===1?"cnpj_lookup":"register_submit",hostname:"www.opticom.com.br",challenge_ts:new Date().toISOString()});
 };
 try{
  const handler=createHomologationHandler({env,now:()=>now,rate:()=>true,counter:async()=>{counter++;return "allowed";}});
  const response=await handler(request());assert.equal(response.status,200);assert.deepEqual(await response.json(),{status:"turnstile_verified",counter:"allowed"});
  assert.equal(calls,2);assert.equal(counter,1);assert.equal((await handler(request())).status,404);assert.equal(counter,1);
 }finally{global.fetch=savedFetch;for(let i=0;i<keys.length;i++){if(saved[i]===undefined)delete process.env[keys[i]];else process.env[keys[i]]=saved[i];}}
});
test("invalid second challenge, unavailable verifier and unavailable counter never send data and no automatic retry",async()=>{
 let calls=0,counter=0;
 const invalid=createHomologationHandler({...deps,verify:async()=>++calls===1?"ok":"invalid",counter:async()=>{counter++;return "allowed";}});
 assert.equal((await invalid(request())).status,403);assert.equal(counter,0);assert.equal((await invalid(request())).status,404);
 const limited=createHomologationHandler({...deps,counter:async()=>"limited"});assert.equal((await limited(request())).status,429);
 const unavailable=createHomologationHandler({...deps,counter:async()=>"unavailable"});const response=await unavailable(request());assert.equal(response.status,503);assert.deepEqual(await response.json(),{status:"turnstile_verified",counter:"unavailable"});
});
