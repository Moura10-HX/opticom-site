import styles from "./cadastro.module.css";

// REVIEW ONLY — replace/extend this concise notice with the complete privacy
// notice and approved processing/retention/transfer disclosures before release.
// The preview must not imply approval of international email processing.
export default function PrivacyNotice({preview}:{preview:boolean}) {
  return <details id="aviso-privacidade" className={styles.notice}>
    <summary className={styles.privacySummary}>Aviso de privacidade do cadastro</summary>
    {preview&&<p><strong>Prévia para validação:</strong> utilize somente dados fictícios. Não há consulta real, entrega nem armazenamento. A notificação e o ambiente de acesso restrito ainda serão implementados. O texto e fluxo devem ser aprovados pela Opticom antes da publicação.</p>}
    <p>A Opticom Laboratório Óptico utiliza os dados da empresa e do sócio administrador para identificar a empresa, analisar o pedido de parceria e entrar em contato. A consulta de CNPJ envia apenas o CNPJ à BrasilAPI; as informações retornadas podem ser revisadas.</p>
    <p>O formulário utiliza Cloudflare Turnstile para verificação contra acessos automatizados, com sinais técnicos de navegação, sem encaminhar as respostas do formulário ao serviço.</p>
    <p>A equipe financeira recebe uma notificação sem os dados pessoais do formulário e consulta o cadastro em ambiente de acesso restrito. O cadastro será analisado pela equipe financeira, sem aprovação automática; não informe dados de terceiros sem autorização. Consulte o aviso completo antes de prosseguir. Você pode solicitar informações, correção ou exercício de direitos pela <a className={styles.privacyLink} href="/contato">página de contato</a>.</p>
    <p><a className={styles.privacyLink} href="https://developers.cloudflare.com/turnstile/reference/turnstile-privacy-addendum/" target="_blank" rel="noopener noreferrer">Informações de privacidade do Cloudflare Turnstile</a>.</p>
  </details>;
}
