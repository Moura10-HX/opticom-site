export default function mountPortal(root){
const app=root.querySelector("#app"),logoutButton=root.querySelector("#logout"),api="/cadastro/administracao/api";
const labels={received:"Recebido",review:"Em análise",approved:"Aprovado",rejected:"Não aprovado",abandoned:"Abandonado"};
const allowed={received:["review","rejected","abandoned"],review:["review","approved","rejected","abandoned"],approved:[],rejected:["review"],abandoned:["review"]};
const date=x=>x===null?"—":new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short",timeZone:"America/Sao_Paulo"}).format(x);
let session=null,items=[],detail=null,filter="all",message="",idle,enrollmentTimer,active=true;
const controller=new AbortController();
const el=(tag,text="",className="")=>{const e=document.createElement(tag);if(text)e.textContent=text;if(className)e.className=className;return e};
const button=(text,fn,cls="")=>{const b=el("button",text,cls);b.type="button";b.addEventListener("click",fn);return b};
const badge=status=>el("span",labels[status]||"—","badge "+status);
const field=(label,input)=>{const l=el("label","","field");l.append(el("span",label),input);return l};
function select(options,current=""){const s=el("select");for(const [v,t] of options){const o=el("option",t);o.value=v;s.append(o)}s.value=current;return s}
async function request(view="",data,csrfOverride){const r=await fetch(api+view,{method:data?"POST":"GET",credentials:"same-origin",signal:controller.signal,cache:"no-store",headers:data?{"Content-Type":"application/json",...(csrfOverride?{"X-CSRF-Token":csrfOverride}:session?{"X-CSRF-Token":session.csrf}:{})}:{},body:data?JSON.stringify(data):undefined});const value=await r.json();if(!r.ok){if(r.status===401&&session){clear();loginView("Sessão encerrada. Entre novamente.")}throw Error(value.error||"Indisponível")}return value}
function clear(){session=null;items=[];detail=null;filter="all";message="";window.clearTimeout(idle);window.clearTimeout(enrollmentTimer);logoutButton.hidden=true;}
async function logout(){const previous=session;clear();loginView("Sessão encerrada.");if(previous){try{await request("",{action:"logout"},previous.csrf);}catch{loginView("Dados ocultados. Não foi possível confirmar a revogação com o servidor; reconecte e encerre a sessão.");}}}
logoutButton.addEventListener("click",logout);
function resetIdle(){if(!session)return;clearTimeout(idle);idle=setTimeout(logout,15*60*1000)}
window.addEventListener("pointerdown",resetIdle);window.addEventListener("keydown",resetIdle);
const handlePageShow=e=>{if(e.persisted){if(session)logout();else{clear();loginView("Página restaurada. Entre novamente ou solicite novo convite.");}}};window.addEventListener("pageshow",handlePageShow);
function loginView(error=""){
 if(!active)return;
 clearTimeout(enrollmentTimer);app.replaceChildren();const shell=el("section","","login");const hero=el("section","","hero");hero.append(el("span","ACESSO DA EQUIPE OPTICOM","eyebrow"));const h=el("h1","Cadastro de clientes");h.append(el("br"),el("strong","Área financeira."));hero.append(h,el("p","Acompanhe e analise solicitações comerciais em um ambiente de acesso restrito."),el("div","◎   Sessão individual e verificação em duas etapas.","secure"));
 const form=el("form","","card");form.append(el("span","IDENTIFICAÇÃO","eyebrow"),el("h2","Entrar com segurança"),el("p","Use as credenciais individuais autorizadas e o código do aplicativo autenticador.","muted"));
 const user=el("input");user.type="email";user.autocomplete="username";user.required=true;user.name="login";
 const pass=el("input");pass.type="password";pass.autocomplete="current-password";pass.required=true;pass.name="password";
 const otp=el("input");otp.inputMode="numeric";otp.autocomplete="one-time-code";otp.pattern="[0-9]{6}";otp.maxLength=6;otp.required=true;otp.name="otp";
 form.append(field("E-mail corporativo",user),field("Senha",pass),field("Código de autenticação (6 dígitos)",otp));
 const msg=el("p",error,"error");msg.hidden=!error;msg.setAttribute("role","alert");form.append(msg);
 const submit=el("button","Acessar área financeira →","primary");submit.type="submit";form.append(submit,el("small","Não compartilhe sua senha ou código. Para recuperar acesso, procure o administrador autorizado.","muted"),button("Ativar acesso por convite",activationView));
 form.addEventListener("submit",async e=>{e.preventDefault();submit.disabled=true;msg.hidden=true;try{await request("",{action:"login",login:user.value,password:pass.value,code:otp.value});pass.value=otp.value="";await establish()}catch(err){msg.textContent=err.message;msg.hidden=false;pass.value=otp.value=""}finally{submit.disabled=false}});
 shell.append(hero,form);app.append(shell);
}

function activationView(){
 if(!active)return;
 app.replaceChildren();const shell=el("section","","login"),hero=el("section","","hero"),form=el("form","","card");
 hero.append(el("span","ATIVAÇÃO SEGURA","eyebrow"),el("h1","Primeiro acesso"),el("p","O convite é pessoal, temporário e de uso único. Não compartilhe o código."));
 form.append(el("span","CONVITE INDIVIDUAL","eyebrow"),el("h2","Ativar sua conta"),el("p","Informe seu e-mail e o convite entregue pelo administrador.","muted"));
 const user=el("input");user.type="email";user.required=true;user.autocomplete="username";
 const invite=el("input");invite.type="password";invite.required=true;invite.maxLength=43;invite.autocomplete="off";
 const msg=el("p","","error");msg.hidden=true;msg.setAttribute("role","alert");
 const submit=el("button","Validar convite","primary");submit.type="submit";
 form.append(field("E-mail corporativo",user),field("Código de convite",invite),msg,submit,button("Voltar ao login",()=>loginView()));
 form.addEventListener("submit",async e=>{e.preventDefault();submit.disabled=true;msg.hidden=true;try{const result=await request("",{action:"activation-start",login:user.value,token:invite.value});invite.value="";enrollmentView(result.secret,result.csrf);}catch(err){msg.textContent=err.message;msg.hidden=false;invite.value="";}finally{submit.disabled=false}});
 shell.append(hero,form);app.append(shell);
}
function enrollmentView(secret,csrf){
 if(!active)return;
 clearTimeout(enrollmentTimer);enrollmentTimer=setTimeout(()=>{secret="";csrf="";if(active)loginView("Ativação expirada. Solicite novo convite.");},10*60*1000);
 app.replaceChildren();const shell=el("section","","login"),hero=el("section","","hero"),form=el("form","","card");
 hero.append(el("span","VERIFICAÇÃO EM DUAS ETAPAS","eyebrow"),el("h1","Proteja sua conta."),el("p","Adicione a chave ao aplicativo autenticador. Não faça captura de tela nem compartilhe a chave."));
 form.append(el("h2","Configurar autenticação"),el("p","No autenticador, adicione uma conta manual por tempo (TOTP), 6 dígitos, intervalo de 30 segundos.","muted"),field("Chave de configuração",el("code",secret,"enroll-secret")),el("p","Crie uma senha com pelo menos 12 caracteres e confirme o código exibido no autenticador.","muted"));
 const password=el("input");password.type="password";password.minLength=12;password.maxLength=128;password.required=true;password.autocomplete="new-password";
 const again=el("input");again.type="password";again.minLength=12;again.maxLength=128;again.required=true;again.autocomplete="new-password";
 const otp=el("input");otp.required=true;otp.inputMode="numeric";otp.pattern="[0-9]{6}";otp.maxLength=6;otp.autocomplete="one-time-code";
 const msg=el("p","","error");msg.hidden=true;msg.setAttribute("role","alert");
 const submit=el("button","Concluir ativação","primary");submit.type="submit";
 form.append(field("Nova senha",password),field("Confirme a senha",again),field("Código do autenticador (6 dígitos)",otp),msg,submit,button("Cancelar",()=>{secret="";csrf="";loginView("Ativação interrompida. Solicite novo convite.")}));
 form.addEventListener("submit",async e=>{e.preventDefault();msg.hidden=true;if(password.value!==again.value){msg.textContent="As senhas não conferem.";msg.hidden=false;return;}submit.disabled=true;try{await request("",{action:"activation-finish",password:password.value,code:otp.value},csrf);password.value=again.value=otp.value="";secret="";csrf="";loginView("Conta ativada. Aguarde o próximo código do autenticador para entrar.");}catch(err){msg.textContent=err.message;msg.hidden=false;otp.value="";}finally{submit.disabled=false}});
 shell.append(hero,form);app.append(shell);
}
async function establish(){session=await request("?view=session");logoutButton.hidden=false;resetIdle();await refresh()}
async function refresh(){const r=await request("?view=list");if(!session||!active)return;items=r.items;dashboard()}
async function open(id){message="";try{const value=await request("?view=detail&protocol="+encodeURIComponent(id));if(!session||!active)return;detail=value;dashboard();if(window.matchMedia("(max-width:720px)").matches)root.querySelector("#detail").scrollIntoView({block:"start"})}catch(err){message=err.message;dashboard()}}
async function mutate(data){try{const r=await request("",{...data,protocol:detail.meta.protocol,version:detail.meta.version});if(!session||!active||!detail)return;detail.meta=r.meta;message="Alteração registrada.";await refresh()}catch(err){message=err.message;dashboard()}}
function info(label,value){const div=el("div","","info");div.append(el("dt",label),el("dd",typeof value==="boolean"?(value?"Sim":"Não"):String(value||"—")));return div}
function group(panel,title,pairs){panel.append(el("h3",title));const grid=el("dl","","grid");for(const [label,value] of pairs)grid.append(info(label,value));panel.append(grid)}
function renderDetail(panel){
 if(!detail){const empty=el("div","","detailEmpty");empty.append(el("b","◎"),el("h2","Selecione um protocolo"),el("p","Os dados pessoais serão exibidos somente após uma consulta autorizada.","muted"));panel.append(empty);return}
 const d=detail.registration,m=detail.meta,head=el("div","","row"),text=el("div","","detailHeader");text.append(badge(m.status),el("h2",d.company.legalName),el("p",m.protocol,"muted"));head.append(text,button("Fechar dados",()=>{detail=null;dashboard()}));panel.append(head);
 group(panel,"Empresa",[["CNPJ",d.company.cnpj],["Nome fantasia",d.company.tradeName],["Inscrição estadual",d.company.stateRegistration],["Situação cadastral",d.company.status],["E-mail",d.company.email],["Telefone",d.company.phone],["Endereço",[d.company.street,d.company.number,d.company.district,d.company.city,d.company.uf,d.company.cep].join(", ")]]);
 group(panel,"Sócio administrador",[["Nome completo",d.administrator.name],["CPF",d.administrator.cpf],["Data de nascimento",d.administrator.birthDate],["WhatsApp",d.administrator.whatsapp]]);
 group(panel,"Referências comerciais",d.references.flatMap(r=>[["Empresa",r.company],["Telefone",r.phone]]));
 group(panel,"Perfil comercial",[["Tipo de empresa",d.extra.businessType],["Foco",d.extra.focus],["Interesses",d.extra.interested.join(", ")],["Canal",d.extra.channel],["Marketing opcional",d.extra.marketing],["Observações",d.extra.notes]]);
 group(panel,"Controle da análise",[["Última análise",date(m.lastReviewAt)],["Transferência confirmada",date(m.transferAt)],["Exceção de retenção",m.holdReason||"Não"],["Revisão da exceção",date(m.holdReviewAt)]]);
 if(allowed[m.status]?.length){const row=el("div","","actions"),choice=select([["","Selecione"],...allowed[m.status].map(s=>[s,labels[s]])]);const action=button("Salvar situação",()=>mutate({action:"status",status:choice.value}),"primary");action.disabled=true;choice.addEventListener("change",()=>action.disabled=!choice.value);row.append(field("Atualizar situação",choice),action);panel.append(row)}
 if(m.status==="approved"&&m.transferAt===null){const transfer=el("div","","transfer"),c=el("input");c.type="checkbox";const lab=el("label");lab.append(c,el("span","Confirmei que os dados necessários foram transferidos ao sistema interno."));const b=button("Confirmar transferência",()=>mutate({action:"transfer",confirm:true}),"primary");b.disabled=true;c.addEventListener("change",()=>b.disabled=!c.checked);transfer.append(lab,b);panel.append(transfer)}
 if(session.role==="admin"){panel.append(el("h3","Exceções de retenção"));if(m.holdReason){panel.append(button("Liberar exceção",()=>{if(confirm("Confirmar a liberação da exceção?"))mutate({action:"release_hold",confirm:true})}))}else{const row=el("div","","actions"),reason=select([["","Selecione"],["legal_obligation","Obrigação legal"],["rights_claim","Exercício de direitos"]]),when=el("input");when.type="date";row.append(field("Motivo legal",reason),field("Revisar em",when));const b=button("Registrar exceção",()=>{if(reason.value&&when.value)mutate({action:"hold",reason:reason.value,reviewAt:Date.parse(when.value+"T12:00:00-03:00")})});row.append(b);panel.append(row)}}panel.append(el("p","Uso interno e confidencial. Não encaminhe dados pessoais por e-mail. Nenhuma exportação disponível.","privacy"));
}
function dashboard(){
 if(!active||!session)return;app.replaceChildren();const ws=el("section","","workspace"),title=el("div","","title"),tx=el("div");tx.append(el("span","GESTÃO DE CADASTROS","eyebrow"),el("h1","Solicitações recebidas"),el("p","Analise os cadastros, registre decisões e confirme a transferência ao sistema interno.","muted"));title.append(tx,el("span",session.role==="admin"?"Administrador":"Financeiro","role"));ws.append(title);
 const metrics=el("div","","metrics");for(const [k,v] of Object.entries(labels)){const b=button("",()=>{filter=filter===k?"all":k;dashboard()},"metric");b.append(el("span",v),el("strong",String(items.filter(i=>i.status===k).length)),el("small","nesta página"));metrics.append(b)}ws.append(metrics);
 if(message){const n=el("p",message,"notice");n.setAttribute("role","status");ws.append(n)}
 const content=el("div","","content"),list=el("section","","panel"),head=el("div","","row"),h=el("div");h.append(el("h2","Fila de análise"),el("p","Dados pessoais apenas ao abrir um cadastro.","muted"));head.append(h,button("Atualizar",refresh));list.append(head);
 const choice=select([["all","Todos"],...Object.entries(labels)],filter);choice.addEventListener("change",()=>{filter=choice.value;dashboard()});list.append(field("Mostrar",choice));
 for(const row of items.filter(i=>filter==="all"||i.status===filter)){const b=button("",()=>open(row.protocol),"entry");b.setAttribute("aria-label","Abrir "+row.protocol);b.append(badge(row.status),el("strong",row.protocol),el("small","Recebido em "+date(row.createdAt)));list.append(b)}
 const panel=el("section","","panel");panel.id="detail";renderDetail(panel);content.append(list,panel);ws.append(content);
 if(session.role==="admin"){const ret=el("section","","panel retention");ret.append(el("h2","Retenção e revisão"),el("p","Não aprovados ou abandonados: 90 dias após a última análise. Aprovados: após confirmação de transferência, respeitando exceções legais.","muted"),button("Ver candidatos à exclusão",async()=>{const r=await request("?view=retention");ret.append(el("p",r.items.length+" protocolo(s) elegível(is). Exclusão real não habilitada nesta prévia.","notice"))}));ws.append(ret)}
 app.append(ws);
}
establish().catch(()=>{if(active){clear();loginView()}});
return ()=>{active=false;controller.abort();clearTimeout(idle);clearTimeout(enrollmentTimer);window.removeEventListener("pointerdown",resetIdle);window.removeEventListener("keydown",resetIdle);window.removeEventListener("pageshow",handlePageShow);logoutButton.removeEventListener("click",logout);clear();app.replaceChildren();};

}
