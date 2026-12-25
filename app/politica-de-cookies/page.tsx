import type { Metadata } from "next";

export const metadata: Metadata = { title: "Política de cookies", alternates: { canonical: "/politica-de-cookies" } };

export default function CookiePolicy() {
  return (
    <main style={{maxWidth:830, margin:"0 auto", padding:"42px 24px 64px", lineHeight:1.75, color:"#17264a"}}>
      <a href="/" style={{color:"#123d82", fontWeight:700}}>← Voltar ao site da Opticom</a>
      <h1 style={{fontSize:"clamp(28px,5vw,42px)", fontWeight:750, margin:"26px 0 16px"}}>Política de cookies</h1>
      <p>A Opticom Laboratório Óptico Ltda. utiliza cookies e tecnologias semelhantes para o funcionamento e segurança do site e, quando você autoriza, para medição de acessos e publicidade.</p>
      <h2 style={{fontSize:21,fontWeight:700,marginTop:24}}>Essenciais</h2>
      <p>Permitem manter o funcionamento do site, proteger o cadastro contra abusos e armazenar suas escolhas. O Cloudflare Turnstile integra a verificação de segurança do cadastro. Suas preferências são salvas no próprio navegador por até 180 dias; você pode alterá-las a qualquer momento.</p>
      <h2 style={{fontSize:21,fontWeight:700,marginTop:24}}>Medição e publicidade (opcionais)</h2>
      <p>Com sua autorização, o Meta Pixel pode medir visitas e resultados de campanhas e auxiliar na personalização de anúncios. A página do Vision Tech Day também pode ativar as ferramentas configuradas no Google Tag Manager. Os cookies podem incluir identificadores de navegação e campanha, como _fbp, _fbc, _ga ou _gcl, conforme as ferramentas efetivamente ativadas. Os prazos e o tratamento pelos fornecedores variam conforme o serviço e suas configurações.</p>
      <p>Consulte as informações de <a href="https://www.facebook.com/privacy/policies/cookies/" target="_blank" rel="noopener noreferrer" style={{color:"#123d82",textDecoration:"underline"}}>cookies da Meta</a>, <a href="https://policies.google.com/technologies/cookies?hl=pt-BR" target="_blank" rel="noopener noreferrer" style={{color:"#123d82",textDecoration:"underline"}}>cookies do Google</a> e <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" style={{color:"#123d82",textDecoration:"underline"}}>privacidade da Cloudflare</a> para detalhes sobre as tecnologias desses serviços.</p>
      <h2 style={{fontSize:21,fontWeight:700,marginTop:24}}>Como gerenciar suas escolhas</h2>
      <p>Você pode recusar os cookies opcionais sem perder o acesso ao conteúdo ou ao cadastro. Utilize “Preferências de cookies” no rodapé para modificar ou retirar sua autorização. A decisão vale para este navegador. Ao retirar a autorização, interrompemos a ativação das ferramentas opcionais e removemos seus identificadores conhecidos do nosso domínio. Cookies de outros domínios podem ser gerenciados nas configurações do navegador.</p>
      <p style={{marginTop:16}}>Para dúvidas ou solicitações relacionadas ao tratamento de dados, fale com a Opticom pelo telefone <a href="tel:+554333250600" style={{color:"#123d82",textDecoration:"underline"}}>(43) 3325-0600</a>. O cadastro possui seu próprio aviso de privacidade.</p>
    </main>
  );
}
