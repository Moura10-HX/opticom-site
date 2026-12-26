"use client";

import Image from "next/image";
import { Header, Footer } from "@/components/Opticom";
import { LocalizedLink as Link, useLocale } from "@/lib/i18n";
import styles from "./AboutPage.module.css";

const copy = {
  pt: {
    home: "Página inicial", page: "Quem Somos", label: "EMPRESA · OPTICOM · QUEM SOMOS",
    title: "Tecnologia de ponta", accent: "ao alcance de todos.",
    intro: "Somos uma fabricante brasileira independente de lentes oftálmicas, com sede em Londrina, Paraná. Unimos tecnologia de ponta, conhecimento óptico e excelência em serviços para oferecer às ópticas de todo o Brasil soluções de alta qualidade e competitividade.",
    imageLabel: "Tecnologia aplicada à fabricação de lentes. Imagem ilustrativa.",
    stats: ["Fabricação própria HayaMax Freeform", "Precisão e personalização", "Atuação em todo o Brasil"],
    sectionLabel: "NOSSO DIFERENCIAL", sectionTitle: "Tecnologia em cada etapa. Qualidade em cada lente.",
    sectionIntro: "Investimos continuamente em equipamentos de alta precisão, processos digitais e profissionais qualificados. Do cálculo óptico ao acabamento e à montagem, cada etapa é conduzida segundo padrões rigorosos de inspeção para garantir a qualidade de cada lente.",
    pillars: [
      { title: "Engenharia óptica", text: "A fabricação independente das lentes HayaMax Freeform integra cálculo digital e tecnologia de precisão para atender diferentes necessidades visuais." },
      { title: "Personalização e qualidade", text: "Processos de produção e montagem que otimizam e personalizam cada lente conforme a necessidade visual, atendendo aos padrões mais exigentes de qualidade." },
      { title: "Parceria com as ópticas", text: "Soluções, atendimento especializado e ferramentas comerciais para que nossos parceiros agreguem valor às suas vendas e ofereçam uma experiência diferenciada a seus clientes." },
    ],
    purposeLabel: "A NOSSA ESSÊNCIA", purposeTitle: "Mais do que um fornecedor, um parceiro para evoluir.",
    purposeText: "Acreditamos que fortalecer a independência das ópticas brasileiras é contribuir para um mercado mais competitivo e inovador. Trabalhamos para aproximar tecnologia de alta qualidade dos nossos parceiros, criando novas possibilidades de crescimento para seus negócios.",
    history: "Conheça nossa história", partner: "Seja um parceiro Opticom",
  },
  es: {
    home: "Inicio", page: "Quiénes somos", label: "EMPRESA · OPTICOM · QUIÉNES SOMOS",
    title: "Tecnología de vanguardia", accent: "al alcance de todos.",
    intro: "Somos un fabricante brasileño independiente de lentes oftálmicas, con sede en Londrina, Paraná. Combinamos tecnología avanzada, conocimiento óptico y excelencia en el servicio para ofrecer a las ópticas de todo Brasil soluciones de alta calidad y competitividad.",
    imageLabel: "Tecnología aplicada a la fabricación de lentes. Imagen ilustrativa.",
    stats: ["Fabricación propia HayaMax Freeform", "Precisión y personalización", "Presencia en todo Brasil"],
    sectionLabel: "NUESTRO DIFERENCIAL", sectionTitle: "Tecnología en cada etapa. Calidad en cada lente.",
    sectionIntro: "Invertimos continuamente en equipos de alta precisión, procesos digitales y profesionales cualificados. Desde el cálculo óptico hasta el acabado y el montaje, cada etapa se realiza siguiendo rigurosos estándares de inspección para garantizar la calidad de cada lente.",
    pillars: [
      { title: "Ingeniería óptica", text: "La fabricación independiente de lentes HayaMax Freeform integra el cálculo digital y la tecnología de precisión para atender distintas necesidades visuales." },
      { title: "Personalización y calidad", text: "Procesos de producción y montaje que optimizan y personalizan cada lente según la necesidad visual, cumpliendo los estándares de calidad más exigentes." },
      { title: "Alianza con las ópticas", text: "Soluciones, atención especializada y herramientas comerciales para que nuestros socios aporten valor a sus ventas y ofrezcan una experiencia diferenciada a sus clientes." },
    ],
    purposeLabel: "NUESTRA ESENCIA", purposeTitle: "Más que un proveedor, un aliado para evolucionar.",
    purposeText: "Creemos que fortalecer la independencia de las ópticas brasileñas contribuye a un mercado más competitivo e innovador. Trabajamos para acercar tecnología de alta calidad a nuestros socios y crear nuevas posibilidades de crecimiento para sus negocios.",
    history: "Conozca nuestra historia", partner: "Sea un socio Opticom",
  },
};

