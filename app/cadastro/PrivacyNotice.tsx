"use client";
import { useLocale, t, localizeHref, LocalizedLink } from "@/lib/i18n";

import styles from "./cadastro.module.css";
import {transferConsentVersion} from "@/lib/cadastro/consent";

export default function PrivacyNotice({preview,provider}:{preview:boolean;provider:"resend"|"titan"}){
  const locale = useLocale();

 return <details id="aviso-privacidade" className={styles.notice}>
  <summary className={styles.privacySummary}>{t(locale,"Aviso de privacidade do cadastro")}</summary>
  {preview&&<p><strong>{t(locale,"Prévia:")}</strong>{t(locale," utilize somente dados fictícios. Não há consulta real, entrega ou armazenamento.")}</p>}
  <p>{t(locale,"A Opticom Laboratório Óptico Ltda., CNPJ 54.029.536/0001-69, Rua Bartolomeu Bueno, 226, Londrina/PR, é responsável pelo tratamento dos dados deste cadastro. Utilizamos os dados da empresa, do próprio sócio administrador (nome, CPF, nascimento e WhatsApp) e do perfil comercial para identificar a empresa, analisar a solicitação de parceria e entrar em contato. Os campos assinalados são necessários à análise do pedido. Não informe dados pessoais de terceiros.")}</p>
  <p>{t(locale,"A consulta do CNPJ utiliza a BrasilAPI, baseada em dados públicos; as informações podem ser revisadas. Cloudflare Turnstile utiliza sinais técnicos de navegação para prevenir acessos automatizados, sem receber as respostas do formulário. Aplicamos limites de consulta e envio.")}</p>
  <p>{provider==="resend"?t(locale,"O Resend realiza o envio do cadastro ao Financeiro da Opticom (financeiro@opticom.com.br), cuja caixa é hospedada no Titan. O conteúdo e registros de envio são processados e armazenados nos Estados Unidos, em planos padrão, por 30 dias."):t(locale,"O Titan é o serviço de e-mail previsto para envio e recebimento na prévia.")}{t(locale," Prestadores de infraestrutura e segurança podem processar informações no exterior, inclusive nos EUA. O site não mantém uma base de cadastros. O titular também pode solicitar atendimento diretamente pelo Financeiro.")}</p>
  <p>{t(locale,"Após aprovar e confirmar a inclusão integral no ERP SAO, inclusive o registro do aceite e protocolo, excluímos a mensagem recebida e a lixeira. Solicitações pendentes ou não aprovadas serão mantidas por até 90 dias após a última análise, salvo obrigações legais documentadas. As informações no ERP são mantidas conforme a necessidade do relacionamento e obrigações legais. Apagar a mensagem do Financeiro não apaga imediatamente a cópia do Resend; provedores têm ciclos próprios de retenção e backups.")}</p>
  <p>{t(locale,"Adotamos acesso restrito, autenticação em duas etapas, transmissão protegida e validação contra bots. A aprovação depende da equipe financeira, não é automática. Comunicações promocionais são opcionais e podem ser canceladas.")}</p>
  <p>{t(locale,"Para solicitar informações, confirmação, acesso, correção, exclusão quando aplicável, informações sobre compartilhamento, portabilidade ou revogação do consentimento, contate a Opticom pelo telefone ")}<a className={styles.privacyLink} href="tel:+554333250600">(43) 3325-0600</a>{t(locale,". Também é possível peticionar à ANPD. Se não desejar o envio internacional, utilize o atendimento alternativo do Financeiro pelo mesmo telefone, sem prejuízo da análise comercial.")}</p>
  <p>{t(locale,"Consulte as informações de privacidade do ")}<a className={styles.privacyLink} href="https://resend.com/security/gdpr" target="_blank" rel="noopener noreferrer">Resend</a>, <a className={styles.privacyLink} href="https://titan.email/privacy-policy/" target="_blank" rel="noopener noreferrer">Titan</a>{t(locale," e ")}<a className={styles.privacyLink} href="https://developers.cloudflare.com/turnstile/reference/turnstile-privacy-addendum/" target="_blank" rel="noopener noreferrer">Cloudflare Turnstile</a>{t(locale,". Versão do aviso: ")}{transferConsentVersion}.</p>
 </details>;
}
