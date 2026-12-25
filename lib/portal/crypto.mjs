import {createCipheriv,createDecipheriv,createHash,createHmac,randomBytes,scrypt,timingSafeEqual} from "node:crypto";
import {TOTP,Secret} from "otpauth";
const enc=b=>b.toString("base64url");
const dec=s=>{if(typeof s!=="string"||!/^[A-Za-z0-9_-]+$/.test(s))throw Error("Bad encoding");return Buffer.from(s,"base64url")};
export class KeyRing {
 constructor(keys,current){if(!keys.has(current)||[...keys].some(([id,k])=>!/^[\w-]{1,32}$/.test(id)||!Buffer.isBuffer(k)||k.length!==32))throw Error("Bad key ring");this.keys=keys;this.current=current;}
 encrypt(value,aad){const nonce=randomBytes(12),keyId=this.current,c=createCipheriv("aes-256-gcm",this.keys.get(keyId),nonce,{authTagLength:16});c.setAAD(Buffer.from("opticom:v1:"+keyId+":"+aad));const ct=Buffer.concat([c.update(JSON.stringify(value),"utf8"),c.final()]);return {version:1,keyId,nonce:enc(nonce),tag:enc(c.getAuthTag()),ciphertext:enc(ct)};}
 decrypt(e,aad){if(e.version!==1||!this.keys.has(e.keyId))throw Error("Bad envelope");const nonce=dec(e.nonce),tag=dec(e.tag);if(nonce.length!==12||tag.length!==16)throw Error("Bad envelope");const d=createDecipheriv("aes-256-gcm",this.keys.get(e.keyId),nonce,{authTagLength:16});d.setAAD(Buffer.from("opticom:v1:"+e.keyId+":"+aad));d.setAuthTag(tag);const clear=Buffer.concat([d.update(dec(e.ciphertext)),d.final()]);try{return JSON.parse(clear.toString("utf8"));}finally{clear.fill(0);}}
 rotate(e,aad){return this.encrypt(this.decrypt(e,aad),aad)}
}
export const newProtocol=()=>"CAD-"+randomBytes(16).toString("hex").toUpperCase();
export const validProtocol=x=>typeof x==="string"&&/^CAD-[A-F0-9]{32}$/.test(x);
export const randomToken=()=>enc(randomBytes(32));
export const digest=x=>createHash("sha256").update(x).digest("hex");
export const keyedDigest=(key,x)=>createHmac("sha256",key).update(x).digest("hex");
export function equal(a,b){if(typeof a!=="string"||typeof b!=="string")return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
const opts={N:32768,r:8,p:1,maxmem:64*1024*1024};
const derive=(password,salt)=>new Promise((res,rej)=>scrypt(password,salt,64,opts,(e,k)=>e?rej(e):res(k)));
export async function hashPassword(password){if(typeof password!=="string"||password.length<12||password.length>128)throw Error("Invalid password");const salt=randomBytes(16),key=await derive(password,salt);try{return "scrypt-v1:"+enc(salt)+":"+enc(key)}finally{key.fill(0)}}
export async function verifyPassword(password,stored){if(typeof password!=="string"||password.length<1||password.length>128||typeof stored!=="string")return false;try{const parts=stored.split(":");if(parts.length!==3||parts[0]!=="scrypt-v1")return false;const salt=dec(parts[1]),expected=dec(parts[2]);if(salt.length!==16||expected.length!==64)return false;const key=await derive(password,salt);try{return timingSafeEqual(key,expected)}finally{key.fill(0)}}catch{return false}}
export const dummyHash="scrypt-v1:"+enc(Buffer.alloc(16))+":"+enc(Buffer.alloc(64));
export function totpStep(base32,token,now){if(typeof base32!=="string"||!/^[A-Z2-7]{32,128}$/.test(base32)||typeof token!=="string"||!/^[0-9]{6}$/.test(token))return null;try{const totp=new TOTP({algorithm:"SHA1",digits:6,period:30,secret:Secret.fromBase32(base32)});const delta=totp.validate({token,timestamp:now,window:1});return delta===null?null:Math.floor(now/30000)+delta}catch{return null}}
