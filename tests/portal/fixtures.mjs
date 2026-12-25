import {randomBytes,randomUUID} from "node:crypto";
import {TOTP,Secret} from "otpauth";
import {KeyRing,hashPassword,keyedDigest} from "../../lib/portal/crypto.mjs";
import {Service} from "../../lib/portal/service.mjs";
import {MemoryRepo} from "./memory-repo.mjs";
export function fixture(suffix="A"){return {company:{cnpj:"L9.J5B.YRT/0001-01",legalName:"ÓTICA DEMONSTRAÇÃO "+suffix+" LTDA (FICTÍCIA)",tradeName:"Ótica Exemplo",stateRegistration:"Isento",status:"Ativa (simulada)",email:"contato@example.invalid",phone:"43900000000",whatsapp:"43900000001",cep:"86000000",street:"Rua Exemplo",number:"100",district:"Centro",city:"Londrina",uf:"PR",complement:"Sala fictícia"},administrator:{name:"Pessoa de Exemplo",cpf:"123.456.789-09",birthDate:"15/06/1980",whatsapp:"43900000000"},references:[{company:"Fornecedor fictício",phone:"43900000002"}],extra:{businessType:"Ótica independente",focus:"Ambos",interested:["Hayamax","Zeiss"],channel:"Loja física",origin:"Indicação",notes:"Apenas simulação",marketing:false,acknowledged:true}}}
// Strictly synthetic validator: production must inject existing Opticom schema parser.
// Accept only exact known fixture variant; no real client material.
export function syntheticValidator(value){if(!value||!["A","B","C","D"].some(s=>JSON.stringify(value)===JSON.stringify(fixture(s))))return null;return structuredClone(value)}
export async function createFixture({password,secretBase32,role="admin",clock=Date.now}){
 const repo=new MemoryRepo(),dataKeys=new KeyRing(new Map([["data-demo",randomBytes(32)]]),"data-demo"),mfaKeys=new KeyRing(new Map([["mfa-demo",randomBytes(32)]]),"mfa-demo"),rateKey=randomBytes(32),csrfKey=randomBytes(32);
 const id=randomUUID(),login="financeiro-demo@example.invalid";
 repo.staff.set(id,{id,loginDigest:keyedDigest(rateKey,"login:"+login),passwordHash:await hashPassword(password),mfaEnvelope:mfaKeys.encrypt(secretBase32,"staff:"+id),lastTotpStep:-1,role,active:true});
 return {repo,id,login,service:new Service({repo,dataKeys,mfaKeys,rateKey,csrfKey,validateRegistration:syntheticValidator,now:clock}),token:(now=clock())=>new TOTP({algorithm:"SHA1",digits:6,period:30,secret:Secret.fromBase32(secretBase32)}).generate({timestamp:now})}
}
