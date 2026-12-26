"use client";
import { Header, Footer } from "@/components/Opticom";
import { LocalizedLink as Link, useLocale } from "@/lib/i18n";
import styles from "./MissionPage.module.css";

const copy={
 pt:{
  home:"Página inicial",page:"Missão, Visão e Valores",label:"MISSÃO, VISÃO E VALORES",
  title:"Um propósito para hoje.",accent:"Uma visão para o futuro.",
  intro:"Nossa essência está na forma como desenvolvemos tecnologia, construímos parcerias e contribuímos para a evolução do mercado óptico brasileiro.",
  missionLabel:"NOSSA MISSÃO",mission:"Tornar a tecnologia óptica de ponta acessível às ópticas independentes, oferecendo produtos de alta qualidade e serviços de excelência para fortalecer sua competitividade e contribuir para a evolução do mercado óptico brasileiro.",
  visionLabel:"NOSSA VISÃO",vision:"Ser reconhecida como referência nacional na fabricação independente de lentes oftálmicas, pela inovação, pela qualidade e pela contribuição para o crescimento das ópticas brasileiras.",
  valuesLabel:"NOSSOS VALORES",valuesTitle:"Princípios que orientam cada decisão.",
  values:[
   {title:"Qualidade e precisão",text:"Buscar excelência em cada lente, com rigor técnico, atenção aos detalhes e compromisso com a qualidade."},
   {title:"Inovação contínua",text:"Investir em conhecimento, tecnologia e melhoria dos processos para ampliar as possibilidades do mercado óptico."},
   {title:"Compromisso com os parceiros",text:"Construir relações de confiança e oferecer soluções que fortaleçam a competitividade das ópticas independentes."},
   {title:"Ética e transparência",text:"Conduzir nossas relações com integridade, respeito e clareza, honrando os compromissos assumidos."},
   {title:"Responsabilidade em cada etapa",text:"Agir com disciplina e cuidado em cada processo, assumindo a responsabilidade pelo resultado do nosso trabalho."},
   {title:"Valorização das pessoas",text:"Respeitar as pessoas, incentivar o aprendizado e reconhecer a importância de cada profissional na construção do futuro."},
  ],
  closing:"Crescer junto é enxergar mais longe.",history:"Conheça nossa história",partner:"Seja um parceiro Opticom",
 },
 es:{
  home:"Inicio",page:"Misión, Visión y Valores",label:"MISIÓN, VISIÓN Y VALORES",
  title:"Un propósito para hoy.",accent:"Una visión para el futuro.",
  intro:"Nuestra esencia está en la forma en que desarrollamos tecnología, construimos alianzas y contribuimos a la evolución del mercado óptico brasileño.",
  missionLabel:"NUESTRA MISIÓN",mission:"Hacer accesible la tecnología óptica de vanguardia a las ópticas independientes, ofreciendo productos de alta calidad y servicios de excelencia para fortalecer su competitividad y contribuir a la evolución del mercado óptico brasileño.",
  visionLabel:"NUESTRA VISIÓN",vision:"Ser reconocida como referente nacional en la fabricación independiente de lentes oftálmicas, por la innovación, la calidad y la contribución al crecimiento de las ópticas brasileñas.",
  valuesLabel:"NUESTROS VALORES",valuesTitle:"Principios que orientan cada decisión.",
  values:[
   {title:"Calidad y precisión",text:"Buscar la excelencia en cada lente, con rigor técnico, atención a los detalles y compromiso con la calidad."},
   {title:"Innovación continua",text:"Invertir en conocimiento, tecnología y mejora de los procesos para ampliar las posibilidades del mercado óptico."},
   {title:"Compromiso con los socios",text:"Construir relaciones de confianza y ofrecer soluciones que fortalezcan la competitividad de las ópticas independientes."},
   {title:"Ética y transparencia",text:"Conducir nuestras relaciones con integridad, respeto y claridad, honrando los compromisos asumidos."},
   {title:"Responsabilidad en cada etapa",text:"Actuar con disciplina y cuidado en cada proceso, asumiendo la responsabilidad por el resultado de nuestro trabajo."},
   {title:"Valoración de las personas",text:"Respetar a las personas, fomentar el aprendizaje y reconocer la importancia de cada profesional en la construcción del futuro."},
  ],
  closing:"Crecer juntos es mirar más lejos.",history:"Conozca nuestra historia",partner:"Sea un socio Opticom",
 },
};

