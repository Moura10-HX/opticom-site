"""Local-only production-form UI test. Browser intercepts all API calls and the widget.
No real challenge, network lookup, or email is attempted."""
import json, os
from playwright.sync_api import sync_playwright
URL="http://127.0.0.1:3096"
COMPANY={"cnpj":"L9J5BYRT000101","legalName":"ÓTICA FICTÍCIA","tradeName":"Exemplo","status":"Ativa","stateRegistration":"","email":"contato@example.invalid","phone":"43900000000","whatsapp":"","cep":"86000000","street":"Rua Exemplo","number":"100","district":"Centro","city":"Londrina","uf":"PR","complement":""}
MESSAGE="Sua solicitação foi encaminhada para o setor responsável, após análise das informações e processamento dos dados nossa equipe entrará em contato para seguir com o seu primeiro pedido. Parabéns por dar um passo importante na evolução do seu negócio."
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM","/tmp/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage","--single-process"])
 for width,height in [(1440,1000),(390,844)]:
  page=browser.new_page(viewport={"width":width,"height":height},locale="pt-BR")
  lookup=[];send=[];external=[];errors=[]
  page.on("pageerror",lambda error:errors.append(str(error)))
  def mock(route):
   url=route.request.url
   if url==URL+"/api/cadastro/consultar":
    lookup.append(route.request.post_data_json)
    route.fulfill(json={"company":COMPANY,"source":"brasilapi"})
   elif url==URL+"/api/cadastro/enviar":
    send.append(route.request.post_data_json)
    route.fulfill(json={"success":True,"protocol":"CAD-"+"1"*32})
   elif url.startswith("https://challenges.cloudflare.com/turnstile/v0/api.js?"):
    route.fulfill(content_type="application/javascript",body="window.turnstile={render(el,opts){el.textContent='Widget simulado localmente';setTimeout(()=>opts.callback('mock-'+opts.action),20);return opts.action;},remove(){}};window.opticomTurnstileLoaded();")
   elif url.startswith(URL+"/"):
    route.continue_()
   else:
    external.append(url);route.abort()
  page.route("**/*",mock)
  assert page.goto(URL+"/cadastro").status==200
  page.get_by_role("heading",name="Dados da empresa").wait_for()
  assert page.get_by_text("Aviso de privacidade do cadastro",exact=True).count()==0
  assert page.get_by_role("checkbox").count()==0
  assert page.get_by_text("Cancelar aceite e cadastro online",exact=True).count()==0
  page.get_by_label("CNPJ",exact=False).fill("L9J5BYRT000101")
  page.get_by_text("Dados preenchidos. Confira e complete as informações.",exact=True).wait_for()
  assert len(lookup)==1 and set(lookup[0])=={"cnpj","turnstileToken"}
  assert not page.get_by_text("Dados públicos do CNPJ preenchidos via BrasilAPI",exact=False).count()
  page.get_by_label("Inscrição estadual",exact=False).fill("isento")
  page.get_by_label("WhatsApp com DDD",exact=False).fill("43900000001")
  page.get_by_role("button",name="Continuar").click()
  assert page.get_by_text("Informe somente os dados do sócio administrador",exact=False).count()==0
  page.get_by_label("Nome completo",exact=False).fill("Pessoa Exemplo")
  page.get_by_label("CPF",exact=False).fill("12345678909")
  page.get_by_label("Data de nascimento",exact=False).fill("15061980")
  page.get_by_label("WhatsApp com DDD",exact=False).fill("43900000002")
  page.get_by_role("button",name="Continuar").click()
  page.get_by_role("button",name="Continuar").click()
  assert page.get_by_text("Aviso de privacidade do cadastro",exact=True).count()==1
  page.get_by_label("Tipo de empresa").select_option("Ótica independente")
  page.get_by_label("Canal de atuação").select_option("Loja física")
  assert not page.get_by_label("Principal foco de vendas").count()
  page.get_by_role("checkbox",name="Hayamax",exact=True).check()
  page.get_by_text("Verificação concluída.",exact=True).wait_for()
  button=page.get_by_role("button",name="Enviar cadastro")
  consent=page.get_by_role("checkbox",name="Concordo com o tratamento das informações fornecidas",exact=False)
  assert page.get_by_text("Transferência internacional:",exact=True).count()==0
  assert not consent.is_checked() and not button.is_enabled() and not send
  consent.check()
  assert button.is_enabled()
  consent.uncheck()
  assert not button.is_enabled() and not send
  consent.check()
  assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
  page.screenshot(path=f"/tmp/opticom-ux-review/final-{width}.png",full_page=True)
  button.click()
  page.get_by_text(MESSAGE,exact=True).wait_for()
  highlight=page.get_by_text("Parabéns por dar um passo importante na evolução do seu negócio.",exact=True)
  assert highlight.evaluate("(el) => getComputedStyle(el).color") == "rgb(18, 61, 130)"
  assert len(send)==1 and send[0]["transferConsent"]["accepted"] is True
  assert send[0]["transferConsent"]["version"].endswith("-v4")
  assert "focus" not in send[0]["registration"]["extra"]
  assert not external and not errors
 browser.close()
print("PASS: desktop/mobile, no initial consent, lookup payload CNPJ/token only, final checkbox gates simulated send and exact confirmation text.")
