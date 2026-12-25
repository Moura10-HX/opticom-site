const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const root = process.env.CADASTRO_TEST_COMPILED;
if (!root) throw new Error("Set CADASTRO_TEST_COMPILED to the temporary TypeScript compilation path.");
const schema = require(path.join(root,"schema.js"));
const serpro = require(path.join(root,"serpro.js"));
const server = require(path.join(root,"server.js"));
const {isValidCnpj,normalizeCnpj,formatCnpj,parseRegistration,emptyAdministrator,emptyExtra,validateStep} = schema;
function fixture() {
  return {company:serpro.mockCompany("L9J5BYRT000101"),administrator:{...emptyAdministrator,name:"Pessoa Exemplo",cpf:"123.456.789-09",birthDate:"15/06/1980",whatsapp:"43900000000"},references:[],extra:{...emptyExtra,businessType:"Ótica independente",focus:"Ambos",channel:"Loja física",acknowledged:true}};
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
    f=>f.company.cnpj="bad", f=>f.company.email="bad", f=>f.company.phone="123",
    f=>f.company.uf="XX", f=>f.company.cep="123", f=>f.administrator=null,
    f=>f.administrator.whatsapp="bad",f=>f.administrator.name=" ",f=>f.administrator.cpf="123.456.789-00",f=>f.administrator.birthDate="31/02/1980",
    f=>f.references.push({company:"",phone:"123"}),f=>f.extra.acknowledged=false,
    f=>f.extra.interested=["Inválido"], f=>f.extra.interested=["Hoya","Hoya"], f=>f.extra.interested="Hayamax", f=>f.extra.notes="x".repeat(1501),f=>f.extra.marketing="yes",f=>f.extra.channel=""
  ]) { const f=fixture(); edit(f); assert.equal(parseRegistration(f),null); }
  assert.equal(validateStep(valid,2),null);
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

test("email goes ONLY to fixed finance destination; typed-only payload, idempotency, mocked provider errors",async()=>{
  const mail=require(path.join(root,"mail.js"));
  const f=fixture();
  f.company.legalName="<script>FICTÍCIA</script>";
  f.company.to=["external@example.invalid"];
  f.extra.marketing=false; f.extra.interested=["Hayamax","Varilux","Zeiss","Hoya","Outros"]; f.company.openingDate="2020-01-01";f.company.legalNature="Test";f.company.cnae="1234";
  const {message,idempotencyKey}=mail.buildRegistrationMail(f,"cadastro@mailer.opticom.com.br");
  assert.deepEqual(message.to,["financeiro@opticom.com.br"]);
  assert.equal(message.subject,"[Opticom] Novo cadastro comercial");
  assert.ok(message.text.includes("<script>FICTÍCIA</script>"));assert.equal(message.html,undefined);assert.ok(!message.text.includes("external@example.invalid"));
  assert.ok(message.text.includes("SÓCIO ADMINISTRADOR"));assert.ok(message.text.includes("CPF: 123.456.789-09"));assert.ok(message.text.includes("Data de nascimento: 15/06/1980"));assert.ok(message.text.includes("WhatsApp: 43900000000"));assert.ok(!message.subject.includes("123.456"));assert.ok(message.text.includes("Marketing (opcional): Não")); assert.ok(message.text.includes("Interesse no portfólio: Hayamax, Varilux, Zeiss, Hoya, Outros")); assert.ok(!/Abertura:|Natureza jurídica:|CNAE:/.test(message.text)); assert.equal(parseRegistration(f).company.openingDate,undefined);
  assert.equal(mail.buildRegistrationMail(f,"cadastro@mailer.opticom.com.br").idempotencyKey,idempotencyKey);
  assert.throws(()=>mail.buildRegistrationMail(f,"onboarding@resend.dev"));
  assert.throws(()=>mail.buildRegistrationMail(f,"cadastro@other.example"));
  assert.equal(mail.isVerifiedSenderConfigured("cadastro@opticom.com.br"),true);
  let count=0;
  await mail.deliverRegistration(f,"cadastro@opticom.com.br",async(msg,opts)=>{count++;assert.deepEqual(msg.to,["financeiro@opticom.com.br"]);assert.equal(opts.idempotencyKey,idempotencyKey);return {data:{id:"fake-id"}};});
  assert.equal(count,1);
  await assert.rejects(()=>mail.deliverRegistration(f,"cadastro@opticom.com.br",async()=>({error:"mock failure"})));
});

test("production release flags and bounded rate limit",()=>{
  delete process.env.OPTICOM_CADASTRO_PRIVACY_APPROVED;
  delete process.env.OPTICOM_CADASTRO_EDGE_RATE_LIMIT_READY;
  assert.equal(server.releaseReady(),false);
  process.env.OPTICOM_CADASTRO_PRIVACY_APPROVED="1";
  assert.equal(server.releaseReady(),false);
  process.env.OPTICOM_CADASTRO_EDGE_RATE_LIMIT_READY="1";
  assert.equal(server.releaseReady(),true);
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
