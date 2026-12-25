import {writeFile} from "node:fs/promises";
import {newProtocol,KeyRing} from "../../lib/portal/crypto.mjs";
import {parseRegistration} from "../../lib/cadastro/schema.ts";
import {DAY} from "../../lib/portal/domain.mjs";
// Offline SQL generator: output contains only encrypted synthetic payload + non-PII metadata.
// Requires data key ring identical to server; do not store key in generated SQL.
const raw=JSON.parse(process.env.PORTAL_DATA_KEYS_JSON||"{}"),current=process.env.PORTAL_DATA_CURRENT_KEY;
if(!current||!raw||typeof raw!=="object"||Array.isArray(raw))throw Error("Missing data ring");
const ring=new KeyRing(new Map(Object.entries(raw).map(([id,k])=>[id,Buffer.from(k,"base64url")])),current);
const now=Date.now(),statuses=["received","review","approved","rejected"];
const rows=statuses.map((status,i)=>{
 const data=parseRegistration({company:{cnpj:i%2?"34.238.864/0001-68":"L9.J5B.YRT/0001-01",legalName:"ÓTICA SIMULADA "+(i+1)+" LTDA (FICTÍCIA)",tradeName:"Ótica Exemplo",stateRegistration:"Isento",status:"Ativa (simulada)",email:"contato@example.invalid",phone:"43900000000",whatsapp:"43900000001",cep:"86000000",street:"Rua Exemplo",number:"100",district:"Centro",city:"Londrina",uf:"PR",complement:"Sala fictícia"},administrator:{name:"Pessoa de Exemplo",cpf:"123.456.789-09",birthDate:"15/06/1980",whatsapp:"43900000000"},references:[{company:"Fornecedor fictício",phone:"43900000002"}],extra:{businessType:"Ótica independente",focus:"Ambos",interested:["Hayamax","Zeiss"],channel:"Loja física",origin:"Indicação",notes:"Apenas simulação",marketing:false,acknowledged:true}});
 if(!data)throw Error("Synthetic fixture rejected");
 const id=newProtocol(),envelope=JSON.stringify(ring.encrypt(data,"registration:"+id));
 return [id,status,status==="rejected"?now-100*DAY:now-i*DAY,status==="rejected"?now-95*DAY:now-i*DAY,envelope];
});
const q=x=>"'"+String(x).replaceAll("'","''")+"'";
const selects=rows.map(([id,status,created,review,encrypted],i)=>"SELECT "+[q(id)+(i===0?" AS protocol":""),q(status)+(i===0?" AS status":""),created+(i===0?" AS created_at":""),review+(i===0?" AS last_review_at":""),q(encrypted)+(i===0?" AS envelope":"")].join(",")).join("\nUNION ALL\n");
const protocols=rows.map(r=>q(r[0])).join(",");
const sql="-- Import only in dedicated empty pilot schema. No raw data or keys.\nSTART TRANSACTION;\nINSERT INTO portal_registrations(protocol,status,created_at,last_review_at,transfer_at,hold_reason,hold_review_at,version,envelope)\nSELECT seed.protocol,seed.status,seed.created_at,seed.last_review_at,NULL,NULL,NULL,1,seed.envelope FROM (\n"+selects+"\n) AS seed WHERE NOT EXISTS (SELECT 1 FROM portal_registrations);\nINSERT INTO portal_audit(actor_id,protocol,event,at_ms) SELECT NULL,r.protocol,'synthetic_seed',"+now+" FROM portal_registrations r WHERE r.protocol IN ("+protocols+") AND NOT EXISTS (SELECT 1 FROM portal_audit a WHERE a.protocol=r.protocol AND a.event='synthetic_seed');\nCOMMIT;\n";
await writeFile("portal-seed-encrypted.sql",sql,{flag:"wx",mode:0o600});console.log("Encrypted synthetic seed generated; four samples, no outbox, no e-mail.");
