// Formatter only. No network and no transport. All values fictional.
const path=require("node:path");
const root=process.env.CADASTRO_TEST_COMPILED;if(!root)throw Error("Compiled test path required.");
const {buildRegistrationMail}=require(path.join(root,"mail.js"));
const {parseRegistration,emptyExtra}=require(path.join(root,"schema.js"));
const data=parseRegistration({company:{cnpj:"L9.J5B.YRT/0001-01",legalName:"ÓTICA DEMONSTRAÇÃO LTDA (FICTÍCIA)",tradeName:"Ótica Exemplo",status:"Ativa (simulada)",stateRegistration:"Isento (exemplo)",email:"contato@example.invalid",phone:"43900000000",whatsapp:"43900000001",cep:"86000000",street:"Rua Exemplo",number:"100",district:"Centro",city:"Londrina",uf:"PR",complement:"Sala fictícia"},administrator:{name:"Pessoa de Exemplo",cpf:"123.456.789-09",birthDate:"15/06/1980",whatsapp:"43900000002"},references:[{company:"Fornecedor fictício",phone:"43900000003"}],extra:{...emptyExtra,businessType:"Ótica independente",focus:"Ambos",interested:["Hayamax","Zeiss"],channel:"Loja física",origin:"Indicação",notes:"Somente exemplo de cadastro, não enviar.",marketing:false,acknowledged:true}});
if(!data)throw Error("Synthetic fixture invalid");
const m=buildRegistrationMail(data,"cadastro-site@opticom.com.br","CAD-"+"A".repeat(32));
console.log(JSON.stringify({from:m.from,to:m.to,subject:m.subject,text:m.text,messageId:m.messageId},null,2));