function Arrow(){return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;}
function ValueIcon({index}:{index:number}){
 return <svg viewBox="0 0 44 44" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  {index===0?<><circle cx="22" cy="22" r="14"/><circle cx="22" cy="22" r="6"/><path d="M22 3v9m0 20v9M3 22h9m20 0h9"/></>:index===1?<><path d="M22 4 25 15 36 18 25 21 22 32 19 21 8 18 19 15 22 4ZM34 29l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z"/><path d="M9 32v7m-3-3h6"/></>:index===2?<><path d="m4 19 9-9 8 4m19 5-10-9-10 4-6 6c-2 2 1 6 4 4l5-4 11 10-5 5-15-9m-9-7 10 10"/><path d="m24 30 5 4"/></>:index===3?<><path d="M22 4 36 10v10c0 8-5.5 14-14 18-8.5-4-14-10-14-18V10l14-6Z"/><path d="m15 21 5 5 10-11"/></>:index===4?<><rect x="9" y="8" width="26" height="30" rx="4"/><path d="M16 8V5h12v3m-12 12 3 3 6-6m-9 13h12"/></>:<><circle cx="22" cy="12" r="6"/><circle cx="9" cy="19" r="4"/><circle cx="35" cy="19" r="4"/><path d="M12 36v-5a10 10 0 0 1 20 0v5M2 32a7 7 0 0 1 12-4m28 4a7 7 0 0 0-12-4"/></>}
 </svg>;
}

function PurposeVisual(){
 return <svg className={styles.visual} viewBox="0 0 600 410" fill="none" aria-hidden="true" focusable="false">
  <defs>
   <radialGradient id="purposeHalo"><stop stopColor="#197dd6" stopOpacity=".55"/><stop offset="1" stopColor="#197dd6" stopOpacity="0"/></radialGradient>
   <radialGradient id="purposeGlass" cx=".28" cy=".27" r=".83"><stop stopColor="#ddf9ff" stopOpacity=".17"/><stop offset=".58" stopColor="#59c6ff" stopOpacity=".035"/><stop offset="1" stopColor="#96d9ff" stopOpacity=".28"/></radialGradient>
   <linearGradient id="purposeRim" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e5faff"/><stop offset=".4" stopColor="#8ab9e9" stopOpacity=".33"/><stop offset=".76" stopColor="#a3e5ff"/><stop offset="1" stopColor="#4176b3" stopOpacity=".55"/></linearGradient>
   <linearGradient id="purposeRay"><stop stopColor="#84ceff" stopOpacity=".06"/><stop offset=".55" stopColor="#b8ecff"/><stop offset="1" stopColor="#84ceff" stopOpacity=".06"/></linearGradient>
   <filter id="purposeGlow"><feGaussianBlur stdDeviation="5"/></filter>
  </defs>
  <ellipse cx="319" cy="205" rx="275" ry="199" fill="url(#purposeHalo)"/>
  <g stroke="#b1dfff" strokeOpacity=".12">
   <circle cx="317" cy="205" r="186" strokeDasharray="1 9"/><circle cx="317" cy="205" r="172"/>
   <ellipse cx="317" cy="205" rx="255" ry="110" transform="rotate(-17 317 205)"/>
   <path d="M317 4v29m0 344v29M106 205h39m344 0h39M170 58l26 26m242 242 26 26M464 58l-26 26M170 352l26-26"/>
  </g>
  <g transform="rotate(-24 317 205)">
   <ellipse cx="296" cy="205" rx="115" ry="160" stroke="#5f9cdb" strokeOpacity=".36"/>
   <ellipse cx="313" cy="205" rx="118" ry="165" fill="url(#purposeGlass)" stroke="url(#purposeRim)" strokeWidth="2.3"/>
   <ellipse cx="320" cy="205" rx="112" ry="159" stroke="#a4dfff" strokeOpacity=".25"/>
   <path d="M216 118c18-43 50-69 83-76" stroke="#bcefff" strokeOpacity=".75" strokeWidth="5" strokeLinecap="round" filter="url(#purposeGlow)"/>
   <path d="M216 118c18-43 50-69 83-76" stroke="#d5f6ff" strokeWidth="1.9" strokeLinecap="round"/>
   <path d="M397 302c-19 32-42 57-82 68" stroke="#93dcff" strokeWidth="2" strokeLinecap="round"/>
  </g>
  <g stroke="url(#purposeRay)" strokeLinecap="round">
   <path d="M5 93C123 120 231 145 317 205S459 243 595 265"/>
   <path d="M5 151C137 166 243 177 317 205S456 229 595 229"/>
   <path d="M5 205H595" strokeWidth="1.7"/>
   <path d="M5 259C137 244 243 233 317 205S456 181 595 181"/>
   <path d="M5 317C123 290 231 265 317 205S459 167 595 145"/>
  </g>
  <circle cx="317" cy="205" r="12" fill="#88d7ff" fillOpacity=".42" filter="url(#purposeGlow)"/>
  <circle cx="317" cy="205" r="4.2" fill="#d8f8ff"/>
  <g fill="#a4e2ff" opacity=".7"><circle cx="137" cy="165" r="3.1"/><circle cx="459" cy="243" r="3.1"/><circle cx="458" cy="166" r="3.1"/></g>
 </svg>;
}

