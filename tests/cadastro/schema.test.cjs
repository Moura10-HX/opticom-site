const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const root = process.env.CADASTRO_TEST_COMPILED;
if (!root) throw new Error("Set CADASTRO_TEST_COMPILED to the temporary TypeScript compilation path.");
const consentModule=require(path.join(root,"consent.js"));
const validConsent={version:consentModule.transferConsentVersion,accepted:true,acceptedAt:new Date().toISOString()};
const schema = require(path.join(root,"schema.js"));
const serpro = require(path.join(root,"serpro.js"));
const server = require(path.join(root,"server.js"));
const {isValidCnpj,normalizeCnpj,formatCnpj,parseRegistration,emptyAdministrator,emptyExtra,validateStep} = schema;
function fixture() {
  return {company:{...serpro.mockCompany("L9J5BYRT000101"),stateRegistration:"ISENTO",whatsapp:"43900000001"},administrator:{...emptyAdministrator,name:"Pessoa Exemplo",cpf:"123.456.789-09",birthDate:"15/06/1980",whatsapp:"43900000000"},references:[],extra:{...emptyExtra,businessType:"Ótica independente",channel:"Loja física",acknowledged:true}};
}

test("CNPJ: examples Serpro and official alphanumeric calculation",()=>{
  for (const value of ["L9J5BYRT000101","34238864000168","12ABC34501DE35","L9.J5B.YRT/0001-01"]) assert.equal(isValidCnpj(value), true, value);
  for (const value of ["L9.J5B.YRT/0001-00","34238864000169","00000000000000","11111111111111","ABCD","L9J5BYRT0001AA", "34238864000168!"]) assert.equal(isValidCnpj(value), false, value);
  assert.equal(normalizeCnpj("l9.j5b.yrt/0001-01"),"L9J5BYRT000101");
  assert.equal(formatCnpj("l9j5byrt000101"),"L9.J5B.YRT/0001-01");
});

test("minimum business registration; optional references; malformed payloads rejected",()=>{
  const valid=fixture();
  assert.ok(parseRegistration(valid));
  assert.equal(parseRegistration(null),null);
  assert.equal(parseRegistration({company:{}}),null);
  for(const edit of [
    f=>f.company.stateRegistration="", f=>f.company.stateRegistration="   ", f=>f.company.whatsapp="",f=>f.company.whatsapp="123",f=>f.administrator.whatsapp="",f=>f.company.cnpj="bad", f=>f.company.email="bad", f=>f.company.phone="123",
    f=>f.company.uf="XX", f=>f.company.cep="123", f=>f.administrator=null,
    f=>f.administrator.whatsapp="bad",f=>f.administrator.name=" ",f=>f.administrator.cpf="123.456.789-00",f=>f.administrator.birthDate="31/02/1980",
    f=>f.references.push({company:"",phone:"123"}),f=>f.extra.acknowledged=false,
    f=>f.extra.interested=["Inválido"], f=>f.extra.interested=["Hoya","Hoya"], f=>f.extra.interested="Hayamax", f=>f.extra.notes="x".repeat(1501),f=>f.extra.marketing="yes",f=>f.extra.channel=""
  ]) { const f=fixture(); edit(f); assert.equal(parseRegistration(f),null); }
  assert.equal(validateStep(valid,2),null);
  assert.equal(validateStep(valid,0),null);
  for(const ie of ["ISENTO","isento","123456789"]){valid.company.stateRegistration=ie;assert.ok(parseRegistration(valid));}
  assert.equal("focus" in parseRegistration(valid).extra,false);
});

test("Serpro mapped official camelCase, legacy example snake_case, no QSA or IE invented",()=>{
  const data={ni:"L9J5BYRT000101",nomeEmpresarial:"EMPRESA FICTÍCIA",nomeFantasia:"EXEMPLO",dataAbertura:"2020-01-01",situacaoCadastral:{codigo:"02"},cnaePrincipal:{codigo:"4774100",descricao:"Óptica"},naturezaJuridica:{codigo:"206-2",descricao:"Limitada"},endereco:{tipoLogradouro:"RUA",logradouro:"EXEMPLO",numero:"1",bairro:"CENTRO",municipio:{codigo:"123",descricao:"LONDRINA"},uf:"PR",cep:"86000000"},telefone:[{ddd:"043",numero:"900000000"}],correioEletronico:"exemplo@example.invalid",socios:[{cpf:"DO NOT EXPOSE"}]};
  const output=serpro.mapSerpro(data,data.ni);
  assert.equal(output.status,"Ativa"); assert.equal(output.city,"LONDRINA");assert.equal(output.phone,"43900000000"); assert.equal(output.stateRegistration,"");assert.equal(output.whatsapp,""); assert.equal(output.street,"RUA EXEMPLO");assert.equal(output.socios,undefined); for(const key of ["openingDate","legalNature","cnae"])assert.equal(output[key],undefined);
  const legacy={ni:data.ni,nome_empresarial:"FICTÍCIA",situacao_cadastral:{codigo:"08"},endereco:{municipio:"LONDRINA",uf:"PR"},telefones:[{ddd:"43",numero:"900000000"}]};
  assert.equal(serpro.mapSerpro(legacy,data.ni).status,"Baixada");assert.equal(serpro.mapSerpro(legacy,data.ni).city,"LONDRINA");
  assert.throws(()=>serpro.mapSerpro(data,"34238864000168"));
  assert.throws(()=>serpro.mapSerpro({ni:data.ni},data.ni));
});

