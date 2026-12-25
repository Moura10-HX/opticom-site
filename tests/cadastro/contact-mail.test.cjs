const {test}=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const {parseContact,sendContactEmail}=require(path.join(process.env.CONTACT_MAIL_TEST_COMPILED,"contact-mail.js"));
const fixture={name:"Pessoa Exemplo",company:"Ótica Fictícia",whatsapp:"43900000000",email:"exemplo@example.invalid",city:"Londrina",state:"PR",subject:"parceiro",message:"Olá <script>teste</script>\nTexto"};
const env={RESEND_API_KEY:"re_synthetic_no_real_delivery",CONTACT_EMAIL:"financeiro@example.invalid"};
test("contact preserves sender, recipient, reply-to and subject; escapes HTML without external delivery",async()=>{
 const contact=parseContact(fixture);assert.ok(contact);let requests=0;
 const id="12345678-1234-1234-1234-123456789abc";
 const send=async(url,opts)=>{requests++;assert.equal(url,"https://api.resend.com/emails");assert.equal(opts.method,"POST");assert.equal(opts.redirect,"error");assert.equal(opts.headers.Authorization,"Bearer "+env.RESEND_API_KEY);
 const body=JSON.parse(opts.body);assert.equal(body.from,"Opticom Site <onboarding@resend.dev>");assert.deepEqual(body.to,[env.CONTACT_EMAIL]);assert.equal(body.reply_to,fixture.email);assert.equal(body.subject,"[Site Opticom] Quero ser parceiro da Opticom");assert.match(body.html,/&lt;script&gt;teste&lt;\/script&gt;<br \/>Texto/);assert.ok(!body.html.includes("<script>"));return Response.json({id});};
 assert.equal(await sendContactEmail(contact,env,send),id);assert.equal(requests,1);
});
test("contact errors do not leak provider details or send on missing key",async()=>{
 const input=parseContact(fixture);let called=0;
 const failed=async()=>{called++;return new Response("provider error",{status:403})};
 assert.equal(await sendContactEmail(input,{},failed),null);assert.equal(called,0);
 assert.equal(await sendContactEmail(input,env,failed),null);assert.equal(called,1);
 assert.equal(await sendContactEmail(input,env,async()=>Response.json({id:"bogus"})),null);
 assert.equal(parseContact({...fixture,email:"malformed\r\nvalue@example.invalid"}),null);
 assert.equal(parseContact({...fixture,name:{bad:true}}),null);
 assert.equal(parseContact({...fixture,message:""}),null);
});
