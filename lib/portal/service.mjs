import {randomUUID} from "node:crypto";
import {Secret} from "otpauth";
import {dummyHash,digest,equal,keyedDigest,newProtocol,randomToken,totpStep,validProtocol,verifyPassword,hashPassword} from "./crypto.mjs";
import {notification} from "./domain.mjs";
export class Service {
 #inflight=0;
 constructor({repo,dataKeys,mfaKeys,rateKey,csrfKey,validateRegistration,now=Date.now}){if(rateKey.length!==32||csrfKey.length!==32||rateKey.equals(csrfKey))throw Error("Invalid keys");Object.assign(this,{repo,dataKeys,mfaKeys,rateKey,csrfKey,validateRegistration,now})}
 async register(raw){const data=this.validateRegistration(raw);if(!data)return null;const now=this.now();const id=newProtocol();if(!await this.repo.rate("register-global",30,3600000,now)||!await this.repo.rate("register:"+keyedDigest(this.rateKey,data.company.cnpj.replace(/[.\/-]/g,"").toUpperCase()),2,3600000,now))return null;
 await this.repo.create({protocol:id,status:"received",createdAt:now,lastReviewAt:now,transferAt:null,holdReason:null,holdReviewAt:null,version:1,envelope:this.dataKeys.encrypt(data,"registration:"+id)},now);return id}
 async login(login,password,code){if(typeof login!=="string"||login.length>254||typeof password!=="string"||password.length>128||typeof code!=="string"||code.length!==6)return null;const now=this.now(),key=keyedDigest(this.rateKey,"login:"+login.trim().toLowerCase());
 if(!await this.repo.rate("login-global",80,900000,now)||!await this.repo.rate("login:"+key,5,900000,now)||this.#inflight>=4)return null;
 this.#inflight++;try{const staff=await this.repo.staffByLogin(key);const ok=await verifyPassword(password,staff?.passwordHash||dummyHash);if(!staff||!ok||!staff.active||!["finance","admin"].includes(staff.role))return null;const secret=this.mfaKeys.decrypt(staff.mfaEnvelope,"staff:"+staff.id),step=totpStep(secret,code,now);if(step===null||step<=staff.lastTotpStep)return null;
 const token=randomToken(),session={digest:digest(token),staffId:staff.id,createdAt:now,lastSeenAt:now,expiresAt:now+28800000};return await this.repo.login(staff.id,staff.passwordHash,step,session)?token:null}finally{this.#inflight--}}

 async startActivation(login,token){
  if(typeof login!=="string"||login.length>254||typeof token!=="string"||!/^[A-Za-z0-9_-]{43}$/.test(token))return null;
  const now=this.now(),tokenDigest=digest(token),loginDigest=keyedDigest(this.rateKey,"login:"+login.trim().toLowerCase());
  if(!await this.repo.rate("activation-global",40,900000,now)||!await this.repo.rate("activation:"+tokenDigest,4,900000,now))return null;
  const enrollmentToken=randomToken(),enrollmentDigest=digest(enrollmentToken);
  const result=await this.repo.claimActivation(tokenDigest,loginDigest,enrollmentDigest,now,id=>{
   const secret=new Secret({size:20}).base32;
   return {secret,envelope:this.mfaKeys.encrypt(secret,"activation:"+id)};
  });
  if(!result)return null;
  return {enrollmentToken,secret:result.secret,csrf:keyedDigest(this.csrfKey,"enrollment:"+enrollmentToken)};
 }
 async finishActivation(enrollmentToken,csrf,password,code){
  if(typeof enrollmentToken!=="string"||!/^[A-Za-z0-9_-]{43}$/.test(enrollmentToken)||!equal(keyedDigest(this.csrfKey,"enrollment:"+enrollmentToken),csrf)||typeof password!=="string"||password.length<12||password.length>128||typeof code!=="string"||!/^[0-9]{6}$/.test(code))return false;
  const now=this.now(),enrollmentDigest=digest(enrollmentToken);
  if(!await this.repo.rate("enroll-global",40,900000,now)||!await this.repo.rate("enroll:"+enrollmentDigest,5,600000,now)||this.#inflight>=4)return false;
  this.#inflight++;
  try{
   const row=await this.repo.pendingActivation(enrollmentDigest,now);if(!row||!["finance","admin"].includes(row.role))return false;
   const secret=this.mfaKeys.decrypt(row.envelope,"activation:"+row.id),step=totpStep(secret,code,now);
   if(step===null)return false;
   const id=randomUUID(),staff={id,loginDigest:row.loginDigest,role:row.role,passwordHash:await hashPassword(password),mfaEnvelope:this.mfaKeys.encrypt(secret,"staff:"+id),lastTotpStep:step};
   return await this.repo.completeActivation(enrollmentDigest,row.id,staff,this.now());
  }finally{this.#inflight--}
 }
 async principal(token){if(typeof token!=="string"||!/^[A-Za-z0-9_-]{43}$/.test(token))return null;const sessionDigest=digest(token),p=await this.repo.access(sessionDigest,this.now(),1800000);if(!p||!["finance","admin"].includes(p.role))return null;return {...p,sessionDigest,csrf:keyedDigest(this.csrfKey,"csrf:"+token)}}
 csrf(principal,submitted){return equal(principal.csrf,submitted)}
 async logout(p){await this.repo.revoke(p.sessionDigest,this.now())}
 async list(p){if(!p)return [];return this.repo.list(50)}
 async detail(p,id){if(!p||!validProtocol(id))return null;const row=await this.repo.read(id,p.staffId,this.now());if(!row)return null;const {envelope,...meta}=row;const registration=this.validateRegistration(this.dataKeys.decrypt(envelope,"registration:"+id));if(!registration)throw Error("Invalid encrypted registration");return {meta,registration}}
 async mutate(p,id,version,m){if(!p||!validProtocol(id)||!Number.isInteger(version)||version<1||!m||typeof m!=="object")return null;if(["hold","release_hold"].includes(m.type)&&p.role!=="admin")return null;return this.repo.mutate(id,version,m,p.staffId,this.now())}
 async retention(p){return p?.role==="admin"?this.repo.eligible(this.now(),100):[]}
 async purge(p,id,confirm){return p?.role==="admin"&&validProtocol(id)&&confirm===true?this.repo.purge(id,p.staffId,this.now()):false}
 async notifyOne(send){const job=await this.repo.claim(this.now(),60000);if(!job)return false;let ok=false;try{ok=await send(notification(job.protocol))}catch{}await this.repo.finish(job,ok,this.now());return ok}
}
