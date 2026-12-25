# Comissionamento Resend — teste exclusivamente fictício, temporário
Base: 733198d763537d23c48ee9ae7478d5e1ce6933c8, Next 16.5.2, Webpack. Não é alteração do fluxo de cadastro real. O Titan permanece como implementação convencional fechada em produção, sem fallback. Não autoriza coleta, processamento ou envio de CPF ou outros dados reais via Resend. Nenhum e-mail real foi disparado durante desenvolvimento; nenhum DB ou conta alterado.

## O que o teste comprova e o que não comprova
Teste único, sem página pública, usando o remetente do cadastro já verificado `cadastro@mailer.opticom.com.br`, exclusivamente para `financeiro@opticom.com.br`. Corpo de quatro seções conforme amostra, etiquetado TESTE FICTÍCIO e instrução de não cadastrar no SAO. Não permite dados, destinatários ou conteúdo vindos de request. Só o formatter de texto-puro do cadastro é compartilhado; não executa o transportador Titan. Não altera cadastro/envio/consulta, contato, VTD, página ou gates. A resposta "accepted" significa aceite da API, **não entrega confirmada**; Junior precisa confirmar recebimento na caixa financeira. O teste não aprova Resend para dados reais, não comprova egress Titan, MFA, nem mecanismo de transferência internacional LGPD.

## Antes de ativar
1. Publicação específica pelo responsável após aprovação; rota retorna 404 por padrão, método GET/HEAD/OPTIONS 404. Exigir que o ingress não registre cabeçalhos Authorization nem imprima segredos de ambiente, sem debug ou tracing de payload. HTTPS canônico www.opticom.com.br. Runtime Node.js, sem mudança de CDN/DNS.
2. Conferir sem exibir seus valores: `CADASTRO_RESEND_API_KEY` restrita ao domínio verificado; `CADASTRO_FROM_EMAIL` exatamente cadastro@mailer.opticom.com.br (ou nome + endereço conforme configuração existente). Não usar chave Resend genérica do contato ou VTD. Não criar nem copiar novas chaves sem pedido.
3. Gerar **token CSPRNG de 32 bytes localmente**, manter em variável temporária ou cofre aprovado, gravar **somente hash SHA-256 hexadecimal** no hPanel. Não imprima token, não coloque em chat/URL/body/arquivo/argumento do curl ou Git. Não usar histórico/terminal com xtrace, request verbose ou telemetry de authorization. O token autoriza o teste; cabeçalho Origin é defesa adicional, não autenticação.
4. Configuração (runtime): `CADASTRO_RESEND_TEST_ENABLED=1` somente na janela da prova, `CADASTRO_RESEND_TEST_TOKEN_SHA256` valor hash de 64 hex minúsculas, `CADASTRO_RESEND_TEST_NOT_BEFORE` e `CADASTRO_RESEND_TEST_EXPIRES_AT` UTC ISO sem frações (YYYY-MM-DDTHH:mm:ssZ), janela total **até 15 min**. Não usar data vencida e não ampliar janela. Configurar em momento apropriado após deployment/restart, cronograma curto. Confirmar que OPTICOM_CADASTRO_PREVIEW não está 1. Manter qualquer flag de liberação real em 0; registro real estruturalmente fechado.
5. Exemplo local, Bash, sem imprimir token:
```sh
set +x
TOKEN="$(node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("base64url"))')"
TOKEN_SHA="$(printf %s "$TOKEN" | sha256sum | cut -d' ' -f1)"
# Inserir SOMENTE TOKEN_SHA no campo de hash do hPanel, não TOKEN.
# Gerar NOT_BEFORE e EXPIRES_AT proximamente à prova; data UTC e janela <=15 min.
date -u +%Y-%m-%dT%H:%M:%SZ
date -u -d '+12 minutes' +%Y-%m-%dT%H:%M:%SZ
```
6. Em conexão HTTPS canônica, uma única tentativa, sem retry automático:
```sh
printf 'header = "Authorization: Bearer %s"\n' "$TOKEN" | \
 curl --config - --silent --show-error --max-time 45 --request POST \
  --header 'Origin: https://www.opticom.com.br' --header 'Content-Length: 0' \
  --url 'https://www.opticom.com.br/api/cadastro/teste-resend' --write-out '\nHTTP %{http_code}\n'
unset TOKEN TOKEN_SHA
```
Resposta opaca JSON: 200 accepted (aceite API, confirmar caixa), 503 uncertain (inclusive timeout/erro, **não repetir**, consultar caixa), ou 404 unavailable (ausência, token/origin/host/configuração/janela/rate/consumido; não expõe detalhes). Jamais testar com cadastro do cliente. Só um token por homologação. Rate de 12 tentativas por minuto por instância + autenticação de alta entropia e janela; tentativa válida consome antes do envio. Em reinício ou múltiplas instâncias, memória local não é durável; chave idempotente Resend derivada do hash e conteúdo determinístico oferecem deduplicação adicional pela janela do provedor, não promessa de exatamente uma vez. Ver https://resend.com/docs/dashboard/emails/idempotency-keys.

## Encerramento obrigatório
Imediatamente após a tentativa (inclusive resposta ambígua ou falha):
- configurar CADASTRO_RESEND_TEST_ENABLED=0 ou retirar, apagar apenas três variáveis temporárias restantes (hash e datas), reiniciar conforme a plataforma e confirmar 404;
- remover os arquivos fonte adicionais do commit temporário (`app/api/cadastro/teste-resend/route.ts`, `lib/cadastro/commissioning.ts`; opcionalmente testes e este guia) com commit de reversão dessa mudança apenas; verificar rota ausente/404 após deploy, formulário/consulta/envio reais ainda 404 e home/produtos/VTD funcionais. Não remover CADASTRO_RESEND_API_KEY/CADASTRO_FROM_EMAIL sem confirmação específica de dependências; não alterar chaves Resend contato/VTD.
- Confirmar caixa financeira recebida e deletar mensagem fictícia após comprovação, segundo rotina. Se não chega, verificar dashboard/entrega antes de propor nova tentativa; nunca repetir automaticamente. Não abrir cadastro real enquanto blocos jurídicos e controles de segurança permanecem sem aprovação.

## Testes locais sem acesso externo
6 grupos: configuração/janela/flags, origem/host/método/query/token/body, rate/expiração, SDK Resend real com fetch mockado + conteúdo e idempotência, concorrência, incerteza sem reenvio. Mock não envia rede. Build Node 22 Webpack. Teste HTTP compilado em dois processos locais (flag off/on) com fetch interceptado, rota real fechada, cinco páginas públicas. Nenhum e-mail real, conta, DB ou secrets tocados.
