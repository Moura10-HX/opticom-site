"use client";

import { Header, Footer } from "@/components/Opticom";
import { LocalizedLink as Link, useLocale } from "@/lib/i18n";
import styles from "./CareersPage.module.css";

const email = "financeiro@opticom.com.br";
const copy = {
  pt: {
    home: "Página inicial", page: "Trabalhe Conosco", label: "CARREIRAS · OPTICOM",
    headline: "O futuro da visão", accent: "começa com pessoas.",
    intro: "Na Opticom, tecnologia e talento caminham juntos. Faça parte de uma fabricante brasileira que transforma conhecimento, precisão e dedicação em novas possibilidades para o mercado óptico.",
    action: "Envie seu currículo", about: "Conheça a Opticom", location: "Londrina · Paraná",
    principleLabel: "O QUE NOS MOVE", principle: "O seu talento faz a diferença.",
    principleText: "A inovação começa com pessoas comprometidas com o que fazem. Valorizamos a vontade de aprender, a atenção aos detalhes e a responsabilidade em cada etapa do trabalho.",
    areasLabel: "ÁREAS DE ATUAÇÃO", areasTitle: "Encontre onde o seu talento pode contribuir.",
    areas: [
      { title: "Produção e laboratório", text: "Fabricação de lentes, processos Freeform, tratamentos, montagem e controle de qualidade." },
      { title: "Comercial e atendimento", text: "Relacionamento com ópticas, atendimento especializado e desenvolvimento de novas parcerias." },
      { title: "Administrativo e suporte", text: "Organização de processos, gestão, logística e suporte às operações do laboratório." },
    ],
    notice: "As áreas acima representam possibilidades de atuação, não vagas abertas.",
    applicationLabel: "FAÇA PARTE DA OPTICOM", applicationTitle: "Sua próxima oportunidade pode começar aqui.",
    applicationText: "Envie seu currículo em PDF e informe a área de interesse na mensagem. Seu currículo será encaminhado diretamente por e-mail à equipe responsável.",
    mailAction: "Enviar currículo por e-mail", subject: "Trabalhe Conosco | Currículo",
    privacy: "Não é necessário enviar documentos pessoais nesta etapa. O site não recebe nem armazena seu currículo.",
  },
  es: {
    home: "Inicio", page: "Trabaje con nosotros", label: "CARRERAS · OPTICOM",
    headline: "El futuro de la visión", accent: "comienza con las personas.",
    intro: "En Opticom, la tecnología y el talento van de la mano. Forme parte de un fabricante brasileño que transforma el conocimiento, la precisión y la dedicación en nuevas posibilidades para el mercado óptico.",
    action: "Envíe su currículum", about: "Conozca Opticom", location: "Londrina · Paraná",
    principleLabel: "LO QUE NOS IMPULSA", principle: "Su talento marca la diferencia.",
    principleText: "La innovación comienza con personas comprometidas con lo que hacen. Valoramos las ganas de aprender, la atención a los detalles y la responsabilidad en cada etapa del trabajo.",
    areasLabel: "ÁREAS DE ACTIVIDAD", areasTitle: "Encuentre dónde puede contribuir su talento.",
    areas: [
      { title: "Producción y laboratorio", text: "Fabricación de lentes, procesos Freeform, tratamientos, montaje y control de calidad." },
      { title: "Comercial y atención", text: "Relación con ópticas, atención especializada y desarrollo de nuevas alianzas." },
      { title: "Administración y soporte", text: "Organización de procesos, gestión, logística y apoyo a las operaciones del laboratorio." },
    ],
    notice: "Las áreas anteriores representan posibilidades de actividad, no vacantes abiertas.",
    applicationLabel: "FORME PARTE DE OPTICOM", applicationTitle: "Su próxima oportunidad puede comenzar aquí.",
    applicationText: "Envíe su currículum en PDF e indique el área de interés en el mensaje. Su currículum se enviará directamente por correo electrónico al equipo responsable.",
    mailAction: "Enviar currículum por correo", subject: "Trabaje con nosotros | Currículum",
    privacy: "No es necesario enviar documentos personales en esta etapa. El sitio no recibe ni almacena su currículum.",
  },
};

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d={diagonal ? "M6 18 18 6M7 6h11v11" : "M4 12h15m-6-6 6 6-6 6"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function AreaIcon({ index }: { index: number }) {
  return <svg viewBox="0 0 44 44" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {index === 0 ? <><circle cx="22" cy="22" r="15"/><ellipse cx="22" cy="22" rx="8" ry="15" transform="rotate(-34 22 22)"/><path d="M22 3v7m0 24v7M3 22h7m24 0h7"/></> : index === 1 ? <><circle cx="16" cy="13" r="5"/><circle cx="30" cy="16" r="4"/><path d="M6 32v-3a10 10 0 0 1 20 0v3H6Zm21-7a8 8 0 0 1 11 7H28M11 37h22"/></> : <><rect x="8" y="8" width="28" height="28" rx="4"/><path d="M15 24h4v5h-4zm6-7h4v12h-4zm6-4h4v16h-4zM13 33h19"/></>}
  </svg>;
}

function TalentVisual() {
  return <svg className={styles.visual} viewBox="0 0 600 480" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="talentHalo"><stop stopColor="#006cce" stopOpacity=".55"/><stop offset="1" stopColor="#1582dd" stopOpacity="0"/></radialGradient>
      <radialGradient id="talentGlass" cx=".35" cy=".24" r=".85"><stop stopColor="#d5f3ff" stopOpacity=".18"/><stop offset=".64" stopColor="#54c7f8" stopOpacity=".03"/><stop offset="1" stopColor="#b4e9ff" stopOpacity=".24"/></radialGradient>
      <linearGradient id="talentRim" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ddf8ff"/><stop offset=".37" stopColor="#81c1ff" stopOpacity=".40"/><stop offset=".72" stopColor="#abeaff"/><stop offset="1" stopColor="#3975b7" stopOpacity=".56"/></linearGradient>
      <linearGradient id="talentPerson" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e1f8ff"/><stop offset="1" stopColor="#57b5f8" stopOpacity=".18"/></linearGradient>
      <linearGradient id="talentBeam"><stop stopColor="#63c7ff" stopOpacity="0"/><stop offset=".45" stopColor="#a7eaff"/><stop offset="1" stopColor="#63c7ff" stopOpacity="0"/></linearGradient>
      <filter id="talentBlur"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>
    <ellipse cx="306" cy="238" rx="292" ry="233" fill="url(#talentHalo)"/>
    <g stroke="#a4d6ff" strokeOpacity=".15">
      <circle cx="305" cy="239" r="215" strokeDasharray="1 11"/><circle cx="305" cy="239" r="201"/>
      <path d="M305 11v26m0 404v26M63 239h40m404 0h40M112 46l34 34m318 318 34 34M498 46l-34 34M112 432l34-34"/>
      <ellipse cx="305" cy="239" rx="258" ry="115" transform="rotate(-23 305 239)"/>
    </g>
    <g transform="rotate(-16 305 239)">
      <ellipse cx="292" cy="239" rx="151" ry="184" stroke="#4999ec" strokeWidth="1.5" strokeOpacity=".48"/>
      <ellipse cx="306" cy="239" rx="154" ry="190" fill="url(#talentGlass)" stroke="url(#talentRim)" strokeWidth="2.3"/>
      <ellipse cx="313" cy="239" rx="147" ry="184" stroke="#a0dfff" strokeOpacity=".24"/>
      <path d="M182 122c27-47 67-69 113-72" stroke="#c4f0ff" strokeWidth="6" strokeLinecap="round" filter="url(#talentBlur)" opacity=".75"/>
      <path d="M182 122c27-47 67-69 113-72" stroke="#dff8ff" strokeWidth="2" strokeLinecap="round"/>
      <path d="M430 345c-23 49-64 77-110 83" stroke="#8cdbff" strokeWidth="2.4" strokeLinecap="round"/>
    </g>
    <g stroke="url(#talentBeam)" strokeLinecap="round">
      <path d="M7 345C116 313 200 333 307 261S455 166 594 130"/>
      <path d="M7 365C116 333 210 343 307 261S455 181 594 153" opacity=".28"/>
      <path d="M7 323C116 291 199 314 307 261S455 151 594 106" opacity=".28"/>
    </g>
    <g stroke="url(#talentPerson)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <g opacity=".57"><circle cx="233" cy="211" r="24"/><path d="M193 301v-12c0-24 18-42 40-42 17 0 30 9 37 22"/></g>
      <g opacity=".57"><circle cx="377" cy="211" r="24"/><path d="M417 301v-12c0-24-18-42-40-42-17 0-30 9-37 22"/></g>
      <circle cx="305" cy="185" r="33" fill="#a1e7ff" fillOpacity=".055"/>
      <path d="M248 323v-18c0-34 24-58 57-58s57 24 57 58v18" fill="#a1e7ff" fillOpacity=".04"/>
      <path d="M281 323h48" strokeOpacity=".7"/>
    </g>
    <g fill="#9fe2ff"><circle cx="112" cy="299" r="3.5"/><circle cx="487" cy="180" r="3.5"/><circle cx="305" cy="239" r="3.5"/></g>
  </svg>;
}

export default function CareersPage() {
  const c = useLocale() === "es" ? copy.es : copy.pt;
  const mailto = `mailto:${email}?subject=${encodeURIComponent(c.subject)}`;
  return <div className={styles.page}>
    <Header companyPage launchHeader/>
    <main>
      <section className={styles.hero} aria-labelledby="careers-title">
        <div className={styles.wrap}>
          <nav className={styles.breadcrumb} aria-label={c.home}><Link href="/">{c.home}</Link><span aria-hidden="true">/</span><span aria-current="page">{c.page}</span></nav>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>{c.label}</p>
              <h1 id="careers-title">{c.headline}<br/><strong>{c.accent}</strong></h1>
              <p className={styles.intro}>{c.intro}</p>
              <div className={styles.actions}>
                <a className={styles.primary} href="#candidatura">{c.action}<Arrow/></a>
                <Link className={styles.secondary} href="/quem-somos">{c.about}<Arrow diagonal/></Link>
              </div>
              <p className={styles.location}><svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true"><path d="M12 22s7-6.2 7-13a7 7 0 1 0-14 0c0 6.8 7 13 7 13Z" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5"/></svg>{c.location}</p>
            </div>
            <TalentVisual/>
          </div>
        </div>
      </section>
      <section className={styles.areas} aria-labelledby="careers-areas">
        <div className={styles.wrap}>
          <div className={styles.principle}>
            <div><p className={styles.eyebrow}>{c.principleLabel}</p><h2>{c.principle}</h2></div>
            <p>{c.principleText}</p>
          </div>
          <div className={styles.areasHeading}><p className={styles.eyebrow}>{c.areasLabel}</p><h2 id="careers-areas">{c.areasTitle}</h2></div>
          <div className={styles.cards}>
            {c.areas.map((area,idx)=><article key={area.title}><div className={styles.iconRow}><AreaIcon index={idx}/><span aria-hidden="true">0{idx+1}</span></div><h3>{area.title}</h3><p>{area.text}</p></article>)}
          </div>
          <p className={styles.notice}>{c.notice}</p>
        </div>
      </section>
      <section id="candidatura" className={styles.apply} aria-labelledby="application-title">
        <div className={styles.wrap}>
          <div className={styles.applyGrid}>
            <div><p className={styles.eyebrow}>{c.applicationLabel}</p><h2 id="application-title">{c.applicationTitle}</h2></div>
            <div className={styles.applicationDetails}>
              <p>{c.applicationText}</p>
              <a className={styles.primary} href={mailto}>{c.mailAction}<Arrow/></a>
              <p className={styles.address}>{email}</p>
              <p className={styles.privacy}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M12 3 20 7v6c0 4-4 7-8 9-4-2-8-5-8-9V7l8-4Z" stroke="currentColor" strokeWidth="1.4"/><path d="m8 12 3 3 5-6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>{c.privacy}</p>
            </div>
          </div>
        </div>
      </section>
    </main>
    <Footer/>
  </div>;
}
