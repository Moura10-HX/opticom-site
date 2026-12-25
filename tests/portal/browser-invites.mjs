import {randomUUID,randomBytes} from "node:crypto";
import {writeFile} from "node:fs/promises";
import {portalConfig} from "../../lib/portal/config.mjs";
import {openPool} from "../../lib/portal/mysql.mjs";
import {digest,keyedDigest,randomToken} from "../../lib/portal/crypto.mjs";
const config=portalConfig();
if(process.env.PORTAL_TEST_ONLY!=="1"||config.db.database!=="portal_browser_test"||config.db.port!==33317)throw Error("Disposable test DB only");
const pool=openPool(config.db),accounts=[];
try{
 for(const role of ["admin","finance"]){
  const email="browser-"+role+"-"+randomBytes(4).toString("hex")+"@example.invalid",token=randomToken(),password="synthetic-"+randomBytes(18).toString("hex");
  await pool.execute("INSERT INTO portal_activations(id,token_digest,login_digest,role,expires_at) VALUES(?,?,?,?,?)",[randomUUID(),digest(token),keyedDigest(config.rateKey,"login:"+email),role,Date.now()+1800000]);
  accounts.push({role,email,token,password});
 }
 await writeFile("/tmp/portal-browser-fixtures.json",JSON.stringify(accounts),{mode:0o600,flag:"wx"});
}finally{await pool.end()}
