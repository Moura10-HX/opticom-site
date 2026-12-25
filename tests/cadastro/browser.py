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
    except urllib.error.HTTPError as e:return e.code,json.load(e),e.headers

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
    field(desktop,"Principal foco de vendas").select_option("Ambos")
    field(desktop,"Canal de atuação").select_option("Loja física")
    for brand in ["Hayamax","Varilux","Zeiss","Hoya","Outros"]:
        assert desktop.get_by_role("checkbox",name=brand,exact=True).count()==1
    desktop.get_by_role("checkbox",name="Hayamax",exact=True).check()
    desktop.get_by_role("checkbox",name="Zeiss",exact=True).check()
    assert desktop.get_by_text("Interesse no portfólio: Hayamax, Zeiss",exact=True).count()==1
    desktop.get_by_text("Revisei os dados e compreendi",exact=False).click()
    assert desktop.get_by_text("123.456.789-09",exact=False).count()==0
    desktop.screenshot(path=str(root/"05-perfil-comercial.png"),full_page=True)
    desktop.get_by_role("button",name="Voltar",exact=False).last.click()
    desktop.get_by_role("heading",name="Referências",exact=True).wait_for()
    assert field(desktop,"Empresa / fornecedor").input_value()=="Fornecedor fictício"
    desktop.get_by_role("button",name="Continuar").click()
    assert desktop.get_by_role("checkbox",name="Hayamax",exact=True).is_checked()
    assert desktop.get_by_role("checkbox",name="Zeiss",exact=True).is_checked()
    desktop.get_by_role("button",name="Concluir simulação").click()
    desktop.get_by_role("heading",name="Simulação concluída!").wait_for()
    desktop.screenshot(path=str(root/"06-confirmacao-demo.png"),full_page=False)
    desktop.get_by_role("button",name="Recomeçar demonstração").click()
    assert field(desktop,"CNPJ").input_value()==""
    assert not external,external
    assert not errors,errors

    mobile=browser.new_page(locale="pt-BR",viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    mobile.route("**/*",lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
    mobile.goto(url+"/cadastro")
    mobile.get_by_role("heading",name="Dados da empresa").wait_for()
    assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    mobile.screenshot(path=str(root/"07-cadastro-mobile.png"),full_page=False)
    mobile.get_by_role("button",name="34.238.864/0001-68").click()
    mobile.get_by_text("Dados fictícios preenchidos.",exact=False).wait_for()
    assert field(mobile,"Razão social").input_value()=="ÓTICA DEMONSTRAÇÃO LTDA (FICTÍCIA)"
    assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    mobile.screenshot(path=str(root/"08-mobile-preenchido.png"),full_page=True)
    browser.close()

for id,status in [("L9J5BYRT000101",200),("34238864000168",200),("12ABC34501DE35",404),("00000000000000",400)]:
    actual,data,headers=post(url,"/api/cadastro/consultar",{"cnpj":id},url)
    assert actual==status,(id,actual,data)
    assert headers["Cache-Control"]=="no-store"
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
print("PASS: 4 etapas, ambos CNPJ fictícios, erro/edição/retorno, simulação, responsividade desktop e mobile, nenhuma requisição externa, API bloqueada fora da prévia.")
