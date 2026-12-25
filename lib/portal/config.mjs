import {KeyRing} from "./crypto.mjs";
const origins=new Set(["https://www.opticom.com.br","https://opticom.com.br"]);
const keyB64=/^[A-Za-z0-9_-]{43}$/;
function required(env,name){const v=env[name];if(typeof v!=="string"||!v.trim())throw Error("Missing portal configuration");return v;}
function uniqueRing(env,name,currentName){
 const parsed=JSON.parse(required(env,name));
 if(!parsed||typeof parsed!=="object"||Array.isArray(parsed)||!Object.keys(parsed).length)throw Error("Invalid portal key ring");
 const values=Object.entries(parsed).map(([id,key])=>{if(typeof key!=="string"||!keyB64.test(key)||Buffer.from(key,"base64url").length!==32)throw Error("Invalid key");return [id,Buffer.from(key,"base64url")];});
 const ring=new KeyRing(new Map(values),required(env,currentName));
 return {ring,keys:values.map(([,v])=>v)};
}
export function portalGate(env=process.env){return env.OPTICOM_PORTAL_PILOT_ENABLED==="1"&&env.PORTAL_DB_ENV==="pilot";}
export function portalConfig(env=process.env){
 if(!portalGate(env))throw Error("Portal disabled");
 const origin=required(env,"PORTAL_PUBLIC_ORIGIN");if(!origins.has(origin))throw Error("Invalid canonical origin");
 const data=uniqueRing(env,"PORTAL_DATA_KEYS_JSON","PORTAL_DATA_CURRENT_KEY"),mfa=uniqueRing(env,"PORTAL_MFA_KEYS_JSON","PORTAL_MFA_CURRENT_KEY");
 const key=name=>{const v=required(env,name);if(!keyB64.test(v))throw Error("Invalid key");return Buffer.from(v,"base64url");};
 const rateKey=key("PORTAL_RATE_KEY"),csrfKey=key("PORTAL_CSRF_KEY");
 const keys=[...data.keys,...mfa.keys,rateKey,csrfKey].map(v=>v.toString("base64url"));if(new Set(keys).size!==keys.length)throw Error("Portal keys must be distinct");
 const db=parseDatabaseUrl(required(env,"DATABASE_URL"));
 return {origin,dataKeys:data.ring,mfaKeys:mfa.ring,rateKey,csrfKey,db};
}
export function parseDatabaseUrl(value){
 let u;try{u=new URL(value);}catch{throw Error("Invalid DATABASE_URL");}
 if(u.protocol!=="mysql:"||u.hostname!=="127.0.0.1"||u.search||u.hash||!u.username||!u.password||!/^\/[A-Za-z0-9_]{1,64}$/.test(u.pathname))throw Error("Dedicated loopback MySQL required");
 const port=Number(u.port||3306),database=u.pathname.slice(1);
 if(!Number.isSafeInteger(port)||port<1||port>65535||["mysql","information_schema","performance_schema","sys"].includes(database.toLowerCase()))throw Error("Invalid dedicated database");
 return {host:u.hostname,port,database,user:decodeURIComponent(u.username),password:decodeURIComponent(u.password)};
}
// Only known public hostnames can trigger this fixed-origin redirect. A proxy's
// internal Host header is ignored; never take the destination from request input.
export function canonicalPortalRedirect(host,forwardedHost,env=process.env){
 const origin=portalConfig(env).origin,canonical=new URL(origin).hostname;
 const recognized=["www.opticom.com.br","opticom.com.br"];
 const supplied=[host,forwardedHost].map(v=>typeof v==="string"?v.toLowerCase():"").find(v=>recognized.includes(v));
 return supplied&&supplied!==canonical?origin+"/cadastro/administracao":null;
}
