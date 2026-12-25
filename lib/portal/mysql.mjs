import {createPool} from "mysql2/promise";
import {change,eligibleForPurge,DAY,RETENTION_DAYS} from "./domain.mjs";
import {randomToken} from "./crypto.mjs";
const COLS="protocol,status,created_at,last_review_at,transfer_at,hold_reason,hold_review_at,version";
const num=Number,parse=x=>typeof x==="string"?JSON.parse(x):x;
const meta=r=>({protocol:r.protocol,status:r.status,createdAt:num(r.created_at),lastReviewAt:num(r.last_review_at),transferAt:r.transfer_at===null?null:num(r.transfer_at),holdReason:r.hold_reason,holdReviewAt:r.hold_review_at===null?null:num(r.hold_review_at),version:num(r.version)});
const exec=(db,sql,args=[])=>db.execute(sql,args).then(([rows])=>rows);
const audit=(db,actor,protocol,event,now)=>exec(db,"INSERT INTO portal_audit(actor_id,protocol,event,at_ms) VALUES(?,?,?,?)",[actor,protocol,event,now]);
async function active(db,id,admin=false){const [r]=await exec(db,"SELECT role,active FROM portal_staff WHERE id=? FOR UPDATE",[id]);return Boolean(r?.active)&&(!admin||r.role==="admin")}
export function openPool({host,port,database,user,password}){if(host!=="127.0.0.1"||!database||!user||!password||!Number.isInteger(port))throw Error("Dedicated loopback database required");return createPool({host,port,database,user,password,connectionLimit:5,connectTimeout:5000,supportBigNumbers:true,bigNumberStrings:true,timezone:"Z",multipleStatements:false})}
// All SQL constants fixed; values are bound through execute. DB must be distinct,
// InnoDB, local TCP only at Hostinger loopback. Remote connections are rejected.
export class MySqlRepo {
 constructor(pool){this.pool=pool}
 async tx(fn){const c=await this.pool.getConnection();try{await c.beginTransaction();const result=await fn(c);await c.commit();return result}catch(e){try{await c.rollback()}catch{}throw e}finally{c.release()}}
 async create(r,now){await this.tx(async c=>{await exec(c,"INSERT INTO portal_registrations(protocol,status,created_at,last_review_at,transfer_at,hold_reason,hold_review_at,version,envelope) VALUES(?,?,?,?,?,?,?,?,?)",[r.protocol,r.status,r.createdAt,r.lastReviewAt,r.transferAt,r.holdReason,r.holdReviewAt,r.version,JSON.stringify(r.envelope)]);await exec(c,"INSERT INTO portal_outbox(protocol,next_attempt_at) VALUES(?,?)",[r.protocol,now]);await audit(c,null,r.protocol,"created",now)})}
 async staffByLogin(digest){const [r]=await exec(this.pool,"SELECT id,login_digest,password_hash,mfa_envelope,last_totp_step,role,active FROM portal_staff WHERE login_digest=?",[digest]);return r?{id:r.id,loginDigest:r.login_digest,passwordHash:r.password_hash,mfaEnvelope:parse(r.mfa_envelope),lastTotpStep:num(r.last_totp_step),role:r.role,active:Boolean(r.active)}:null}
 async login(id,passwordHash,step,s){return this.tx(async c=>{const r=await exec(c,"UPDATE portal_staff SET last_totp_step=? WHERE id=? AND active=TRUE AND password_hash=? AND last_totp_step<?",[step,id,passwordHash,step]);if(r.affectedRows!==1)return false;await exec(c,"INSERT INTO portal_sessions(digest,staff_id,created_at,last_seen_at,expires_at) VALUES(?,?,?,?,?)",[s.digest,id,s.createdAt,s.lastSeenAt,s.expiresAt]);await audit(c,id,null,"login",s.createdAt);return true})}
 async access(digest,now,idleMs){return this.tx(async c=>{const [r]=await exec(c,"SELECT s.staff_id,s.last_seen_at,s.expires_at,u.active,u.role FROM portal_sessions s JOIN portal_staff u ON u.id=s.staff_id WHERE s.digest=? FOR UPDATE",[digest]);if(!r)return null;if(!r.active||num(r.expires_at)<=now||num(r.last_seen_at)<=now-idleMs){await exec(c,"DELETE FROM portal_sessions WHERE digest=?",[digest]);return null}await exec(c,"UPDATE portal_sessions SET last_seen_at=? WHERE digest=?",[now,digest]);return {staffId:r.staff_id,role:r.role}})}
 async revoke(digest,now){await this.tx(async c=>{const [r]=await exec(c,"SELECT staff_id FROM portal_sessions WHERE digest=? FOR UPDATE",[digest]);await exec(c,"DELETE FROM portal_sessions WHERE digest=?",[digest]);if(r)await audit(c,r.staff_id,null,"logout",now)})}
 async rate(key,limit,windowMs,now){return this.tx(async c=>{await exec(c,"INSERT INTO portal_rates(bucket,expires_at,attempts) VALUES(?,?,0) ON DUPLICATE KEY UPDATE bucket=VALUES(bucket)",[key,now+windowMs]);const [r]=await exec(c,"SELECT expires_at,attempts FROM portal_rates WHERE bucket=? FOR UPDATE",[key]);if(!r)throw Error("Rate unavailable");if(num(r.expires_at)<=now){await exec(c,"UPDATE portal_rates SET expires_at=?,attempts=1 WHERE bucket=?",[now+windowMs,key]);return true}if(num(r.attempts)>=limit)return false;await exec(c,"UPDATE portal_rates SET attempts=attempts+1 WHERE bucket=?",[key]);return true})}
 async list(limit){const rows=await exec(this.pool,"SELECT "+COLS+" FROM portal_registrations ORDER BY created_at DESC,protocol ASC LIMIT ?",[Math.min(50,Math.max(1,limit))]);return rows.map(meta)}
 async read(protocol,actor,now){return this.tx(async c=>{if(!await active(c,actor))return null;const [r]=await exec(c,"SELECT "+COLS+",envelope FROM portal_registrations WHERE protocol=?",[protocol]);if(!r)return null;await audit(c,actor,protocol,"read",now);return {...meta(r),envelope:parse(r.envelope)}})}
 async mutate(protocol,version,m,actor,now){return this.tx(async c=>{if(!await active(c,actor,["hold","release_hold"].includes(m.type)))return null;const [r]=await exec(c,"SELECT "+COLS+" FROM portal_registrations WHERE protocol=? FOR UPDATE",[protocol]);if(!r||num(r.version)!==version)return null;const v=change(meta(r),m,now);if(!v)return null;const updated=await exec(c,"UPDATE portal_registrations SET status=?,last_review_at=?,transfer_at=?,hold_reason=?,hold_review_at=?,version=? WHERE protocol=? AND version=?",[v.status,v.lastReviewAt,v.transferAt,v.holdReason,v.holdReviewAt,v.version,protocol,version]);if(updated.affectedRows!==1)return null;await audit(c,actor,protocol,m.type,now);return v})}
 async eligible(now,limit){return (await exec(this.pool,"SELECT "+COLS+" FROM portal_registrations WHERE hold_reason IS NULL AND ((status='approved' AND transfer_at IS NOT NULL AND transfer_at<=?) OR (status<>'approved' AND last_review_at<=?)) ORDER BY last_review_at ASC LIMIT ?",[now,now-RETENTION_DAYS*DAY,Math.min(100,Math.max(1,limit))])).map(meta)}
 async purge(protocol,actor,now){return this.tx(async c=>{if(!await active(c,actor,true))return false;const [r]=await exec(c,"SELECT "+COLS+" FROM portal_registrations WHERE protocol=? FOR UPDATE",[protocol]);if(!r||!eligibleForPurge(meta(r),now))return false;await audit(c,actor,protocol,"purged",now);await exec(c,"DELETE FROM portal_registrations WHERE protocol=?",[protocol]);return true})}
 async claim(now,leaseMs){return this.tx(async c=>{const [r]=await exec(c,"SELECT protocol,attempts FROM portal_outbox WHERE sent_at IS NULL AND attempts<5 AND next_attempt_at<=? AND (lease_until IS NULL OR lease_until<=?) ORDER BY next_attempt_at LIMIT 1 FOR UPDATE",[now,now]);if(!r)return null;const lease=randomToken();await exec(c,"UPDATE portal_outbox SET lease=?,lease_until=?,attempts=attempts+1 WHERE protocol=?",[lease,now+leaseMs,r.protocol]);return {protocol:r.protocol,lease,attempts:num(r.attempts)+1}})}
 async finish(job,success,now){await this.tx(async c=>{const r=await exec(c,"UPDATE portal_outbox SET sent_at=?,next_attempt_at=?,lease=NULL,lease_until=NULL WHERE protocol=? AND lease=? AND sent_at IS NULL",[success?now:null,now+Math.min(3600000,2**job.attempts*60000),job.protocol,job.lease]);if(r.affectedRows===1)await audit(c,null,job.protocol,success?"notification_sent":"notification_failed",now)})}
 async claimActivation(tokenDigest,loginDigest,enrollmentDigest,now,makeEnrollment){
  return this.tx(async c=>{
   const [row]=await exec(c,"SELECT id,role,expires_at,claimed_at,completed_at FROM portal_activations WHERE token_digest=? AND login_digest=? FOR UPDATE",[tokenDigest,loginDigest]);
   if(!row||row.claimed_at!==null||row.completed_at!==null||num(row.expires_at)<=now)return null;
   const enrollment=makeEnrollment(row.id);
   const [staff]=await exec(c,"SELECT id FROM portal_staff WHERE login_digest=?",[loginDigest]);if(staff)return null;
   const result=await exec(c,"UPDATE portal_activations SET claimed_at=?,enrollment_digest=?,enrollment_expires_at=?,mfa_envelope=? WHERE id=? AND claimed_at IS NULL AND completed_at IS NULL",[now,enrollmentDigest,now+600000,JSON.stringify(enrollment.envelope),row.id]);
   if(result.affectedRows!==1)return null;
   await audit(c,null,null,"activation_claimed",now);
   return {secret:enrollment.secret,role:row.role};
  });
 }
 async pendingActivation(enrollmentDigest,now){
  const [row]=await exec(this.pool,"SELECT id,login_digest,role,mfa_envelope,enrollment_expires_at,completed_at FROM portal_activations WHERE enrollment_digest=?",[enrollmentDigest]);
  if(!row||row.completed_at!==null||num(row.enrollment_expires_at)<=now||row.mfa_envelope===null)return null;
  return {id:row.id,loginDigest:row.login_digest,role:row.role,envelope:parse(row.mfa_envelope)};
 }
 async completeActivation(enrollmentDigest,activationId,staff,now){
  return this.tx(async c=>{
   const [row]=await exec(c,"SELECT id,login_digest,role,enrollment_expires_at,completed_at FROM portal_activations WHERE enrollment_digest=? FOR UPDATE",[enrollmentDigest]);
   if(!row||row.id!==activationId||row.login_digest!==staff.loginDigest||row.role!==staff.role||row.completed_at!==null||num(row.enrollment_expires_at)<=now)return false;
   const [existing]=await exec(c,"SELECT id FROM portal_staff WHERE login_digest=?",[staff.loginDigest]);if(existing)return false;
   await exec(c,"INSERT INTO portal_staff(id,login_digest,password_hash,mfa_envelope,last_totp_step,role,active) VALUES(?,?,?,?,?,?,TRUE)",[staff.id,staff.loginDigest,staff.passwordHash,JSON.stringify(staff.mfaEnvelope),staff.lastTotpStep,staff.role]);
   const result=await exec(c,"UPDATE portal_activations SET completed_at=?,enrollment_digest=NULL,enrollment_expires_at=NULL,mfa_envelope=NULL WHERE id=? AND completed_at IS NULL",[now,activationId]);
   if(result.affectedRows!==1)throw Error("Activation conflict");
   await audit(c,staff.id,null,"staff_created",now);
   return true;
  });
 }

}
