// Private fixture adapter only. Never import from deployment code.
import {change,eligibleForPurge} from "../../lib/portal/domain.mjs";
import {randomToken} from "../../lib/portal/crypto.mjs";
const meta=({envelope,...rest})=>structuredClone(rest);
export class MemoryRepo {
 rows=new Map();staff=new Map();sessions=new Map();rates=new Map();outbox=new Map();audits=[];
 event(actor,protocol,type,at){this.audits.push({actor,protocol,type,at})}
 async create(row,now){if(this.rows.has(row.protocol))throw Error("Conflict");this.rows.set(row.protocol,structuredClone(row));this.outbox.set(row.protocol,{protocol:row.protocol,attempts:0,next:now,lease:null,leaseUntil:null,sent:null});this.event(null,row.protocol,"created",now)}
 async staffByLogin(key){return structuredClone([...this.staff.values()].find(s=>s.loginDigest===key)||null)}
 async login(id,passwordHash,step,s){const u=this.staff.get(id);if(!u?.active||u.passwordHash!==passwordHash||step<=u.lastTotpStep)return false;u.lastTotpStep=step;this.sessions.set(s.digest,{...s});this.event(id,null,"login",s.createdAt);return true}
 async access(digest,now,idle){const s=this.sessions.get(digest),u=s&&this.staff.get(s.staffId);if(!s||!u?.active||s.expiresAt<=now||s.lastSeenAt<=now-idle){this.sessions.delete(digest);return null}s.lastSeenAt=now;return {staffId:u.id,role:u.role}}
 async revoke(digest,now){const s=this.sessions.get(digest);if(s)this.event(s.staffId,null,"logout",now);this.sessions.delete(digest)}
 async rate(key,limit,period,now){let r=this.rates.get(key);if(!r||r.expires<=now){r={expires:now+period,count:0};this.rates.set(key,r)}if(r.count>=limit)return false;r.count++;return true}
 async list(limit){return [...this.rows.values()].sort((a,b)=>b.createdAt-a.createdAt||a.protocol.localeCompare(b.protocol)).slice(0,limit).map(meta)}
 async read(id,actor,now){const r=this.rows.get(id);if(!r||!this.staff.get(actor)?.active)return null;this.event(actor,id,"read",now);return structuredClone(r)}
 async mutate(id,version,m,actor,now){const r=this.rows.get(id),u=this.staff.get(actor);if(!r||r.version!==version||!u?.active||(["hold","release_hold"].includes(m.type)&&u.role!=="admin"))return null;const v=change(meta(r),m,now);if(!v)return null;Object.assign(r,v);this.event(actor,id,m.type,now);return meta(r)}
 async eligible(now,limit){return [...this.rows.values()].filter(r=>eligibleForPurge(r,now)).slice(0,limit).map(meta)}
 async purge(id,actor,now){const r=this.rows.get(id),u=this.staff.get(actor);if(!r||!u?.active||u.role!=="admin"||!eligibleForPurge(r,now))return false;this.rows.delete(id);this.outbox.delete(id);this.event(actor,id,"purged",now);return true}
 async claim(now,leaseMs){const j=[...this.outbox.values()].find(j=>j.sent===null&&j.attempts<5&&j.next<=now&&(!j.leaseUntil||j.leaseUntil<=now));if(!j)return null;j.lease=randomToken();j.leaseUntil=now+leaseMs;j.attempts++;return {protocol:j.protocol,lease:j.lease,attempts:j.attempts}}
 async finish(job,success,now){const j=this.outbox.get(job.protocol);if(!j||j.lease!==job.lease)return;j.sent=success?now:null;j.next=now+Math.min(3600000,2**job.attempts*60000);j.lease=j.leaseUntil=null;this.event(null,j.protocol,success?"notification_sent":"notification_failed",now)}
}
