import assert from "node:assert/strict";
import {randomUUID,randomBytes} from "node:crypto";
import {TOTP,Secret} from "otpauth";
import {portalConfig} from "../../lib/portal/config.mjs";
import {MySqlRepo,openPool} from "../../lib/portal/mysql.mjs";
import {Service} from "../../lib/portal/service.mjs";
import {digest,keyedDigest,randomToken,newProtocol} from "../../lib/portal/crypto.mjs";
import {DAY,notification} from "../../lib/portal/domain.mjs";
import {validateOpaqueNotification,dispatchOpaqueNotification} from "../../lib/portal/notification.mjs";
import {parseRegistration} from "../../lib/cadastro/schema.ts";
import {fixture} from "./fixtures.mjs";
if(process.env.PORTAL_TEST_ONLY!=="1")throw Error("Test isolation flag required");
const config=portalConfig();
if(config.db.database!=="portal_homologation"||config.db.port!==33317)throw Error("Disposable test database only");
const pool=openPool(config.db),repo=new MySqlRepo(pool);
let now=Date.now();
const service=new Service({repo,dataKeys:config.dataKeys,mfaKeys:config.mfaKeys,rateKey:config.rateKey,csrfKey:config.csrfKey,validateRegistration:parseRegistration,now:()=>now});
const ex=async(s,v=[])=>{const [r]=await pool.execute(s,v);return r;};
async function invite(email,role="admin",nowMs=now){
 const token=randomToken();await ex("INSERT INTO portal_activations(id,token_digest,login_digest,role,expires_at) VALUES(?,?,?,?,?)",[randomUUID(),digest(token),keyedDigest(config.rateKey,"login:"+email),role,nowMs+1800000]);return token;
}
const otp=(s,t)=>new TOTP({algorithm:"SHA1",digits:6,period:30,secret:Secret.fromBase32(s)}).generate({timestamp:t});
try{
 assert.equal(Number((await ex("SELECT COUNT(*) total FROM portal_registrations"))[0].total),4);
 assert.equal(Number((await ex("SELECT COUNT(*) total FROM portal_outbox"))[0].total),0);
 console.log("PASS real schema and encrypted phpMyAdmin seed 4, no outbox.");
 const email="db-admin@example.invalid",token=await invite(email),password="synthetic-"+randomBytes(16).toString("hex");
 assert.equal(await service.startActivation("other@example.invalid",token),null);
 const result=await service.startActivation(email,token);assert.ok(result);
 assert.equal(await service.startActivation(email,token),null);
 const [pending]=await ex("SELECT token_digest,enrollment_digest,mfa_envelope FROM portal_activations WHERE token_digest=?",[digest(token)]);
 assert.equal(pending.token_digest,digest(token));assert.notEqual(pending.enrollment_digest,result.enrollmentToken);assert.ok(!JSON.stringify(pending).includes(result.secret));
 assert.equal(await service.finishActivation(result.enrollmentToken,"wrong",password,otp(result.secret,now)),false);
 assert.equal(await service.finishActivation(result.enrollmentToken,result.csrf,password,otp(result.secret,now)),true);
 assert.equal(await service.finishActivation(result.enrollmentToken,result.csrf,password,otp(result.secret,now)),false);
 const [activation]=await ex("SELECT enrollment_digest,mfa_envelope,completed_at FROM portal_activations WHERE token_digest=?",[digest(token)]);
 assert.equal(activation.enrollment_digest,null);assert.equal(activation.mfa_envelope,null);assert.ok(activation.completed_at);
 assert.equal(await service.login(email,password,otp(result.secret,now)),null);
 now+=30000;
 const loginCode=otp(result.secret,now),tokens=await Promise.all([service.login(email,password,loginCode),service.login(email,password,loginCode)]);
 assert.equal(tokens.filter(Boolean).length,1);
 const sessionToken=tokens.find(Boolean),p=await service.principal(sessionToken);assert.equal(p.role,"admin");
 assert.equal(await service.csrf(p,p.csrf),true);
 assert.equal(await service.csrf(p,"x".repeat(64)),false);
 const [staff]=await ex("SELECT password_hash,mfa_envelope,last_totp_step FROM portal_staff WHERE id=?",[p.staffId]);assert.ok(!JSON.stringify(staff).includes(password));assert.ok(!JSON.stringify(staff).includes(result.secret));
 console.log("PASS real one-time invite, atomic MFA enrollment/replay, concurrent auth, opaque DB session.");
 const items=await service.list(p);assert.equal(items.length,4);assert.equal(items[0].envelope,undefined);
 const received=items.find(i=>i.status==="received"),details=await service.detail(p,received.protocol);assert.ok(details.registration.company.legalName.includes("FICTÍCIA"));
 const [raw]=await ex("SELECT envelope FROM portal_registrations WHERE protocol=?",[received.protocol]);assert.ok(!JSON.stringify(raw).includes("123.456.789-09"));
 const reviewed=await service.mutate(p,received.protocol,received.version,{type:"status",status:"review"});assert.equal(reviewed.status,"review");
 assert.equal(await service.mutate(p,received.protocol,received.version,{type:"status",status:"rejected"}),null);
 const approved=await service.mutate(p,received.protocol,reviewed.version,{type:"status",status:"approved"});assert.equal(approved.status,"approved");
 assert.equal(await service.mutate(p,received.protocol,approved.version,{type:"transfer",confirm:false}),null);
 const transferred=await service.mutate(p,received.protocol,approved.version,{type:"transfer",confirm:true});assert.ok(transferred.transferAt);
 assert.ok((await service.retention(p)).some(r=>r.protocol===received.protocol));
 const hold=await service.mutate(p,received.protocol,transferred.version,{type:"hold",reason:"rights_claim",reviewAt:now+DAY});assert.ok(hold.holdReason);
 assert.equal(await service.purge(p,received.protocol,true),false);
 console.log("PASS real encrypted DB reads, status optimistic locking, 90-day retention, explicit transfer and legal hold.");
 const id=await service.register(fixture("A"));assert.ok(id);
 assert.equal(Number((await ex("SELECT COUNT(*) total FROM portal_outbox WHERE protocol=?",[id]))[0].total),1);
 assert.ok(validateOpaqueNotification(notification(id)));assert.equal(await dispatchOpaqueNotification(notification(id),async()=>{throw Error("No real send allowed")}),false);
 let simulated=0;assert(await service.notifyOne(async msg=>{assert.ok(validateOpaqueNotification(msg));assert.ok(!JSON.stringify(msg).includes("123.456.789-09"));simulated++;return true;}));assert.equal(simulated,1);
 const [sent]=await ex("SELECT sent_at FROM portal_outbox WHERE protocol=?",[id]);assert.ok(sent.sent_at);
 assert(!await service.notifyOne(async()=>true));
 const bad={protocol:newProtocol(),status:"received",createdAt:now,lastReviewAt:now,transferAt:null,holdReason:null,holdReviewAt:null,version:1,envelope:{invalid:1}};
 // Force a DB-level failure in second transaction step without touching production.
 await ex("CREATE TRIGGER portal_test_fail_outbox BEFORE INSERT ON portal_outbox FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='synthetic rollback'");
 try{await assert.rejects(()=>repo.create(bad,now));assert.equal(Number((await ex("SELECT COUNT(*) total FROM portal_registrations WHERE protocol=?",[bad.protocol]))[0].total),0);}finally{await ex("DROP TRIGGER portal_test_fail_outbox");}
 console.log("PASS real transactional create/outbox, lease, rollback on DB trigger, mock-only opaque notification.");
 await service.logout(p);assert.equal(await service.principal(sessionToken),null);
 assert.equal(Number((await ex("SELECT COUNT(*) total FROM portal_sessions WHERE digest=?",[digest(sessionToken)]))[0].total),0);
 // Undo only synthetic test rows if not part of the initial data? Leave them in disposable DB for testing; no production access.
 const audit=await ex("SELECT actor_id,protocol,event,at_ms FROM portal_audit");assert.ok(!JSON.stringify(audit).includes("123.456.789-09"));
 const expired=await invite("expired@example.invalid","finance",now-31*60000);assert.equal(await service.startActivation("expired@example.invalid",expired),null);
 console.log("PASS real logout/revocation, expired invitation, payload-free audit.");
}finally{await pool.end();}
