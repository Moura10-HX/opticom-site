"use client";

import { Header, Footer } from "@/components/Opticom";
import { LocalizedLink as Link, useLocale } from "@/lib/i18n";
import styles from "./HistoryPage.module.css";

const content = {
  pt: {
    home: "Página inicial", page: "Nossa História", company: "EMPRESA · OPTICOM",
    headline: "Um sonho brasileiro.", accent: "Uma nova visão.",
    intro: "A Opticom nasceu de um sonho: ser uma fabricante brasileira capaz de oferecer ao mercado óptico produtos de alta qualidade e serviços de excelência, proporcionando às ópticas independentes uma alternativa competitiva às grandes fabricantes internacionais que, historicamente, dominam o setor.",
    journey: "CONHEÇA NOSSA TRAJETÓRIA", roots: "AS ORIGENS", rootsTitle: "A paixão pela óptica passa de geração em geração.",
    rootsText: "Seu fundador, o óptico e optometrista Eliakim Moura Junior, vem de uma família com tradição na óptica e na optometria. Ainda criança, por volta dos 10 anos de idade, surfaçou sua primeira lente ao lado de seu pai, Eliaquim Lopes de Moura. Naquela época, as lentes de cristal eram produzidas por meio de processos predominantemente artesanais. Essa experiência, somada à paixão pelo universo óptico, foi a inspiração para fundar o laboratório óptico Opticom.",
    timelineLabel: "LINHA DO TEMPO", timelineTitle: "Da montagem à tecnologia Freeform.",
    milestones: [
      { date: "DEZEMBRO", year: "2023", title: "O primeiro passo", text: "Em dezembro de 2023, a Opticom iniciou suas atividades informalmente, em um pequeno espaço, atuando exclusivamente como laboratório de montagem." },
      { date: "FEVEREIRO", year: "2024", title: "O nascimento da empresa", text: "Em fevereiro de 2024, foi formalmente constituída como empresa, dando início a uma trajetória de crescimento e rápida expansão no mercado." },
      { date: "MAIO", year: "2025", title: "Surfaçagem convencional", text: "Em maio de 2025, a Opticom iniciou o processo de surfaçagem convencional de lentes oftálmicas." },
      { date: "ABRIL", year: "2026", title: "Fabricação 100% Freeform", text: "Em abril de 2026, a Opticom iniciou a fabricação independente das lentes HayaMax Freeform, consolidando-se como um laboratório óptico com fabricação de lentes 100% Freeform, utilizando equipamentos de alta precisão e tecnologia avançada." },
    ],
    futureLabel: "NOSSO PROPÓSITO", futureTitle: "Fortalecer a independência das ópticas brasileiras.",
    futureText: "Preservando suas raízes e sua essência, a Opticom segue fiel ao propósito que motivou sua criação: fortalecer a independência das ópticas brasileiras, oferecendo qualidade, inovação e tecnologia nacional para transformar o mercado óptico.",
    cta: "Conheça nossas soluções",
  },
  es: {
    home: "Inicio", page: "Nuestra historia", company: "EMPRESA · OPTICOM",
    headline: "Un sueño brasileño.", accent: "Una nueva visión.",
    intro: "Opticom nació de un sueño: ser un fabricante brasileño capaz de ofrecer al mercado óptico productos de alta calidad y servicios de excelencia, proporcionando a las ópticas independientes una alternativa competitiva a los grandes fabricantes internacionales que históricamente dominan el sector.",
    journey: "CONOZCA NUESTRA TRAYECTORIA", roots: "LOS ORÍGENES", rootsTitle: "La pasión por la óptica pasa de generación en generación.",
    rootsText: "Su fundador, el óptico y optometrista Eliakim Moura Junior, proviene de una familia con tradición en la óptica y la optometría. Siendo aún niño, alrededor de los 10 años, realizó el tallado de su primera lente junto a su padre, Eliaquim Lopes de Moura. En aquella época, las lentes de cristal se fabricaban mediante procesos predominantemente artesanales. Esa experiencia, sumada a la pasión por el mundo de la óptica, fue la inspiración para fundar el laboratorio óptico Opticom.",
    timelineLabel: "LÍNEA DEL TIEMPO", timelineTitle: "Del montaje a la tecnología Freeform.",
    milestones: [
      { date: "DICIEMBRE", year: "2023", title: "El primer paso", text: "En diciembre de 2023, Opticom inició sus actividades de manera informal, en un pequeño espacio, dedicándose exclusivamente al montaje de lentes." },
      { date: "FEBRERO", year: "2024", title: "El nacimiento de la empresa", text: "En febrero de 2024, se constituyó formalmente como empresa, dando inicio a una trayectoria de crecimiento y rápida expansión en el mercado." },
      { date: "MAYO", year: "2025", title: "Tallado convencional", text: "En mayo de 2025, Opticom inició el proceso de tallado convencional de lentes oftálmicas." },
      { date: "ABRIL", year: "2026", title: "Fabricación 100% Freeform", text: "En abril de 2026, Opticom inició la fabricación independiente de las lentes HayaMax Freeform, consolidándose como laboratorio óptico con fabricación de lentes 100% Freeform, utilizando equipos de alta precisión y tecnología avanzada." },
    ],
    futureLabel: "NUESTRO PROPÓSITO", futureTitle: "Fortalecer la independencia de las ópticas brasileñas.",
    futureText: "Preservando sus raíces y su esencia, Opticom sigue fiel al propósito que motivó su creación: fortalecer la independencia de las ópticas brasileñas, ofreciendo calidad, innovación y tecnología nacional para transformar el mercado óptico.",
    cta: "Conozca nuestras soluciones",
  },
};

