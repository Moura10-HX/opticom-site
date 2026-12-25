const assert=require("node:assert/strict");
const test=require("node:test");
const path=require("node:path");
const root=process.env.CADASTRO_TEST_COMPILED;
const ts=require(path.join(root,"turnstile.js"));
const server=require(path.join(root,"server.js"));
const origin="https://www.opticom.com.br";
const config=()=>{process.env.CADASTRO_TURNSTILE_SITE_KEY="fake-site-local-only-abcdefghijkl";process.env.CADASTRO_TURNSTILE_SECRET_KEY="fake-secret-local-only-abcdefghijkl";};
const valid=(action="cnpj_lookup",hostname="www.opticom.com.br",age=0)=>({success:true,action,hostname,challenge_ts:new Date(Date.now()-age).toISOString()});

test("fail closed for missing/dummy keys and unapproved host",async()=>{
  delete process.env.CADASTRO_TURNSTILE_SITE_KEY;delete process.env.CADASTRO_TURNSTILE_SECRET_KEY;
  assert.equal(ts.publicTurnstileSiteKey(),null);
  assert.equal(await ts.verifyTurnstile("token","cnpj_lookup",origin),"unavailable");
  config();assert.equal(ts.publicTurnstileSiteKey(),"fake-site-local-only-abcdefghijkl");
  process.env.CADASTRO_TURNSTILE_SECRET_KEY="1x0000000000000000000000000000000AA";
  assert.equal(ts.turnstileConfigured(),false);
  config();
  for(const o of ["https://evil.test","https://www.opticom.com.br:8443","http://www.opticom.com.br","https://www.opticom.com.br/path",null]) {
    assert.equal(ts.turnstileHostname(o),null);
    assert.equal(await ts.verifyTurnstile("token-"+String(o),"cnpj_lookup",o),"invalid");
  }
});
test("Siteverify only sends secret and token and requires distinct one-use tokens/actions",async()=>{
  config();
  const original=global.fetch;let calls=0;let answer=valid();
  global.fetch=async(url,opts)=>{
    calls++;assert.equal(url,"https://challenges.cloudflare.com/turnstile/v0/siteverify");
    assert.deepEqual([...opts.body.keys()],["secret","response"]);
    assert.equal(opts.body.get("secret"),"fake-secret-local-only-abcdefghijkl");
    assert.equal(opts.redirect,"error");assert.equal(opts.cache,"no-store");assert.ok(opts.signal);
    return Response.json(answer);
  };
  try {
    assert.equal(await ts.verifyTurnstile("lookup-ok","cnpj_lookup",origin),"ok");
    assert.equal(await ts.verifyTurnstile("lookup-ok","cnpj_lookup",origin),"invalid");
    assert.equal(await ts.verifyTurnstile("lookup-ok","register_submit",origin),"invalid");
    assert.equal(calls,1);
    answer=valid("register_submit");
    assert.equal(await ts.verifyTurnstile("send-ok","register_submit",origin),"ok");
    assert.equal(await ts.verifyTurnstile("send-ok","register_submit",origin),"invalid");
    const pair=await Promise.all([ts.verifyTurnstile("concurrent","register_submit",origin),ts.verifyTurnstile("concurrent","register_submit",origin)]);
    assert.deepEqual(pair.sort(),["invalid","ok"]);
  } finally {global.fetch=original;}
});
test("reject invalid, expired, duplicate, wrong hostname/action, bad timestamp and malformed data",async()=>{
  config(); const original=global.fetch;
  try {
    const cases=[
      [{success:false,"error-codes":["invalid-input-response"]},"invalid"],
      [{success:false,"error-codes":["timeout-or-duplicate"]},"invalid"],
      [valid("register_submit"),"invalid"],[valid("cnpj_lookup","opticom.com.br"),"invalid"],
      [valid("cnpj_lookup","www.opticom.com.br",301000),"invalid"],
      [valid("cnpj_lookup","www.opticom.com.br",-31000),"invalid"],
      [{success:true,hostname:"www.opticom.com.br",action:"cnpj_lookup",challenge_ts:"bad"},"invalid"],
      [{success:true,hostname:"www.opticom.com.br",action:"cnpj_lookup"},"invalid"],
      [{success:"true"},"unavailable"],
      [{success:false,"error-codes":["invalid-input-secret"]},"unavailable"],
      [{success:false,"error-codes":["internal-error"]},"unavailable"]
    ];
    for(const [i,[payload,expected]] of cases.entries()){
      global.fetch=async()=>Response.json(payload);
      assert.equal(await ts.verifyTurnstile("case-"+i,"cnpj_lookup",origin),expected);
    }
    global.fetch=async()=>{throw new DOMException("timeout","TimeoutError");};
    assert.equal(await ts.verifyTurnstile("network-timeout","cnpj_lookup",origin),"unavailable");
    global.fetch=async()=>new Response("bad",{status:502});
    assert.equal(await ts.verifyTurnstile("network-502","cnpj_lookup",origin),"unavailable");
    for(const token of [null,{},0,"","a".repeat(2049),"a b"])assert.equal(await ts.verifyTurnstile(token,"cnpj_lookup",origin),"invalid");
  }finally {global.fetch=original;}
});
test("streaming JSON cap checks actual UTF-8 bytes and cancels oversized streams",async()=>{
  const headers={"Content-Type":"application/json; charset=utf-8"};
  const enc=new TextEncoder();
  let cancelled=false;
  const stream=new ReadableStream({pull(c){c.enqueue(enc.encode("x".repeat(100)));},cancel(){cancelled=true;}});
  await assert.rejects(()=>server.smallJson(new Request("https://www.opticom.com.br",{method:"POST",headers,body:stream,duplex:"half"}),150));
  assert.equal(cancelled,true);
  assert.deepEqual(await server.smallJson(new Request("https://www.opticom.com.br",{method:"POST",headers,body:JSON.stringify({x:"ç"})}),20),{x:"ç"});
  await assert.rejects(()=>server.smallJson(new Request("https://www.opticom.com.br",{method:"POST",headers,body:JSON.stringify({x:"ç"})}),9));
  await assert.rejects(()=>server.smallJson(new Request("https://www.opticom.com.br",{method:"POST",headers:{"Content-Type":"application/jsonx"},body:"{}"})));
  await assert.rejects(()=>server.smallJson(new Request("https://www.opticom.com.br",{method:"POST",headers:{"Content-Type":"application/json","Content-Length":"99999"},body:"{}"}),120));
});
