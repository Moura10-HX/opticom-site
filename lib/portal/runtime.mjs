import {Service} from "./service.mjs";
import {MySqlRepo,openPool} from "./mysql.mjs";
import {portalGate,portalConfig} from "./config.mjs";
let singleton;
export function portalReady(){try{return portalGate()&&Boolean(portalConfig());}catch{return false;}}
export function portalRuntime(validateRegistration){
 if(!portalReady())return null;
 if(!singleton){
  const config=portalConfig(),pool=openPool(config.db);
  singleton={origin:config.origin,pool,service:new Service({repo:new MySqlRepo(pool),dataKeys:config.dataKeys,mfaKeys:config.mfaKeys,rateKey:config.rateKey,csrfKey:config.csrfKey,validateRegistration})};
 }
 return singleton;
}
