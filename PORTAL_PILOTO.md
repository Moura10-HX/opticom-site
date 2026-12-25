# Opticom | Implantação do piloto privado do Portal Financeiro

**Base:** master `745895c422ae5a8ca1c5a24a0b827bec8051180e` (Next 16.5.2 / Webpack autorizado). Patch inclui Turnstile previamente revisado e integração do painel privado. Nenhum cadastro real pode ser recebido: `registrationEnabled()` retorna **false estrutural**, não há flag capaz de abrir cadastro público nesta versão. Nenhum envio de e-mail real; outbox/validação opaca preparados, `pilotNotificationEnabled() = false`. Piloto somente com dados fictícios, sem criar conta compartilhada. Não implantar junto ao ambiente real futuramente.

## Ordem segura antes de publicar

1. Confirmar database exclusivo **piloto e vazio**, vinculado ao Node app correto na Hostinger. O hPanel disponibiliza `DATABASE_URL` automaticamente. O app aceita somente URL MySQL para `127.0.0.1` com usuário/senha e nome não-sistema. Nenhuma segunda variável de conexão. Loopback estrito (não há tráfego DB externo); para conexão remota futura, projeto e TLS verificados separados. Não copiar DATABASE_URL ao chat, Git, logs, arquivo de entrega ou ferramenta externa.
2. No phpMyAdmin, selecionar explicitamente o banco piloto. Importar **`sql/portal/001_schema.sql`**. Não executar no banco comercial. Conferir 8 tabelas: portal_staff, portal_sessions, portal_rates, portal_registrations, portal_outbox, portal_audit, portal_activations, portal_migrations. Conferir `SELECT version FROM portal_migrations;`: 1. Schema InnoDB, não destrutivo e idempotente (em banco dedicado; não reaproveitar tabelas preexistentes desconhecidas).
3. Gerar **quatro chaves independentes e aleatórias** de 32 bytes, base64url (43 caracteres). Em terminal confiável e privado do titular, para cada chave:

   ```
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

   Copiar diretamente para configuração secreta hPanel ou gerenciador autorizado, nunca commit/chat/arquivo entregue. Não usar valores exemplo/repetidos. A chave data piloto deve ser diferente da MFA, rate e CSRF e **todas diferentes do ambiente real futuro**. Backup dos dados usa envelope criptografado; nunca guardar as chaves junto do backup DB. Conferir com Hostinger se backups do app/env incluem segredos, exigir acesso restrito. A chave rate HMAC determina login_digest dos colaboradores e não pode ser trocada sem migração das identidades; rotação data/MFA mantém versões antigas de chave até migração/retention de backups. Alterações de secrets exigem restart.
4. Configurar exatamente:

| variável (hPanel Node app) | valor |
|---|---|
| DATABASE_URL | **já provisionada pela Hostinger**; não alterar nem repetir |
| OPTICOM_PORTAL_PILOT_ENABLED | 1 |
| PORTAL_DB_ENV | pilot |
| PORTAL_PUBLIC_ORIGIN | https://www.opticom.com.br |
| PORTAL_DATA_CURRENT_KEY | pilot-data-v1 |
| PORTAL_DATA_KEYS_JSON | {"pilot-data-v1":"<chave dados exclusiva base64url>"} |
| PORTAL_MFA_CURRENT_KEY | pilot-mfa-v1 |
| PORTAL_MFA_KEYS_JSON | {"pilot-mfa-v1":"<chave MFA exclusiva base64url>"} |
| PORTAL_RATE_KEY | <chave HMAC de identidade/rate exclusiva base64url> |
| PORTAL_CSRF_KEY | <chave CSRF exclusiva base64url> |

   Preserve as configurações existentes do site, inclusive Resend do contato (não usado pelo portal). **Deixar ausentes** OPTICOM_CADASTRO_PREVIEW, OPTICOM_CADASTRO_ENABLED, OPTICOM_CADASTRO_EMAIL_ENABLED, OPTICOM_CADASTRO_PRIVACY_APPROVED, OPTICOM_CADASTRO_EDGE_RATE_LIMIT_READY e credenciais Turnstile até futura autorização do cadastro público. A flag piloto expõe somente login/admin; falta de chaves completas retorna 404. Se precisar rollback imediato: remova OPTICOM_PORTAL_PILOT_ENABLED e reinicie; cadastro público continua fechado.
5. Em cópia local confiável do projeto, instalar dependências com `npm ci` em Node 22.24.0+ (preferencialmente a versão do deploy). Não é necessário acessar banco remoto nem ativar SSH para gerar seed e convite.
   - **Seed criptografado offline:** carregar em variáveis temporárias locais PORTAL_DATA_CURRENT_KEY e PORTAL_DATA_KEYS_JSON exatamente iguais às do hPanel (preferir secret manager, não escrever valores em history). Em terminal Bash, por exemplo:

     ```
     read -rsp 'Chave de dados do piloto: ' PILOT_DATA; echo
     export PORTAL_DATA_CURRENT_KEY=pilot-data-v1
     export PORTAL_DATA_KEYS_JSON="$(PILOT_DATA="$PILOT_DATA" node -e 'console.log(JSON.stringify({"pilot-data-v1":process.env.PILOT_DATA}))')"
     node scripts/portal/seed-sql.mjs
     unset PILOT_DATA PORTAL_DATA_CURRENT_KEY PORTAL_DATA_KEYS_JSON
     ```

     Gera **portal-seed-encrypted.sql** (somente 4 registros fictícios criptografados e auditoria, zero outbox). Importar SQL no mesmo phpMyAdmin. Script não contém chaves, não contém campos pessoais em plaintext, falha se arquivo já existe, e importação repetida no banco já populado não cria duplicatas. SQL não é arquivo de produção; descartar cópia após importação. Verificar `SELECT COUNT(*) FROM portal_registrations;`: 4; `SELECT COUNT(*) FROM portal_outbox;`: 0. Nunca importar dados reais neste piloto.
   - **Convite individual de primeiro admin (pré-aprovação do titular):** gerar em terminal confiável e privado, com PORTAL_RATE_KEY EXATAMENTE igual à do hPanel. Não gravar convite em log/export/captura de tela. Exemplo Bash:

     ```
     read -rsp 'Chave rate do piloto: ' PORTAL_RATE_KEY; echo
     export PORTAL_RATE_KEY
     node scripts/portal/create-invite.mjs EMAIL_DO_TITULAR admin
     unset PORTAL_RATE_KEY
     ```

     (substituir EMAIL_DO_TITULAR pelo e-mail individual autorizado, não usar conta genérica). Comando gera um arquivo **portal-invite-hash-only.sql** com HMAC do e-mail, SHA256 do token aleatório de 256 bits, papel, expiração de 30 minutos e UUID; **nenhuma senha, token cru, chave TOTP ou e-mail cru no arquivo.** O token é mostrado uma vez apenas em TTY privado. Importar SQL no phpMyAdmin; entregar código somente ao titular em canal privado, usar imediatamente e não manter em histórico. Se expirar ou for perdido, gerar novo convite (novo arquivo, remover o antigo localmente). Não reutilizar token.
     Alternativa titular pode gerar token aleatório 32 bytes (mesmo comando CSPRNG acima) e informar no campo de ambiente `PORTAL_INVITE_TOKEN` por prompt oculto; executar `node scripts/portal/create-invite.mjs EMAIL_DO_TITULAR admin --use-token-env`. O script não exibe seu valor e gera somente o hash. Não escolher token humano/memorizável; gerar por CSPRNG. Fazer `unset PORTAL_INVITE_TOKEN PORTAL_RATE_KEY`. Não usar export com literal em histórico.
6. Apply check do patch no master exato, confirmar mudança somente arquivos descritos. Node22 `npm ci`, build `npm run build` (--webpack existente). Depois de revisão/autorizar push, atualizar somente site aprovado e verificar deploy. Não publicar seed/invite SQL gerado, arquivos de env ou scripts de teste configurados com secrets. Patch contém apenas geradores offline, schema público técnico e fixtures sintéticas de teste.
7. Acessar exclusivamente **https://www.opticom.com.br/cadastro/administracao**; página não vinculada na home. GET em host alternativo conhecido redireciona à origem canônica sem query se Host/proxy informa host reconhecido; se proxy fornecer apenas host interno, use www manualmente. POST sempre valida Origin exata, rejeita outras. Clique **Ativar acesso por convite**, informe e-mail e código no formulário POST (nunca em URL), adicione chave TOTP exibida uma vez no app de autenticação (tempo, seis dígitos, 30s), escolha senha individual >=12 caracteres e confirme código. Token convite é consumido no início, enrollment cookie separado dura 10min, segredo TOTP criptografado temporário e depois eliminado do convite quando conta criada, último contador TOTP usado impede replay. Após confirmar, aguarde próximo código do autenticador (até 30s) e entre. Não compartilhe senha/chave, não capture tela do enrolamento. Se token foi consumido e processo falhou, operador gera novo convite. Se conta já criada, reemissão de convite não substitui automaticamente credenciais; reset/recovery administrativo precisa revisão e aprovação separadas.
8. Verificar no painel: fila 4 protocolos, abrir registro, atualizar análise, admin retention, logout. Confirmar /cadastro e /api/cadastro/{consultar,enviar} HTTP404 mesmo com flags antigas. Testar acesso sem sessão 401, Origin errado 403, no PII em lista, ausência de Meta Pixel e analytics no portal. Durante piloto não usar dados reais, não disparar notificações e não expor URL pública de cadastro.
9. Se SSH temporário autorizado futuramente, CLI `node scripts/portal/manage.mjs migrate|seed|revoke|housekeeping` pode usar DATABASE_URL local e mesmas chaves configuradas no app. Não é necessária para seed e ativação nesta etapa. Não alterar a segurança ampla da conta Hostinger sem autorização. Caso desativação urgente do colaborador sem SSH, gerar HMAC do e-mail via terminal com rate key, executar no phpMyAdmin transação para marcar portal_staff.active=FALSE, deletar sessões daquele staff e anular convites pendentes; não consultar hashes/chaves sem necessidade. Preferir CLI auditada, incluída. O fluxo de recuperação MFA ainda exige processo controlado futuro, não use bypass.

## Testes e limitações

- Node 22.24.0, TypeScript e build Next16.5.2 ***Webpack*** aprovado; unidade portal e cadastro/Turnstile; npm audit --omit=dev 0 na resolução registrada.
- MariaDB **real descartável local** 11.8.9 (pacotes extraídos em /tmp, somente TCP loopback, sem instalação de serviço/pool em produção). Schema importado via cliente SQL tal qual phpMyAdmin, migration idempotente, seed importado duas vezes sem duplicar. Teste real: convite expiração/uso único, enrolamento TOTP criptografado, replay e login concorrente, sessão e revogação, lista sem PII, AES-GCM, status optimistic lock, retenção 90 dias, confirmação de transferência e hold legal, transação criação+outbox e rollback via trigger de teste, lease/finish e mensagem simulada sem PII, audit sem payload. Nenhum provedor e-mail real.
- Next produção build rodou em localhost com DB MariaDB separado sintético. Playwright desktop admin/mobile financeiro: ativação, senha/TOTP, fila, detalhe, CSRF inválido 403, alteração status, retenção admin e 403 financeiro, logout/401, no-store/noindex/CSP, e nenhum pedido externo/erro JS. Test relay configura Origin canônica nas requisições locais porque CDP não permite forjar Origin; código real não tem bypass local. Rotas públicas HTTP404 mesmo com flags antigas. Screenshots são exclusivamente piloto.
- No-store, CSP (origem própria; inline permitido para bootstrap Next, sem CDNs), noindex, HttpOnly Secure SameSite Strict, sessão hash opaca/8h absoluta, ociosidade servidor 30min/UI 15min, rate limit durável DB, ACL, versão otimista, evento de auditoria sem payload, dados cifrados e roles. MetaPixel guard existente cobre /cadastro e subrotas; link para painel deve ser navegação documento completo, não link SPA a partir de página com analytics. Não há exportação pública/purge HTTP.
- **Sem teste do banco Hostinger real** ou do backend de deployment até autorização e configuração. Não alteramos Hostinger, DB real, DNS/Cloudflare, email; não fizemos push/deploy. O teste local comprova engine MariaDB compatível não versão exata da Hostinger; repetir smoke após hPanel.
- O piloto não é produção real: política 90 dias e excepcionais implementadas para seleção/rechecagem e teste, sem expurgo agendado. Antes de abrir formulário real, exigir homologação do fluxo público/Turnstile, HTTPS/headers, chaves exclusivas reais e backup/restore/segredos, isolamento/schema/grants mínimos, rate limit distribuído adicional, processo MFA recovery/revogações, worker outbox aprovado (notificação para financeiro@opticom.com.br com apenas protocolo opaco/link fixo, nunca dados), LGPD aviso completo e bases/fundamento de transferência/backups no exterior, retenção de audit/outbox, purge aprovado/dry-run, integração real com sistema interno e desempenho/paginação para mais de 50 registros. Não alterar DNS/CDN para Turnstile.
- No contexto atual, o piloto foi autorizado para avaliar eficiência; não representa autorização de tratamento de dados pessoais reais nem lançamento público.

## Verificação automática local
`npm ci`; `npm run build`; `node --test tests/portal/portal.test.mjs`. Testes SQL/browser são específicos de banco descartável local `portal_homologation` / `portal_browser_test` porta 33317 com PORTAL_TEST_ONLY=1; nunca apontá-los para Hostinger. Logs e prints incluídos no ZIP.
