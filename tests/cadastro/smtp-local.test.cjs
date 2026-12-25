// Real SMTP protocol over a local disposable TLS server. Synthetic data only.
const test=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const fs=require("node:fs");
const net=require("node:net");
const tls=require("node:tls");
const {createTransport}=require("nodemailer");
const root=process.env.CADASTRO_TEST_COMPILED;
if(!root||!process.env.CADASTRO_TEST_SMTP_CERT_DIR)throw Error("Run with the generated local test CA.");
const consentModule=require(path.join(root,"consent.js"));
const validConsent={version:consentModule.transferConsentVersion,accepted:true,acceptedAt:new Date().toISOString()};
const mail=require(path.join(root,"mail.js"));
const schema=require(path.join(root,"schema.js"));
const {mockCompany}=require(path.join(root,"serpro.js"));
const certDir=process.env.CADASTRO_TEST_SMTP_CERT_DIR;
const key=fs.readFileSync(path.join(certDir,"server.key"));
const cert=fs.readFileSync(path.join(certDir,"server.crt"));
const ca=fs.readFileSync(path.join(certDir,"ca.crt"));
const tlsContext=tls.createSecureContext({key,cert,minVersion:"TLSv1.2"});
const config={user:"cadastro-site@opticom.com.br",appPassword:"SYNTHETIC-fixture-credential",port:465};
const protocol="CAD-"+"1".repeat(32);
function fixture(){return schema.parseRegistration({company:{...mockCompany("L9J5BYRT000101"),stateRegistration:"ISENTO",whatsapp:"43900000001"},administrator:{...schema.emptyAdministrator,name:"Pessoa Exemplo",cpf:"123.456.789-09",birthDate:"15/06/1980",whatsapp:"43900000000"},references:[{company:"Fornecedor fictício",phone:"43900000001"}],extra:{...schema.emptyExtra,businessType:"Ótica independente",interested:["Hayamax","Zeiss"],channel:"Loja física",acknowledged:true}});}
async function fakeSmtp({implicit=false,allowStarttls=true,rejectRecipient=false,dropAfterData=false}={}){
  const stats={authenticated:0,plainAuth:0,mail:[],recipients:[],messages:[],starttls:0};
  const sockets=new Set();
  function attach(socket,secure,greeting=true){
    sockets.add(socket);socket.on("error",()=>{});socket.on("close",()=>sockets.delete(socket));
    let buffer="",inData=false,message=[];
    const reply=text=>socket.write(text+"\r\n");
    function onData(chunk){
      buffer+=chunk.toString("utf8");
      while(buffer.includes("\n")){
        let at=buffer.indexOf("\n"),line=buffer.slice(0,at).replace(/\r$/,"");buffer=buffer.slice(at+1);
        if(inData){if(line==="."){inData=false;stats.messages.push(message.join("\n"));if(dropAfterData){socket.destroy();return;}reply("250 2.0.0 synthetic acceptance");message=[];}else message.push(line.startsWith("..")?line.slice(1):line);continue;}
        if(/^EHLO|^HELO/i.test(line)){
          socket.write("250-local.fake\r\n"+(secure?"":allowStarttls?"250-STARTTLS\r\n":"")+"250 AUTH PLAIN\r\n");
        }else if(/^STARTTLS/i.test(line)&&!secure&&allowStarttls){
          stats.starttls++;socket.removeListener("data",onData);
          socket.write("220 2.0.0 Begin TLS\r\n",()=>{
            const wrapped=new tls.TLSSocket(socket,{isServer:true,secureContext:tlsContext});
            attach(wrapped,true,false);
          });return;
        }else if(/^AUTH PLAIN /i.test(line)){
          if(!secure){stats.plainAuth++;reply("538 5.7.11 encryption required");continue;}
          const raw=Buffer.from(line.slice(11),"base64").toString("utf8").split("\x00");
          if(raw.at(-2)!==config.user||raw.at(-1)!==config.appPassword){reply("535 5.7.8 auth failed");continue;}
          stats.authenticated++;reply("235 2.7.0 synthetic authentication ok");
        }else if(/^MAIL FROM:/i.test(line)){stats.mail.push(line);reply("250 2.1.0 ok");}
        else if(/^RCPT TO:/i.test(line)){stats.recipients.push(line);reply(rejectRecipient?"550 5.1.1 rejected":"250 2.1.5 ok");}
        else if(/^DATA$/i.test(line)){inData=true;reply("354 end with dot");}
        else if(/^QUIT$/i.test(line)){reply("221 2.0.0 bye");socket.end();}
        else if(/^RSET|^NOOP/i.test(line))reply("250 ok");
        else reply("500 unsupported");
      }
    }
    socket.on("data",onData);if(greeting)reply("220 local.fake synthetic SMTP");
  }
  const server=implicit?tls.createServer({key,cert,minVersion:"TLSv1.2"},s=>attach(s,true)):net.createServer(s=>attach(s,false));
  server.on("tlsClientError",()=>{});
  await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve);});
  const port=server.address().port;
  return {port,stats,close:async()=>{for(const s of sockets)s.destroy();await new Promise(r=>server.close(r));}};
}
function localOptions(server,{implicit,trust=true,hostname="localhost"}){
 const base=mail.titanTransportOptions({...config,port:implicit?465:587});
 // TEST ONLY: production factory fixes host and restricts ports; tests inject
 // loopback host and local generated CA without weakening TLS verification.
 return {...base,host:"127.0.0.1",port:server.port,connectionTimeout:2000,greetingTimeout:2000,socketTimeout:2000,
   tls:{...base.tls,servername:hostname,...(trust?{ca}:{} )}};
}
test("Titan fixed endpoint, dedicated sender and TLS parameters, no unsafe override",()=>{
 assert.equal(mail.titanConfig({}),null);
 const env={CADASTRO_TITAN_DEDICATED_SENDER_APPROVED:"1",CADASTRO_TITAN_SMTP_USER:config.user,CADASTRO_TITAN_SMTP_APP_PASSWORD:config.appPassword};
 assert.equal(mail.titanConfig(env).port,465);
 assert.equal(mail.titanConfig({...env,CADASTRO_TITAN_SMTP_USER:"financeiro@opticom.com.br"}),null);
 assert.equal(mail.titanConfig({...env,CADASTRO_TITAN_SMTP_USER:"external@example.invalid"}),null);
 assert.equal(mail.titanConfig({...env,CADASTRO_TITAN_SMTP_PORT:"25"}),null);
 const base=mail.titanTransportOptions(config);
 assert.equal(base.host,"smtp.titan.email");assert.equal(base.secure,true);assert.equal(base.tls.rejectUnauthorized,true);assert.equal(base.tls.minVersion,"TLSv1.2");assert.equal(base.logger,false);assert.equal(base.debug,false);assert.equal(base.disableFileAccess,true);assert.equal(base.disableUrlAccess,true);
 const start=mail.titanTransportOptions({...config,port:587});assert.equal(start.secure,false);assert.equal(start.requireTLS,true);assert.equal(start.ignoreTLS,false);assert.equal(start.opportunisticTLS,false);
});
for(const implicit of [true,false])test("Real local "+(implicit?"implicit TLS":"mandatory STARTTLS")+" sends only synthetic body to fixed envelope",async()=>{
 const server=await fakeSmtp({implicit}),transport=createTransport(localOptions(server,{implicit}));
 try{
  await mail.sendRegistrationWithTransport(fixture(),config.user,protocol,transport);
  assert.equal(server.stats.authenticated,1);assert.equal(server.stats.plainAuth,0);
  assert.deepEqual(server.stats.mail,["MAIL FROM:<"+config.user+">"]);
  assert.deepEqual(server.stats.recipients,["RCPT TO:<financeiro@opticom.com.br>"]);
  assert.equal(server.stats.messages.length,1);assert.equal(server.stats.starttls,implicit?0:1);
  const message=server.stats.messages[0],headers=message.split("\n\n")[0];
  assert.ok(headers.includes("financeiro@opticom.com.br"));assert.ok(!/CPF|123\.456|Pessoa Exemplo|Bcc:|Reply-To:/i.test(headers));
  assert.ok(message.includes("CPF: 123.456.789-09")||message.includes("CPF: 123.456.789=2D09"));
 }finally{transport.close();await server.close();}
});
test("Untrusted CA and wrong hostname fail closed before authentication",async()=>{
 for(const [trust,hostname] of [[false,"localhost"],[true,"wrong.example.invalid"]]){
  const server=await fakeSmtp({implicit:true}),transport=createTransport(localOptions(server,{implicit:true,trust,hostname}));
  try{await assert.rejects(()=>mail.sendRegistrationWithTransport(fixture(),config.user,protocol,transport));assert.equal(server.stats.authenticated,0);assert.equal(server.stats.messages.length,0);}finally{transport.close();await server.close();}
 }
});
test("Mandatory STARTTLS rejects plaintext server and never sends credentials",async()=>{
 const server=await fakeSmtp({allowStarttls:false}),transport=createTransport(localOptions(server,{implicit:false}));
 try{await assert.rejects(()=>mail.sendRegistrationWithTransport(fixture(),config.user,protocol,transport));assert.equal(server.stats.plainAuth,0);assert.equal(server.stats.messages.length,0);}finally{transport.close();await server.close();}
});
test("Explicit SMTP rejection is failure, no unsafe fallback or second recipient",async()=>{
 const server=await fakeSmtp({implicit:true,rejectRecipient:true}),transport=createTransport(localOptions(server,{implicit:true}));
 try{await assert.rejects(()=>mail.sendRegistrationWithTransport(fixture(),config.user,protocol,transport));assert.equal(server.stats.authenticated,1);assert.equal(server.stats.messages.length,0);assert.deepEqual(server.stats.recipients,["RCPT TO:<financeiro@opticom.com.br>"]);}finally{transport.close();await server.close();}
});

test("SMTP disconnect after DATA is ambiguous; same ID never sends a second message",async()=>{
 const {submitByEmail,SubmissionLedger}=require(path.join(root,"submission.js"));const {randomUUID}=require("node:crypto");
 const server=await fakeSmtp({implicit:true,dropAfterData:true}),transport=createTransport(localOptions(server,{implicit:true}));
 try {
  const request={registration:fixture(),transferConsent:validConsent,submissionId:randomUUID(),turnstileToken:"synthetic"};
  const deps={ledger:new SubmissionLedger(),verify:async()=>"ok",takeRate:()=>true,takeDistributedRate:async()=>"allowed",send:(data,id)=>mail.sendRegistrationWithTransport(data,config.user,id,transport)};
  const first=await submitByEmail(request,deps);assert.equal(first.status,503);assert.equal(first.body.uncertain,true);assert.equal(server.stats.messages.length,1);
  const second=await submitByEmail(request,deps);assert.equal(second.status,409);assert.equal(second.body.uncertain,true);assert.equal(first.body.protocol,second.body.protocol);assert.equal(server.stats.messages.length,1);
 }finally{transport.close();await server.close();}
});
