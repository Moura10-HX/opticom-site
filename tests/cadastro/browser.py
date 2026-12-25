from playwright.sync_api import sync_playwright
import re, os, json, urllib.request, urllib.error
from pathlib import Path

root=Path(os.environ['CADASTRO_REVIEW_DIR'])
url="http://127.0.0.1:3094"
closed="http://127.0.0.1:3095"

def post(base,path,payload,origin=None):
    headers={"Content-Type":"application/json"}
    if origin:headers["Origin"]=origin
    request=urllib.request.Request(base+path,data=json.dumps(payload).encode(),headers=headers,method="POST")
    try:
        with urllib.request.urlopen(request) as r:return r.status,json.load(r),r.headers
    except urllib.error.HTTPError as e:
        raw=e.read()
        try:data=json.loads(raw)
        except json.JSONDecodeError:data={}
        return e.code,data,e.headers

def field(page,name):return page.get_by_label(name,exact=False)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM","/tmp/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage","--single-process"])
    desktop=browser.new_page(locale="pt-BR",viewport={"width":1440,"height":1000})
    external=[]
    errors=[]
    desktop.on("pageerror",lambda e: errors.append(str(e)))
    def route(r):
        if r.request.url.startswith(url): r.continue_()
        else: external.append(r.request.url);r.abort()
    desktop.route("**/*",route)
    assert desktop.goto(url+"/cadastro").status==200
    desktop.get_by_role("heading",name="Dados da empresa").wait_for()
    desktop.screenshot(path=str(root/"01-cadastro-desktop.png"),full_page=False)
    desktop.get_by_role("button",name="Continuar").click()
    desktop.get_by_role("alert").get_by_text("Informe um CNPJ válido.").wait_for()
    desktop.get_by_role("button",name="L9.J5B.YRT/0001-01").click()
    desktop.get_by_text("Dados fictícios preenchidos.",exact=False).wait_for()
    assert field(desktop,"Razão social").input_value()=="ÓTICA DEMONSTRAÇÃO LTDA (FICTÍCIA)"
    assert desktop.get_by_label("UF").input_value()=="PR"
    assert all(desktop.get_by_label(label,exact=False).count()==0 for label in ["Data de abertura","Natureza jurídica","Atividade principal (CNAE)"])
    assert desktop.get_by_role("checkbox").count()==0
    assert desktop.get_by_text("Dados públicos do CNPJ preenchidos via BrasilAPI",exact=False).count()==0
    desktop.get_by_role("button",name="Continuar").click()
    desktop.get_by_role("alert").get_by_text("Informe a inscrição estadual",exact=False).wait_for()
    field(desktop,"Inscrição estadual").fill("ISENTO")
    desktop.get_by_role("button",name="Continuar").click()
    desktop.get_by_role("alert").get_by_text("Informe um WhatsApp comercial",exact=False).wait_for()
    field(desktop,"WhatsApp com DDD").fill("43900000001")
    desktop.screenshot(path=str(root/"02-dados-empresa.png"),full_page=True)
    desktop.get_by_role("button",name="Continuar").click()
    desktop.get_by_role("heading",name="Sócio administrador",exact=True).wait_for()
    desktop.screenshot(path=str(root/"03-socio-administrador.png"),full_page=True)
    desktop.get_by_role("button",name="Continuar").click()
    desktop.get_by_role("alert").get_by_text("Informe o nome completo",exact=False).wait_for()
    field(desktop,"Nome completo").fill("Pessoa Exemplo")
    field(desktop,"CPF").fill("12345678900")
    field(desktop,"Data de nascimento").fill("15061980")
    field(desktop,"WhatsApp com DDD").fill("43900000000")
    desktop.get_by_role("button",name="Continuar").click()
    desktop.get_by_role("alert").get_by_text("Informe um CPF válido",exact=False).wait_for()
    field(desktop,"CPF").fill("12345678909")
    assert field(desktop,"CPF").input_value()=="123.456.789-09"
    assert field(desktop,"Data de nascimento").input_value()=="15/06/1980"
    desktop.get_by_role("button",name="Continuar").click()
    desktop.get_by_role("heading",name="Referências",exact=True).wait_for()
    desktop.get_by_role("button",name="Voltar",exact=False).last.click()
    desktop.get_by_role("heading",name="Sócio administrador",exact=True).wait_for()
    assert field(desktop,"CPF").input_value()=="123.456.789-09"
    desktop.get_by_role("button",name="Continuar").click()
    desktop.get_by_role("heading",name="Referências",exact=True).wait_for()
    desktop.get_by_role("button",name="Adicionar referência comercial").click()
    field(desktop,"Empresa / fornecedor").fill("Fornecedor fictício")
    field(desktop,"Telefone comercial").fill("43900000001")
    desktop.screenshot(path=str(root/"04-referencias.png"),full_page=True)
    desktop.get_by_role("button",name="Continuar").click()
    desktop.get_by_role("heading",name="Perfil comercial",exact=True).wait_for()
    field(desktop,"Tipo de empresa").select_option("Ótica independente")
    assert field(desktop,"Principal foco de vendas").count()==0
    field(desktop,"Canal de atuação").select_option("Loja física")
    for brand in ["Hayamax","Varilux","Zeiss","Hoya","Outros"]:
        assert desktop.get_by_role("checkbox",name=brand,exact=True).count()==1
    desktop.get_by_role("checkbox",name="Hayamax",exact=True).check()
    desktop.get_by_role("checkbox",name="Zeiss",exact=True).check()
    assert desktop.get_by_text("Interesse no portfólio: Hayamax, Zeiss",exact=True).count()==1
    desktop.get_by_role("button",name="Concluir simulação").click()
    desktop.get_by_role("alert").get_by_text("Confirme o aceite",exact=False).wait_for()
    desktop.get_by_text("Revisei os dados e compreendi",exact=False).click()
    assert desktop.get_by_text("123.456.789-09",exact=False).count()==0
    desktop.screenshot(path=str(root/"05-perfil-comercial.png"),full_page=True)
    desktop.locator("summary").click()
    desktop.get_by_text("O Resend realiza o envio do cadastro",exact=False).wait_for()
    aviso=desktop.locator("#aviso-privacidade").last
    assert "Resend" in aviso.inner_text()
    assert "Estados Unidos" in aviso.inner_text()
    assert "30 dias" in aviso.inner_text()
    assert "financeiro@opticom.com.br" in aviso.inner_text()
    assert desktop.evaluate("localStorage.length===0 && sessionStorage.length===0")
    desktop.screenshot(path=str(root/"05b-aviso-privacidade.png"),full_page=True)
    desktop.locator("summary").click()
    desktop.get_by_role("button",name="Voltar",exact=False).last.click()
    desktop.get_by_role("heading",name="Referências",exact=True).wait_for()
    assert field(desktop,"Empresa / fornecedor").input_value()=="Fornecedor fictício"
    desktop.get_by_role("button",name="Continuar").click()
    assert desktop.get_by_role("checkbox",name="Hayamax",exact=True).is_checked()
    assert desktop.get_by_role("checkbox",name="Zeiss",exact=True).is_checked()
    desktop.get_by_text("Revisei os dados e compreendi",exact=False).click()
    desktop.get_by_role("button",name="Concluir simulação").click()
    desktop.get_by_role("heading",name="Simulação concluída!").wait_for()
    desktop.screenshot(path=str(root/"06-confirmacao-demo.png"),full_page=False)
    desktop.get_by_role("button",name="Recomeçar demonstração").click()
    assert field(desktop,"CNPJ").input_value()==""
    assert not external,external
    assert not errors,errors

    mobile=browser.new_page(locale="pt-BR",viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    mobile_external=[];mobile_errors=[]
    mobile.on("pageerror",lambda e:mobile_errors.append(str(e)))
    mobile.route("**/*",lambda r:r.continue_() if r.request.url.startswith(url) else (mobile_external.append(r.request.url),r.abort()))
    mobile.goto(url+"/cadastro")
    mobile.get_by_role("heading",name="Dados da empresa").wait_for()
    assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    mobile.screenshot(path=str(root/"07-cadastro-mobile.png"),full_page=False)
    mobile.get_by_role("button",name="34.238.864/0001-68").click()
    mobile.get_by_text("Dados fictícios preenchidos.",exact=False).wait_for()
    assert field(mobile,"Razão social").input_value()=="ÓTICA DEMONSTRAÇÃO LTDA (FICTÍCIA)"
    assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    field(mobile,"Inscrição estadual").fill("123456789")
    field(mobile,"WhatsApp com DDD").fill("43900000001")
    mobile.screenshot(path=str(root/"08-mobile-preenchido.png"),full_page=True)
    mobile.get_by_role("button",name="Continuar").click()
    field(mobile,"Nome completo").fill("Pessoa Exemplo")
    field(mobile,"CPF").fill("12345678909")
    field(mobile,"Data de nascimento").fill("15061980")
    field(mobile,"WhatsApp com DDD").fill("43900000000")
    mobile.get_by_role("button",name="Continuar").click()
    mobile.get_by_role("heading",name="Referências",exact=True).wait_for()
    mobile.get_by_role("button",name="Continuar").click()
    mobile.get_by_role("heading",name="Perfil comercial",exact=True).wait_for()
    field(mobile,"Tipo de empresa").select_option("Ótica independente")
    assert field(mobile,"Principal foco de vendas").count()==0
    field(mobile,"Canal de atuação").select_option("Loja física")
    mobile.get_by_role("checkbox",name="Hayamax",exact=True).check()
    mobile.get_by_text("Revisei os dados e compreendi",exact=False).click()
    mobile.get_by_role("button",name="Concluir simulação").click()
    mobile.get_by_role("heading",name="Simulação concluída!").wait_for()
    mobile.evaluate("window.scrollTo(0,0)")
    mobile.screenshot(path=str(root/"09-mobile-confirmacao.png"),full_page=False)
    assert mobile.evaluate("localStorage.length===0 && sessionStorage.length===0")
    assert not mobile_external,mobile_external
    assert not mobile_errors,mobile_errors
    # A future public CTA must use a native <a href="/cadastro">, not Next Link
    # or router.push. Inject a TEST-ONLY anchor (no public link added to source).
    # Fulfill the home Meta script locally, proving it cannot survive navigation.
    navigation=browser.new_page(locale="pt-BR",viewport={"width":1440,"height":900})
    external_after_cadastro=[]
    def navigation_route(r):
        target=r.request.url
        if target.startswith(url): r.continue_()
        elif target.startswith("https://connect.facebook.net/"):
            if "/cadastro" in navigation.url: external_after_cadastro.append(target)
            r.fulfill(status=200,content_type="application/javascript",body="window.__marketingSentinel = true;")
        else:
            if "/cadastro" in navigation.url: external_after_cadastro.append(target)
            r.abort()
    navigation.route("**/*",navigation_route)
    assert navigation.goto(url+"/").status==200
    navigation.wait_for_function("window.__marketingSentinel === true && typeof window.fbq === 'function'")
    assert navigation.locator('a[href="/cadastro"]').count()==0
    navigation.evaluate("""() => {
        const a=document.createElement('a');a.href='/cadastro';a.textContent='Teste local navegação';
        a.id='test-only-cadastro';a.style.cssText='position:fixed;top:0;left:0;z-index:99999;background:white;color:black;padding:12px';
        document.body.appendChild(a);
    }""")
    with navigation.expect_navigation(wait_until="domcontentloaded"):
        navigation.locator("#test-only-cadastro").click()
    navigation.get_by_role("heading",name="Dados da empresa").wait_for()
    assert navigation.evaluate("typeof window.__marketingSentinel === 'undefined' && typeof window.fbq === 'undefined'")
    assert not external_after_cadastro, external_after_cadastro
    assert navigation.evaluate("localStorage.length===0 && sessionStorage.length===0")
    navigation.close()
    browser.close()

for id,status in [("L9J5BYRT000101",200),("34238864000168",200),("12ABC34501DE35",404),("00000000000000",400)]:
    actual,data,headers=post(url,"/api/cadastro/consultar",{"cnpj":id},url)
    assert actual==status,(id,actual,data)
    assert "no-store" in headers["Cache-Control"]
    if actual==200:
        assert data["source"]=="demo"
        assert all(k not in data["company"] for k in ["openingDate","legalNature","cnae"])
assert post(url,"/api/cadastro/consultar",{"cnpj":"L9J5BYRT000101"},"https://external.example")[0]==403
assert post(url,"/api/cadastro/enviar",{},url)[0]==400
assert post(closed,"/api/cadastro/consultar",{"cnpj":"L9J5BYRT000101"},closed)[0]==404
assert post(closed,"/api/cadastro/enviar",{},closed)[0]==404
try:
    urllib.request.urlopen(closed+"/cadastro")
    raise AssertionError("Closed route accessible")
except urllib.error.HTTPError as e: assert e.code==404,e.code
assert post(closed,"/cadastro/administracao/api",{},closed)[0]==404
assert post(closed,"/api/cadastro/teste-resend",{},closed)[0]==404
for path in ["/cadastro/administracao","/cadastro/administracao/api"]:
    try:
        urllib.request.urlopen(closed+path);raise AssertionError("Removed pilot route accessible")
    except urllib.error.HTTPError as e: assert e.code==404,e.code
# Public preview is not available when Host reports the public site, even if flag present.
try:
    urllib.request.urlopen(urllib.request.Request(url+"/cadastro",headers={"Host":"www.opticom.com.br"}));raise AssertionError("Preview public host accessible")
except urllib.error.HTTPError as e:assert e.code==404,e.code
# Public site regressions, no browser external requests needed.
for path in ["/","/produtos","/produtos/hayamax-dualface","/visiontechday","/contato"]:
    with urllib.request.urlopen(closed+path) as resp:assert resp.status==200,(path,resp.status)
print("PASS: 4 etapas desktop e mobile, removed admin and public gates, public routes 200,  ambos CNPJ fictícios, erro/edição/retorno, simulação, responsividade desktop e mobile, nenhuma requisição externa no cadastro, navegação documental da home descartou Meta Pixel, API bloqueada fora da prévia.")
