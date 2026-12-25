import styles from "./cadastro.module.css";

// REVIEW ONLY. Legal notice, international transfer basis and provider/mailbox
// retention must be validated before the real registration is opened.
export default function PrivacyNotice({preview}:{preview:boolean}){
 return <details id="aviso-privacidade" className={styles.notice}>
  <summary className={styles.privacySummary}>Aviso de privacidade do cadastro</summary>
  {preview&&<p><strong>Prévia para validação:</strong> utilize somente dados fictícios. Não há consulta real, entrega ou armazenamento. A proposta de envio ao Financeiro por e-mail depende de aprovação da Opticom, segurança e adequação do provedor e do tratamento dos dados.</p>}
  <p>A Opticom Laboratório Óptico utiliza os dados da empresa e do sócio administrador para identificar a empresa, analisar o pedido de parceria e entrar em contato. A consulta de CNPJ utiliza a BrasilAPI, baseada em dados públicos; as informações retornadas podem ser revisadas.</p>
  <p>O formulário utiliza Cloudflare Turnstile para verificação contra acessos automatizados, com sinais técnicos de navegação, sem encaminhar as respostas do formulário a esse serviço.</p>
  <p>Na proposta de envio por e-mail, os dados informados serão encaminhados diretamente pelo serviço de e-mail Titan à caixa financeira restrita da Opticom. O site não manterá uma base de cadastros. As informações estarão no conteúdo da mensagem e poderão permanecer nas caixas e infraestrutura do provedor. A rotina proposta é transferir ao ERP SAO e, após confirmar a transferência integral, excluir imediatamente a mensagem da caixa financeira e eventual cópia da caixa de envio, inclusive lixeira ou arquivos locais conforme a política aprovada. Cadastros pendentes ou não aprovados terão prazo máximo de 90 dias após a última análise, respeitando exceções legais documentadas. A eliminação de backups do provedor depende das regras contratuais e técnicas aplicáveis. TLS protege o transporte ao servidor de e-mail, não representa criptografia de ponta a ponta.</p>
  <p>O pedido será analisado pela equipe financeira, sem aprovação automática. Não informe dados de terceiros sem autorização. Você pode solicitar informações, correções ou exercício de direitos pela <a className={styles.privacyLink} href="/contato">página de contato</a>.</p>
  <p><a className={styles.privacyLink} href="https://developers.cloudflare.com/turnstile/reference/turnstile-privacy-addendum/" target="_blank" rel="noopener noreferrer">Informações de privacidade do Cloudflare Turnstile</a>.</p>
 </details>;
}