function Arrow() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>; }

function PillarIcon({ index }: { index: number }) {
  return <svg width="42" height="42" viewBox="0 0 42 42" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {index === 0 ? <><circle cx="21" cy="21" r="14"/><ellipse cx="21" cy="21" rx="7" ry="14" transform="rotate(35 21 21)"/><path d="M7 21h28M21 3v5m0 26v5"/></> : index === 1 ? <><path d="M21 4 35 10v10c0 8-5.4 13.9-14 18-8.6-4.1-14-10-14-18V10l14-6Z"/><path d="m14 21 5 5 10-11"/></> : <><path d="m4 19 9-9 8 4m17 5-9-9-9 4-6 6c-2 2 1 6 4 4l5-4 10 9-5 5-14-8m-9-7 10 10"/><path d="m24 30 5 4"/></>}
  </svg>;
}

export default function AboutPage() {
  const c = useLocale() === "es" ? copy.es : copy.pt;
  return <div className={styles.page}>
    <Header companyPage launchHeader />
    <main>
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.wrap}>
          <nav className={styles.breadcrumb} aria-label={c.home}><Link href="/">{c.home}</Link><span aria-hidden="true">/</span><span aria-current="page">{c.page}</span></nav>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>{c.label}</p>
              <h1 id="about-title">{c.title}<br/><strong>{c.accent}</strong></h1>
              <p className={styles.intro}>{c.intro}</p>
              <Link href="/nossa-historia" className={styles.historyLink}>{c.history}<Arrow/></Link>
            </div>
            <figure className={styles.heroFigure}>
              <div className={styles.photo}><Image src="/technology/freeform-opticom.webp" alt="" fill sizes="(max-width: 760px) 90vw, 550px" priority/></div>
              <figcaption>{c.imageLabel}</figcaption>
            </figure>
          </div>
          <ul className={styles.stats}>{c.stats.map((item,index)=><li key={item}><span className={styles.statIndex} aria-hidden="true">0{index+1}</span>{item}</li>)}</ul>
        </div>
      </section>
      <section className={styles.differential} aria-labelledby="differential-title">
        <div className={styles.wrap}>
          <p className={styles.eyebrow}>{c.sectionLabel}</p>
          <div className={styles.sectionGrid}><h2 id="differential-title">{c.sectionTitle}</h2><p>{c.sectionIntro}</p></div>
          <div className={styles.pillars}>
            {c.pillars.map((pillar,index)=><article key={pillar.title}><PillarIcon index={index}/><h3>{pillar.title}</h3><p>{pillar.text}</p></article>)}
          </div>
        </div>
      </section>
      <section className={styles.purpose} aria-labelledby="purpose-title">
        <div className={styles.wrap}><p className={styles.eyebrow}>{c.purposeLabel}</p>
          <div className={styles.sectionGrid}><h2 id="purpose-title">{c.purposeTitle}</h2><div><p>{c.purposeText}</p><Link href="/contato" className={styles.cta}>{c.partner}<Arrow/></Link></div></div>
        </div>
      </section>
    </main>
    <Footer/>
  </div>;
}
