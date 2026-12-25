import {test} from "node:test";
import assert from "node:assert/strict";
import {Miniflare,Log,LogLevel,convertV4MiniflareOptions} from "miniflare";
import {randomBytes} from "node:crypto";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join,dirname} from "node:path";
import {fileURLToPath} from "node:url";
const dir=dirname(fileURLToPath(import.meta.url));
const secret=randomBytes(32).toString("base64url");
const base="https://opticom-cadastro-limit.synthetic-test.workers.dev";
const options=(persist)=>convertV4MiniflareOptions({
  modules:[{type:"ESModule",path:join(dir,"test-worker.mjs")},{type:"ESModule",path:join(dir,"worker.mjs")}],modulesRoot:dir,compatibilityDate:"2026-12-25",
  bindings:{COUNTER_SHARED_SECRET:secret},durableObjects:{COUNTERS:{className:"TestCounter",useSQLite:true}},
  resourcePersistencePath:persist||undefined,telemetry:{enabled:false},logRequests:false,log:new Log(LogLevel.NONE)
});
const call=(mf,action,init={})=>mf.dispatchFetch(base+"/v1/"+action,{method:"POST",headers:{Authorization:"Bearer "+secret},...init});
const stub=async(mf,name)=>{
  const ns=await mf.getDurableObjectNamespace("COUNTERS");
  return ns.get(ns.idFromName(name));
};
test("auth, route/method/query/body rejection, no count on unauthorized",async()=>{
 const mf=new Miniflare(options(false));
 try{
  for(const [action,init] of [
   ["consultar",{headers:{Authorization:"Bearer invalid"}}],
   ["consultar",{headers:{Authorization:"Bearer "+"A".repeat(43)}}],
   ["consultar",{method:"GET"}],["consultar?cnpj=synthetic",{}],["consultar?",{}],["invalid",{}],
   ["consultar",{body:"sensitive-test"}],["consultar",{body:"{}"}]
  ])assert.equal((await call(mf,action,init)).status,404);
  const global=await stub(mf,"cadastro-global-v1"), state=await global.inspect();
  assert.deepEqual(state.rows,[]);assert.deepEqual(state.columns,["bucket","expires","count"]);
 }finally{await mf.dispose();}
});
test("strongly consistent concurrent caps 120/30, no per-request rows, isolated homologation",async()=>{
 const mf=new Miniflare(options(false));
 try{
  const rates=await Promise.all([...Array(130)].map(()=>call(mf,"consultar")));
  assert.equal(rates.filter(r=>r.status===204).length,120);assert.equal(rates.filter(r=>r.status===429).length,10);
  const submits=await Promise.all([...Array(40)].map(()=>call(mf,"enviar")));
  assert.equal(submits.filter(r=>r.status===204).length,30);assert.equal(submits.filter(r=>r.status===429).length,10);
  const tests=await Promise.all([...Array(5)].map(()=>call(mf,"homologacao")));
  assert.equal(tests.filter(r=>r.status===204).length,3);assert.equal(tests.filter(r=>r.status===429).length,2);
  const global=await stub(mf,"cadastro-global-v1"),homolog=await stub(mf,"cadastro-homologacao-v1");
  assert.deepEqual((await global.inspect()).rows.map(x=>[x.bucket,x.count]),[["consultar",120],["enviar",30]]);
  assert.deepEqual((await homolog.inspect()).rows.map(x=>[x.bucket,x.count]),[["homologacao",3]]);
  for(const response of [rates[0],...rates.filter(r=>r.status===429).slice(0,1)]){assert.match(response.headers.get("cache-control"),/no-store/);assert.equal(await response.text(),"");}
 }finally{await mf.dispose();}
});
test("persistent SQLite count across environment restart; rollover and idle expiry clear aggregates",async()=>{
 const temp=await mkdtemp(join(tmpdir(),"opticom-counter-fixture-"));let mf;
 try{
  mf=new Miniflare(options(temp));
  for(let i=0;i<30;i++)assert.equal((await call(mf,"enviar")).status,204);
  await mf.dispose();mf=new Miniflare(options(temp));
  assert.equal((await call(mf,"enviar")).status,429);
  const global=await stub(mf,"cadastro-global-v1");
  assert.deepEqual((await global.inspect()).rows.map(x=>[x.bucket,x.count]),[["enviar",30]]);
  // Test-only SQL manipulation simulates expiration; actual worker uses Date.now()
  // and the same production cleanup logic on access and through the Alarm.
  await global.expire();assert.equal((await call(mf,"enviar")).status,204);
  assert.deepEqual((await global.inspect()).rows.map(x=>[x.bucket,x.count]),[["enviar",1]]);
  await global.expire();await global.clearExpired();assert.deepEqual((await global.inspect()).rows,[]);
 }finally{await mf?.dispose();await rm(temp,{recursive:true,force:true});}
});
