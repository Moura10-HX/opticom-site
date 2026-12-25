import {readFile} from "node:fs/promises";
import {portalConfig} from "../../lib/portal/config.mjs";
import {openPool,MySqlRepo} from "../../lib/portal/mysql.mjs";
import {newProtocol,keyedDigest} from "../../lib/portal/crypto.mjs";
import {DAY} from "../../lib/portal/domain.mjs";
import {parseRegistration} from "../../lib/cadastro/schema.ts";
const allowedTables=["portal_staff","portal_sessions","portal_rates","portal_registrations","portal_outbox","portal_audit","portal_activations","portal_migrations"];
const config=portalConfig(),pool=openPool(config.db),repo=new MySqlRepo(pool);
const exec=async(sql,args=[])=>{const [rows]=await pool.execute(sql,args);return rows;};
const audit=async(c,actor,event,now)=>c.execute("INSERT INTO portal_audit(actor_id,protocol,event,at_ms) VALUES(?,NULL,?,?)",[actor,event,now]);
const action=process.argv[2];
try{
 if(action==="migrate"){
  const tables=(await exec("SHOW TABLES")).map(r=>Object.values(r)[0]);
  if(tables.some(t=>!allowedTables.includes(t)))throw Error("Unexpected tables; verify the isolated database");
  const sql=(await readFile(new URL("../../sql/portal/001_schema.sql",import.meta.url),"utf8")).replace(/^\s*--.*$/gm,"");
  for(const statement of sql.split(";").map(s=>s.trim()).filter(Boolean))await pool.query(statement);
  const versions=await exec("SELECT version FROM portal_migrations");if(versions.length!==1||Number(versions[0].version)!==1)throw Error("Migration marker invalid");
  console.log("Schema version 1 applied. Verify grants and backup policy.");
 }else if(action==="seed"){
  const count=await exec("SELECT COUNT(*) AS total FROM portal_registrations");
  if(Number(count[0].total)!==0)throw Error("Seed requires empty registrations; no changes");
  const now=Date.now(),statuses=["received","review","approved","rejected"];
  // Synthetic fixed data. Never load input files or real customer data.
  const examples=statuses.map((status,i)=>{
   const raw={company:{cnpj:i%2?"34.238.864/0001-68":"L9.J5B.YRT/0001-01",legalName:"ÓTICA SIMULADA "+(i+1)+" LTDA (FICTÍCIA)",tradeName:"Ótica Exemplo",stateRegistration:"Isento",status:"Ativa (simulada)",email:"contato@example.invalid",phone:"43900000000",whatsapp:"43900000001",cep:"86000000",street:"Rua Exemplo",number:"100",district:"Centro",city:"Londrina",uf:"PR",complement:"Sala fictícia"},administrator:{name:"Pessoa de Exemplo",cpf:"123.456.789-09",birthDate:"15/06/1980",whatsapp:"43900000000"},references:[{company:"Fornecedor fictício",phone:"43900000002"}],extra:{businessType:"Ótica independente",focus:"Ambos",interested:["Hayamax","Zeiss"],channel:"Loja física",origin:"Indicação",notes:"Apenas simulação",marketing:false,acknowledged:true}};
   const data=parseRegistration(raw);if(!data)throw Error("Synthetic fixture rejected");
   const protocol=newProtocol();return {protocol,status,createdAt:status==="rejected"?now-100*DAY:now-i*DAY,lastReviewAt:status==="rejected"?now-95*DAY:now-i*DAY,transferAt:null,holdReason:null,holdReviewAt:null,version:1,envelope:config.dataKeys.encrypt(data,"registration:"+protocol)};
  });
  // Seeds are atomic, audited, and deliberate NOT outbox events. Pilot notification stays disabled.
  await repo.tx(async c=>{
    const [[locked]]=await c.query("SELECT COUNT(*) AS total FROM portal_registrations FOR UPDATE");
    if(Number(locked.total)!==0)throw Error("Seed requires empty registrations");
    for(const r of examples){
     await c.execute("INSERT INTO portal_registrations(protocol,status,created_at,last_review_at,transfer_at,hold_reason,hold_review_at,version,envelope) VALUES(?,?,?,?,?,?,?,?,?)",[r.protocol,r.status,r.createdAt,r.lastReviewAt,r.transferAt,r.holdReason,r.holdReviewAt,r.version,JSON.stringify(r.envelope)]);
     await c.execute("INSERT INTO portal_audit(actor_id,protocol,event,at_ms) VALUES(NULL,?,?,?)",[r.protocol,"synthetic_seed",now]);
    }
  });
  console.log("Four synthetic records seeded; no outbox events.");
 }else if(action==="revoke"){
  const login=process.argv[3]?.trim().toLowerCase();if(!login||login.length>254)throw Error("Email required");
  const loginDigest=keyedDigest(config.rateKey,"login:"+login);
  await repo.tx(async c=>{
   const [[staff]]=await c.execute("SELECT id,active FROM portal_staff WHERE login_digest=? FOR UPDATE",[loginDigest]);
   if(!staff)throw Error("Staff not found");
   await c.execute("UPDATE portal_staff SET active=FALSE WHERE id=?",[staff.id]);
   await c.execute("DELETE FROM portal_sessions WHERE staff_id=?",[staff.id]);
   await c.execute("UPDATE portal_activations SET completed_at=?,enrollment_digest=NULL,enrollment_expires_at=NULL,mfa_envelope=NULL WHERE login_digest=? AND completed_at IS NULL",[Date.now(),loginDigest]);
   await audit(c,staff.id,"staff_revoked",Date.now());
  });
  console.log("Staff deactivated and sessions revoked.");
 }else if(action==="housekeeping"){
  // No customer purge. Expired sessions/rate and enrollment secrets are cleared.
  const now=Date.now();
  await repo.tx(async c=>{
   await c.execute("DELETE FROM portal_sessions WHERE expires_at<=? OR last_seen_at<=?",[now,now-1800000]);
   await c.execute("DELETE FROM portal_rates WHERE expires_at<=?",[now]);
   await c.execute("UPDATE portal_activations SET enrollment_digest=NULL,enrollment_expires_at=NULL,mfa_envelope=NULL WHERE completed_at IS NULL AND enrollment_expires_at<=?",[now]);
  });
  console.log("Expired session/rate/enrollment material cleared.");
 }else throw Error("Choose migrate, seed, revoke, housekeeping.");
}catch{console.error("Operation failed; inspect configuration/schema privately. No sensitive error details logged.");process.exitCode=1;}finally{await pool.end();}