function Arrow({ down = false }: { down?: boolean }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true" className={down ? styles.down : undefined}><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

// An abstract optical motif, not a depiction of historical equipment.
function OpticalMotif() {
  return <svg className={styles.optical} viewBox="0 0 600 520" aria-hidden="true" fill="none">
    <defs>
      <radialGradient id="historyHalo"><stop stopColor="#236bc8" stopOpacity=".37"/><stop offset="1" stopColor="#236bc8" stopOpacity="0"/></radialGradient>
      <radialGradient id="historyGlass" cx=".33" cy=".29" r=".81"><stop stopColor="#d5f3ff" stopOpacity=".16"/><stop offset=".65" stopColor="#1190ef" stopOpacity=".035"/><stop offset="1" stopColor="#b8e9ff" stopOpacity=".32"/></radialGradient>
      <linearGradient id="historyRim" x1="0%" y1="0%" x2="95%" y2="100%"><stop stopColor="#e5f6ff"/><stop offset=".28" stopColor="#6ea9ee" stopOpacity=".42"/><stop offset=".6" stopColor="#99dcff"/><stop offset="1" stopColor="#28598b" stopOpacity=".4"/></linearGradient>
      <linearGradient id="historyRay"><stop stopColor="#76c7ff" stopOpacity="0"/><stop offset=".55" stopColor="#98dcff" stopOpacity=".85"/><stop offset="1" stopColor="#76c7ff" stopOpacity="0"/></linearGradient>
      <filter id="historyGlow"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>
    <ellipse cx="332" cy="255" rx="290" ry="253" fill="url(#historyHalo)"/>
    <g stroke="#83c9ff" strokeOpacity=".15">
      <circle cx="326" cy="258" r="224" strokeDasharray="1 10"/>
      <circle cx="326" cy="258" r="208"/>
      <path d="M326 25v42m0 382v42M91 258h42m386 0h42"/>
      <path d="M93 428 546 86M61 367 506 39M145 484 584 147" strokeOpacity=".10"/>
    </g>
    <g transform="rotate(-27 326 258)">
      <ellipse cx="297" cy="251" rx="144" ry="194" stroke="#3d8be5" strokeOpacity=".30" strokeWidth="1.2"/>
      <ellipse cx="311" cy="254" rx="148" ry="196" stroke="#68b4f8" strokeOpacity=".40" strokeWidth="1.5"/>
      <ellipse cx="327" cy="258" rx="150" ry="198" fill="url(#historyGlass)" stroke="url(#historyRim)" strokeWidth="2.8"/>
      <ellipse cx="334" cy="260" rx="146" ry="194" stroke="#a5dbff" strokeOpacity=".26"/>
      <path d="M206 143C221 96 262 65 306 62" stroke="#d2f4ff" strokeWidth="5" strokeOpacity=".69" strokeLinecap="round" filter="url(#historyGlow)"/>
      <path d="M206 143C221 96 262 65 306 62" stroke="#e5faff" strokeWidth="1.7" strokeLinecap="round"/>
      <path d="M361 450C418 433 462 384 473 314" stroke="#a7e6ff" strokeOpacity=".83" strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M189 275C240 296 366 298 472 265M204 341C284 369 391 356 454 327M203 192C280 173 391 176 455 201" stroke="#80c9ff" strokeOpacity=".16"/>
    </g>
    <g stroke="url(#historyRay)">
      <path d="M0 368C143 337 194 357 294 306S436 199 600 159" strokeWidth="1.2"/>
      <path d="M0 388C135 363 202 358 296 306S437 205 600 184" strokeOpacity=".38"/>
      <path d="M0 348C145 314 196 347 296 306S446 187 600 136" strokeOpacity=".38"/>
    </g>
    <circle cx="295" cy="306" r="4" fill="#b9ebff"/><circle cx="295" cy="306" r="10" fill="#65baff" fillOpacity=".33" filter="url(#historyGlow)"/>
  </svg>;
}

export default function HistoryPage() {
  const c = useLocale() === "es" ? content.es : content.pt;
  return <div className={styles.page}>
    <Header companyPage launchHeader />
    <main>
      <section className={styles.hero} aria-labelledby="history-title">
        <div className={styles.wrap}>
          <nav className={styles.breadcrumb} aria-label={c.home}><Link href="/">{c.home}</Link><span aria-hidden="true">/</span><span aria-current="page">{c.page}</span></nav>
          <div className={styles.heroGrid}>
            <div className={styles.heroText}>
              <p className={styles.eyebrow}>{c.company} · {c.page.toUpperCase()}</p>
              <h1 id="history-title">{c.headline}<br/><strong>{c.accent}</strong></h1>
              <p className={styles.intro}>{c.intro}</p>
              <a className={styles.journeyLink} href="#origens">{c.journey}<Arrow down/></a>
            </div>
            <OpticalMotif/>
          </div>
        </div>
      </section>
      <section id="origens" className={styles.roots} aria-labelledby="roots-title">
        <div className={styles.wrap}>
          <div className={styles.rootsGrid}>
            <div>
              <p className={styles.eyebrow}>{c.roots}</p>
              <h2 id="roots-title">{c.rootsTitle}</h2>
              <div className={styles.rule} aria-hidden="true"/>
            </div>
            <p className={styles.bodyCopy}>{c.rootsText}</p>
          </div>
          <div className={styles.timelineHeading} id="linha-do-tempo">
            <p className={styles.eyebrow}>{c.timelineLabel}</p>
            <h2>{c.timelineTitle}</h2>
          </div>
          <ol className={styles.timeline} aria-label={c.timelineLabel}>
            {c.milestones.map((m) => <li key={m.year} className={m.year === "2026" ? styles.featured : undefined}>
              <div className={styles.date}><span>{m.date}</span><strong>{m.year}</strong></div>
              <div className={styles.track} aria-hidden="true"><span/></div>
              <div className={styles.milestoneCopy}><h3>{m.title}</h3><p>{m.text}</p></div>
            </li>)}
          </ol>
        </div>
      </section>
      <section className={styles.future} aria-labelledby="future-title">
        <div className={styles.wrap}>
          <p className={styles.eyebrow}>{c.futureLabel}</p>
          <div className={styles.futureGrid}>
            <h2 id="future-title">{c.futureTitle}</h2>
            <div><p>{c.futureText}</p><Link className={styles.cta} href="/produtos">{c.cta}<Arrow/></Link></div>
          </div>
        </div>
      </section>
    </main>
    <Footer/>
  </div>;
}