test("OAuth and lookup use documented gateway via mocked fetch only",async ()=>{
  process.env.SERPRO_CONSUMER_KEY="test-key";process.env.SERPRO_CONSUMER_SECRET="test-secret";
  const oldFetch=global.fetch;
  const calls=[];
  global.fetch=async(url,options)=>{
    calls.push({url,options});
    if(url.endsWith("/token"))return Response.json({access_token:"fake-token",expires_in:3600});
    return Response.json({ni:"L9J5BYRT000101",nomeEmpresarial:"EMPRESA DE TESTE",situacaoCadastral:{codigo:"2"}});
  };
  try {
    assert.equal((await serpro.lookupSerpro("L9J5BYRT000101")).legalName,"EMPRESA DE TESTE");
    await serpro.lookupSerpro("L9J5BYRT000101");
    assert.equal(calls.length,3);
    assert.equal(calls[0].url,"https://gateway.apiserpro.serpro.gov.br/token");
    assert.equal(calls[0].options.headers.Authorization,"Basic "+Buffer.from("test-key:test-secret").toString("base64"));
    assert.equal(calls[0].options.body,"grant_type=client_credentials");
    assert.equal(calls[1].url,"https://gateway.apiserpro.serpro.gov.br/consulta-cnpj-df/v2/basica/L9J5BYRT000101");
    assert.equal(calls[1].options.headers.Authorization,"Bearer fake-token");
  } finally {global.fetch=oldFetch;delete process.env.SERPRO_CONSUMER_KEY;delete process.env.SERPRO_CONSUMER_SECRET;}
});

test("quota fail closed unless explicitly configured, origin rejects foreign requests",()=>{
  delete process.env.SERPRO_CNPJ_MAX_LOOKUPS_PER_HOUR;
  assert.equal(server.paidQuotaAvailable(),false);
  process.env.SERPRO_CNPJ_MAX_LOOKUPS_PER_HOUR="1";
  assert.equal(server.paidQuotaAvailable(),true);assert.equal(server.paidQuotaAvailable(),false);
  process.env.OPTICOM_CADASTRO_PREVIEW="1";
  assert.equal(server.allowedOrigin(new Request("http://127.0.0.1:3000/api",{headers:{origin:"http://127.0.0.1:3000"}})),true);
  assert.equal(server.allowedOrigin(new Request("http://127.0.0.1:3000/api",{headers:{origin:"https://external.example"}})),false);
  assert.equal(server.previewForHost("www.opticom.com.br",null),false);
  assert.equal(server.previewForHost("127.0.0.1:3000","www.opticom.com.br"),false);
  delete process.env.OPTICOM_CADASTRO_PREVIEW;
  assert.equal(server.allowedOrigin(new Request("https://www.opticom.com.br/api",{headers:{origin:"https://www.opticom.com.br"}})),true);
  assert.equal(server.allowedOrigin(new Request("https://www.opticom.com.br/api")),false);
});

