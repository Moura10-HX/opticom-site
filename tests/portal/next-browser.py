from playwright.sync_api import sync_playwright
from pathlib import Path
import urllib.request,urllib.error,os,json,time,base64,hashlib,hmac,struct
local="http://127.0.0.1:3101";path="/cadastro/administracao";api=path+"/api"
origin="https://www.opticom.com.br"
root=Path(os.environ["PORTAL_TEST_OUTPUT"]);root.mkdir(exist_ok=True,parents=True)
accounts=json.loads(Path("/tmp/portal-browser-fixtures.json").read_text())
secret_env=[os.environ[n] for n in ["PORTAL_DATA_KEYS_JSON","PORTAL_MFA_KEYS_JSON","PORTAL_RATE_KEY","PORTAL_CSRF_KEY"]]
def otp(s,offset=0):
    key=base64.b32decode(s+"="*((8-len(s)%8)%8));counter=(int(time.time())//30)+offset
    mac=hmac.new(key,struct.pack(">Q",counter),hashlib.sha1).digest();off=mac[-1]&15
    return str((struct.unpack(">I",mac[off:off+4])[0]&0x7fffffff)%1000000).zfill(6)
def status(url,data=None,origin=None):
    headers={}
    if data is not None:headers["Content-Type"]="application/json"
    if origin:headers["Origin"]=origin
    try:
        with urllib.request.urlopen(urllib.request.Request(url,data=json.dumps(data).encode() if data is not None else None,headers=headers)) as r:return r.status
    except urllib.error.HTTPError as e:return e.code
assert status(local+"/cadastro")==404
assert status(local+"/api/cadastro/consultar",{"cnpj":"34238864000168"},origin)==404
assert status(local+"/api/cadastro/enviar",{},origin)==404
assert status(local+api+"?view=list")==401
assert status(local+api,{"action":"login"},"https://other.example")==403
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):return None
try:
    urllib.request.build_opener(NoRedirect).open(urllib.request.Request(local+path+"?foo=ignored",headers={"Host":"opticom.com.br"}))
    raise AssertionError("Expected canonical redirect")
except urllib.error.HTTPError as e:
    assert e.code==307,(e.code,e.headers)
    assert e.headers.get("Location")==origin+path,e.headers.get("Location")
print("PASS canonical alternate-host GET redirects to fixed www path without query.")
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ["CHROMIUM"],headless=True,args=["--no-sandbox","--disable-dev-shm-usage","--single-process"])
    for mode,width,height,account in [("desktop",1440,1000,accounts[0]),("mobile",390,844,accounts[1])]:
        page=browser.new_page(viewport={"width":width,"height":height},locale="pt-BR",is_mobile=mode=="mobile",has_touch=mode=="mobile")
        outside=[];errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        def intercept(r):
            url=r.request.url
            if url.startswith(local+api):
                # Local-only test relay sets the canonical Origin required by
                # production endpoint. Browser cannot override Origin via CDP.
                headers={"Origin":origin}
                req_headers=r.request.all_headers()
                for name in ["cookie","content-type","x-csrf-token"]:
                    if name in req_headers:headers[name]=req_headers[name]
                data=r.request.post_data_buffer if r.request.method=="POST" else None
                request=urllib.request.Request(url,data=data,headers=headers,method=r.request.method)
                try:response=urllib.request.urlopen(request)
                except urllib.error.HTTPError as e:response=e
                result_headers={"Content-Type":"application/json","Cache-Control":"no-store"}
                if response.headers.get("Set-Cookie"):result_headers["Set-Cookie"]=response.headers.get("Set-Cookie")
                r.fulfill(status=response.status if hasattr(response,"status") else response.code,headers=result_headers,body=response.read())
            elif url.startswith(local):r.continue_()
            else:outside.append(url);r.abort()
        page.route("**/*",intercept)
        resp=page.goto(local+path)
        assert resp.status==200
        assert "no-store" in resp.headers.get("cache-control",""),resp.headers
        assert "noindex" in resp.headers.get("x-robots-tag","")
        assert "frame-ancestors 'none'" in resp.headers.get("content-security-policy","")
        page.get_by_role("heading",name="Entrar com segurança").wait_for()
        assert page.get_by_role("img",name="Opticom Laboratório Óptico").evaluate("img=>img.complete&&img.naturalWidth>0")
        html=page.content();assert all(s not in html for s in secret_env)
        page.screenshot(path=str(root/f"{mode}-login.png"),full_page=False)
        page.get_by_role("button",name="Ativar acesso por convite").click()
        page.get_by_label("E-mail corporativo").fill(account["email"])
        page.get_by_label("Código de convite").fill(account["token"])
        page.get_by_role("button",name="Validar convite").click()
        page.get_by_role("heading",name="Configurar autenticação").wait_for()
        secret=page.locator("code.enroll-secret").inner_text()
        assert len(secret)>=32
        page.get_by_label("Nova senha",exact=True).fill(account["password"])
        page.get_by_label("Confirme a senha",exact=True).fill(account["password"])
        page.get_by_label("Código do autenticador (6 dígitos)",exact=True).fill(otp(secret,-1))
        page.get_by_role("button",name="Concluir ativação").click()
        page.get_by_role("heading",name="Entrar com segurança").wait_for()
        assert secret not in page.content()
        page.get_by_label("E-mail corporativo").fill(account["email"])
        page.get_by_label("Senha",exact=True).fill(account["password"])
        page.get_by_label("Código de autenticação").fill(otp(secret))
        page.get_by_role("button",name="Acessar área financeira").click()
        page.get_by_role("heading",name="Solicitações recebidas").wait_for(timeout=10000)
        assert "123.456.789-09" not in page.locator("main").inner_text()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(root/f"{mode}-fila.png"),full_page=False)
        code=page.evaluate("""async()=>{let r=await fetch('/cadastro/administracao/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'logout'})});return r.status}""")
        assert code==403,code
        page.get_by_role("button",name="Abrir ",exact=False).first.click()
        page.get_by_text("123.456.789-09",exact=True).wait_for()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
        page.screenshot(path=str(root/f"{mode}-detalhe.png"),full_page=True)
        if mode=="desktop":
            page.get_by_label("Atualizar situação").select_option("review")
            page.get_by_role("button",name="Salvar situação").click()
            page.get_by_text("Alteração registrada.",exact=True).wait_for()
            page.get_by_role("button",name="Fechar dados").click()
            page.get_by_role("button",name="Ver candidatos à exclusão").click()
            page.get_by_text("1 protocolo(s) elegível(is)",exact=False).wait_for()
        else:
            assert page.get_by_text("Exceções de retenção",exact=True).count()==0
            assert page.evaluate("""async()=>{let r=await fetch('/cadastro/administracao/api?view=retention');return r.status}""")==403
            page.get_by_role("button",name="Fechar dados").click()
        assert "123.456.789-09" not in page.locator("main").inner_text()
        page.get_by_role("button",name="Encerrar sessão").click()
        page.get_by_role("heading",name="Entrar com segurança").wait_for()
        assert page.evaluate("""async()=>{let r=await fetch('/cadastro/administracao/api?view=list');return r.status}""")==401
        assert not outside,outside;assert not errors,errors
        print(mode,"PASS: actual Next page, real MariaDB activation/login, queue/detail, CSRF, authorization, retention/logout; no outside requests.",flush=True)
    browser.close()