export default function MissionPage(){
 const c=useLocale()==="es"?copy.es:copy.pt;
 return <div className={styles.page}>
  <Header companyPage launchHeader/>
  <main>
   <section className={styles.hero} aria-labelledby="mission-page-title">
    <div className={styles.wrap}>
     <nav className={styles.breadcrumb} aria-label={c.home}><Link href="/">{c.home}</Link><span aria-hidden="true">/</span><span aria-current="page">{c.page}</span></nav>
     <div className={styles.heroGrid}>
      <div className={styles.heroCopy}><p className={styles.eyebrow}>{c.label}</p><h1 id="mission-page-title">{c.title}<br/><strong>{c.accent}</strong></h1><p className={styles.intro}>{c.intro}</p></div>
      <PurposeVisual/>
     </div>
     <div className={styles.foundation}>
      <article className={styles.statement}><div className={styles.statementHead}><ValueIcon index={0}/><h2>{c.missionLabel}</h2></div><p>{c.mission}</p></article>
      <article className={styles.statement}><div className={styles.statementHead}><ValueIcon index={1}/><h2>{c.visionLabel}</h2></div><p>{c.vision}</p></article>
     </div>
    </div>
   </section>
   <section className={styles.values} aria-labelledby="values-title">
    <div className={styles.wrap}>
     <p className={styles.eyebrow}>{c.valuesLabel}</p><h2 id="values-title">{c.valuesTitle}</h2>
     <div className={styles.cards}>
      {c.values.map((value,i)=><article key={value.title}><div className={styles.iconRow}><ValueIcon index={i}/><span aria-hidden="true">0{i+1}</span></div><h3>{value.title}</h3><p>{value.text}</p></article>)}
     </div>
    </div>
   </section>
   <section className={styles.closing}><div className={styles.wrap}><div className={styles.closingGrid}><h2>{c.closing}</h2><div className={styles.actions}><Link href="/nossa-historia" className={styles.secondary}>{c.history}<Arrow/></Link><Link href="/contato" className={styles.primary}>{c.partner}<Arrow/></Link></div></div></div></section>
  </main>
  <Footer/>
 </div>;
}