test("BrasilAPI maps only necessary public data and handles missing email or QSA safely",async()=>{
  const brasil=require(path.join(root,"brasilapi.js"));
  const data={cnpj:"L9J5BYRT000101",razao_social:"ÓTICA EXEMPLO",nome_fantasia:"FICTÍCIA",data_inicio_atividade:"2020-01-01",descricao_situacao_cadastral:"ATIVA",natureza_juridica:"Limitada",cnae_fiscal:4774100,cnae_fiscal_descricao:"Artigos ópticos",ddd_telefone_1:"43900000000",email:null,cep:"86000000",descricao_tipo_de_logradouro:"RUA",logradouro:"EXEMPLO",numero:"10",bairro:"CENTRO",municipio:"LONDRINA",uf:"PR",complemento:null,qsa:[{nome_socio:"NOT INCLUDED"}]};
  const result=brasil.mapBrasilApi(data,data.cnpj);
  assert.equal(result.legalName,"ÓTICA EXEMPLO");assert.equal(result.phone,"43900000000");assert.equal(result.email,"");assert.equal(result.city,"LONDRINA");assert.equal(result.stateRegistration,"");assert.equal(result.qsa,undefined);for(const key of ["openingDate","legalNature","cnae"])assert.equal(result[key],undefined);
  assert.throws(()=>brasil.mapBrasilApi({...data,cnpj:"34238864000168"},data.cnpj));
  const oldFetch=global.fetch;
  let status=200;
  global.fetch=async(url,opts)=>{assert.equal(url,"https://brasilapi.com.br/api/cnpj/v1/L9J5BYRT000101");assert.equal(opts.cache,"no-store");return Response.json(status===200?data:{},{status});};
  try{assert.equal((await brasil.lookupBrasilApi(data.cnpj)).legalName,"ÓTICA EXEMPLO");status=404;assert.equal(await brasil.lookupBrasilApi(data.cnpj),null);status=503;await assert.rejects(()=>brasil.lookupBrasilApi(data.cnpj));}finally{global.fetch=oldFetch;}
});

test("SMTP mail includes approved fields, only fixed Financeiro recipient, no PII in headers",async()=>{
  const mail=require(path.join(root,"mail.js"));
  const protocol="CAD-"+"A".repeat(32);
  const f=fixture();f.company.legalName="ÓTICA FICTÍCIA\r\nBcc: external@example.invalid";f.company.to=["other@example.invalid"];f.extra.interested=["Hayamax","Varilux","Zeiss","Hoya","Outros"];f.company.openingDate="2020-01-01";f.company.legalNature="Test";f.company.cnae="1234";
  const message=mail.buildRegistrationMail(parseRegistration(f),"cadastro@opticom.com.br",protocol);
  assert.deepEqual(message.to,["financeiro@opticom.com.br"]);
  assert.deepEqual(message.envelope,{from:"cadastro@opticom.com.br",to:["financeiro@opticom.com.br"]});
  assert.equal(message.subject,"Novo cadastro Opticom — protocolo "+protocol);
  assert.equal(message.messageId,"<"+protocol.toLowerCase()+"@opticom.com.br>");
  assert.equal(message.replyTo,undefined);assert.equal(message.cc,undefined);assert.equal(message.bcc,undefined);assert.equal(message.html,undefined);assert.equal(message.attachments,undefined);
  assert.ok(!message.subject.includes("123.456"));assert.ok(!message.text.includes("\nBcc:"));assert.ok(!message.text.includes("other@example.invalid"));
  assert.ok(message.text.includes("SÓCIO ADMINISTRADOR"));assert.ok(message.text.includes("CPF: 123.456.789-09"));assert.ok(message.text.includes("Data de nascimento: 15/06/1980"));assert.ok(message.text.includes("WhatsApp: 43900000000"));
  assert.ok(message.text.includes("Interesse no portfólio: Hayamax, Varilux, Zeiss, Hoya, Outros"));assert.ok(!/Abertura:|Natureza jurídica:|CNAE:/.test(message.text));
  assert.throws(()=>mail.buildRegistrationMail(f,"financeiro@opticom.com.br",protocol));assert.throws(()=>mail.buildRegistrationMail(f,"cadastro@other.example",protocol));assert.throws(()=>mail.buildRegistrationMail(f,"cadastro@opticom.com.br","fake"));
  let count=0;await mail.sendRegistrationWithTransport(f,"cadastro@opticom.com.br",protocol,{sendMail:async m=>{count++;assert.deepEqual(m.to,["financeiro@opticom.com.br"]);return {accepted:["financeiro@opticom.com.br"],rejected:[]}}});assert.equal(count,1);
  await assert.rejects(()=>mail.sendRegistrationWithTransport(f,"cadastro@opticom.com.br",protocol,{sendMail:async()=>({accepted:[],rejected:["financeiro@opticom.com.br"]})}));
});

test("Opaque submission claim, challenge, idempotency, ambiguity, capacity and no PII cache",async()=>{
 const {SubmissionLedger,submitByEmail}=require(path.join(root,"submission.js"));const {randomUUID}=require("node:crypto");
 let now=1000,sendCount=0,verifyCount=0;const ledger=new SubmissionLedger(()=>now,100,2),body={registration:fixture(),transferConsent:validConsent,submissionId:randomUUID(),turnstileToken:"synthetic"};
 const deps={ledger,takeRate:()=>true,takeDistributedRate:async()=>"allowed",verify:async()=>{verifyCount++;return "ok"},send:async()=>{sendCount++}};
 const result=await submitByEmail(body,deps);assert.equal(result.status,200);assert.ok(result.body.protocol.startsWith("CAD-"));
 const duplicate=await submitByEmail(body,deps);assert.equal(duplicate.body.protocol,result.body.protocol);assert.equal(sendCount,1);assert.equal(verifyCount,2);
 assert.ok(!JSON.stringify([...ledger.entries]).includes("123.456.789-09"));assert.ok(!JSON.stringify([...ledger.entries]).includes("L9J5BYRT"));
 const other={...body,submissionId:randomUUID()};const failure=await submitByEmail(other,{...deps,send:async()=>{sendCount++;throw Error("simulated ambiguous")}});assert.equal(failure.status,503);assert.ok(failure.body.protocol);assert.equal((await submitByEmail(other,deps)).status,409);assert.equal(sendCount,2);
 assert.equal((await submitByEmail({...body,submissionId:randomUUID()},deps)).status,429);
 now+=101;assert.equal((await submitByEmail({...body,submissionId:randomUUID()},{...deps,verify:async()=>"invalid"})).status,403);assert.equal((await submitByEmail({...body,submissionId:randomUUID()},{...deps,verify:async()=>"unavailable"})).status,503);
 assert.equal((await submitByEmail({...body,registration:{}},deps)).status,400);
 assert.equal((await submitByEmail({...body,submissionId:"bad"},deps)).status,400);
 assert.equal((await submitByEmail(body,{...deps,takeRate:()=>false})).status,429);
 const id=randomUUID(),l2=new SubmissionLedger(); let release;
 const wait=new Promise(resolve=>release=resolve),first=submitByEmail({...body,submissionId:id},{...deps,ledger:l2,send:async()=>wait});
 await new Promise(resolve=>setImmediate(resolve));assert.equal((await submitByEmail({...body,submissionId:id},{...deps,ledger:l2})).status,409);release();assert.equal((await first).status,200);
});

test("production release flags and bounded rate limit",()=>{
  delete process.env.OPTICOM_CADASTRO_PRIVACY_APPROVED;
  delete process.env.OPTICOM_CADASTRO_EDGE_RATE_LIMIT_READY;
  assert.equal(server.releaseReady(),false);
  process.env.OPTICOM_CADASTRO_PRIVACY_APPROVED="1";
  assert.equal(server.releaseReady(),false);
  process.env.OPTICOM_CADASTRO_EDGE_RATE_LIMIT_READY="1";
  assert.equal(server.releaseReady(),false);
  process.env.CADASTRO_GLOBAL_RATE_HOST="opticom-cadastro-limit.synthetic-test.workers.dev";
  process.env.CADASTRO_GLOBAL_RATE_SECRET="A".repeat(43);
  assert.equal(server.releaseReady(),true);
  assert.equal(server.smtpReleaseReady(),false);
  process.env.CADASTRO_TITAN_PROVIDER_APPROVED="1";process.env.CADASTRO_FINANCE_MAILBOX_PROTECTED="1";process.env.CADASTRO_INTERNATIONAL_TRANSFER_APPROVED="1";
  assert.equal(server.smtpReleaseReady(),true);process.env.OPTICOM_CADASTRO_ENABLED="1";assert.equal(server.registrationEnabled(),false);
  assert.equal(server.rateAvailable("mock-unique",2,10000),true);
  assert.equal(server.rateAvailable("mock-unique",2,10000),true);
  assert.equal(server.rateAvailable("mock-unique",2,10000),false);
});

test("CPF and birth-date validation rejects repeated, invalid and future values",()=>{
 assert.equal(schema.formatCpf("12345678909"),"123.456.789-09");
 assert.equal(schema.isValidCpf("123.456.789-09"),true);
 for(const v of ["11111111111","00000000000","123.456.789-00","12345678909x"]) assert.equal(schema.isValidCpf(v),false);
 assert.equal(schema.formatBirthDate("15061980"),"15/06/1980");
 for(const v of ["15/06/1980","29/02/2000"])assert.equal(schema.isValidBirthDate(v),true);
 for(const v of ["29/02/2001","31/04/1980","15/06/2999","15/00/1980","bad"])assert.equal(schema.isValidBirthDate(v),false);
 const f=fixture(); f.administrator.role="not included"; f.administrator.email="not included";
 assert.deepEqual(Object.keys(parseRegistration(f).administrator),["name","cpf","birthDate","whatsapp"]);
});
