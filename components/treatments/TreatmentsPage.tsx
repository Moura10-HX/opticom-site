"use client";

import Image from "next/image";
import { useId, useState, type CSSProperties } from "react";
import { Header, Footer } from "@/components/Opticom";
import { LocalizedLink as Link, useLocale } from "@/lib/i18n";
import styles from "./TreatmentsPage.module.css";

const finishes = [
  { id: "verde", label: "Verde", color: "#50b89c", highlight: "#b3f1d4", swatch: "#4b9586" },
  { id: "azul", label: "Azul", color: "#729cf0", highlight: "#c4dcff", swatch: "#4775c2" },
  { id: "gold", label: "Gold", color: "#d6b05c", highlight: "#fff1b3", swatch: "#bfa650" },
  { id: "rosa", label: "Rosa", color: "#d783b7", highlight: "#ffd0e7", swatch: "#b65e95" },
] as const;
type Finish = (typeof finishes)[number];

function Arrow({ down = false }: { down?: boolean }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={down ? { transform: "rotate(90deg)" } : undefined}><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

/* A conceptual studio rendering: clear optical material and a restrained
   residual-color reflection. Not a measured optical simulation. */
function LensArt({ finish, miniature = false, hydrophobic = false }: { finish: Finish; miniature?: boolean; hydrophobic?: boolean }) {
  const uid = useId().replaceAll(":", "").replaceAll("_", "");
  const ref = (name: string) => `url(#${uid}-${name})`;
  const id = (name: string) => `${uid}-${name}`;
  return (
    <svg className={miniature ? styles.miniLens : styles.lensArt} viewBox="0 0 640 480" fill="none" aria-hidden="true" focusable="false"
      style={{ "--residual": finish.color, "--residual-light": finish.highlight } as CSSProperties}>
      <defs>
        <radialGradient id={id("halo")}>
          <stop offset="0" stopColor={finish.color} stopOpacity=".09"/>
          <stop offset=".55" stopColor="#356ba9" stopOpacity=".13"/>
          <stop offset="1" stopColor="#356ba9" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id={id("glass")} cx="40%" cy="38%" r="68%">
          <stop offset="0" stopColor="#d7eeff" stopOpacity=".035"/>
          <stop offset=".58" stopColor="#9ab4d5" stopOpacity=".065"/>
          <stop offset=".82" stopColor="#a1c7e8" stopOpacity=".13"/>
          <stop offset="1" stopColor="#e8f6ff" stopOpacity=".30"/>
        </radialGradient>
        <linearGradient id={id("edge")} x1="9%" y1="6%" x2="94%" y2="85%">
          <stop offset="0" stopColor="#effbff" stopOpacity=".98"/>
          <stop offset=".28" stopColor="#93bce3" stopOpacity=".38"/>
          <stop offset=".52" stopColor={finish.highlight} stopOpacity=".84"/>
          <stop offset=".78" stopColor="#a1c8f2" stopOpacity=".28"/>
          <stop offset="1" stopColor="#ecf7ff" stopOpacity=".85"/>
        </linearGradient>
        <linearGradient id={id("residual")} x1="10%" y1="0%" x2="100%" y2="100%">
          <stop offset="0" stopColor={finish.highlight} stopOpacity=".12"/>
          <stop offset=".39" stopColor={finish.color} stopOpacity=".68"/>
          <stop offset=".67" stopColor={finish.highlight} stopOpacity=".15"/>
          <stop offset="1" stopColor={finish.color} stopOpacity="0"/>
        </linearGradient>
        <linearGradient id={id("softbox")} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0" stopColor="#fff" stopOpacity=".68"/>
          <stop offset=".48" stopColor="#d9e9ff" stopOpacity=".10"/>
          <stop offset="1" stopColor="#d9e9ff" stopOpacity="0"/>
        </linearGradient>
        <radialGradient id={id("floor")}>
          <stop offset="0" stopColor={finish.color} stopOpacity=".25"/>
          <stop offset="1" stopColor={finish.color} stopOpacity="0"/>
        </radialGradient>
        <filter id={id("blur")}><feGaussianBlur stdDeviation="9"/></filter>
        <filter id={id("edgeGlow")}><feGaussianBlur stdDeviation="3"/></filter>
        <radialGradient id={id("bead")} cx="30%" cy="22%" r="88%">
          <stop offset="0" stopColor="#f4fbff" stopOpacity=".76"/>
          <stop offset=".20" stopColor="#99c9f0" stopOpacity=".22"/>
          <stop offset=".56" stopColor="#132c49" stopOpacity=".17"/>
          <stop offset=".83" stopColor="#4b80b3" stopOpacity=".48"/>
          <stop offset="1" stopColor="#c7e8ff" stopOpacity=".76"/>
        </radialGradient>
        <linearGradient id={id("beadEdge")} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0" stopColor="#f4fbff" stopOpacity=".85"/>
          <stop offset=".45" stopColor="#91b2d7" stopOpacity=".22"/>
          <stop offset="1" stopColor="#e5f3ff" stopOpacity=".75"/>
        </linearGradient>
        <filter id={id("beadShadow")}><feGaussianBlur stdDeviation="1.5"/></filter>
        <clipPath id={id("front")}><ellipse cx="319" cy="229" rx="159" ry="185"/></clipPath>
      </defs>
      <ellipse cx="320" cy="235" rx="284" ry="224" fill={ref("halo")}/>
      <ellipse cx="320" cy="431" rx="207" ry="30" fill={ref("floor")}/>
      {/* Optical bench references are illustrative; no scale or measurement implied. */}
      {!miniature && <g stroke="#81a7cf" strokeOpacity=".12">
        <circle cx="320" cy="228" r="224" strokeDasharray="2 10"/>
        <path d="M96 228h26m396 0h26M320 4v23m0 402v23"/>
        <circle cx="320" cy="228" r="210" strokeOpacity=".07"/>
      </g>}
      <g transform="rotate(-22 320 229)">
        {/* Rear edge and the narrow polished bevel, keeping the material clear. */}
        <ellipse cx="329" cy="235" rx="159" ry="185" stroke="#9ac3e8" strokeOpacity=".30" strokeWidth="2.5" fill="#8eb6de" fillOpacity=".028"/>
        <path d="M319 44 C408 44 478 127 478 229 S408 414 319 414" stroke="#a6c6e6" strokeOpacity=".19" strokeWidth="12"/>
        <ellipse cx="319" cy="229" rx="159" ry="185" fill={ref("glass")} stroke={ref("edge")} strokeWidth="2.2"/>
        <ellipse cx="319" cy="229" rx="155" ry="181" stroke="#d8edff" strokeOpacity=".16" strokeWidth="1"/>
        <g clipPath={ref("front")}>
          {/* Studio reflections are intentionally subtle: the color is residual,
              not a tinted spectacle lens. */}
          <path d="M173 202 C194 99 244 53 311 42 C271 72 222 152 204 238 Z" fill={ref("softbox")} filter={ref("blur")}/>
          <path d="M215 63 C244 45 276 37 297 51 C272 86 239 134 220 180 C208 159 207 121 215 63 Z" fill={ref("residual")} filter={ref("blur")}/>
          <path d="M453 103 C490 186 491 276 436 348" stroke={finish.color} strokeOpacity=".23" strokeWidth="15" strokeLinecap="round" filter={ref("blur")}/>
          <path d="M188 162 C198 101 238 65 284 51" stroke="#edf8ff" strokeOpacity=".68" strokeWidth="2.7" strokeLinecap="round"/>
          <path d="M350 410 C404 394 447 352 470 288" stroke={finish.highlight} strokeOpacity=".50" strokeWidth="2.3" strokeLinecap="round"/>
          <path d="M177 276 C183 327 210 363 252 393" stroke="#afcce8" strokeOpacity=".22" strokeWidth="2" strokeLinecap="round"/>
          {hydrophobic && [
            [276,104,9],[335,101,14],[384,133,8],[237,163,15],[298,174,21],[367,190,13],[419,207,9],
            [261,235,11],[332,257,24],[397,266,16],[227,285,8],[279,317,17],[349,340,10],[384,317,7],
            [300,131,6],[315,216,7],[371,236,5],[236,211,6]
          ].map(([x,y,r],index)=> <g key={index} transform={`translate(${x} ${y}) rotate(${(index%5-2)*11})`}>
            <ellipse cx={r*.07} cy={r*.16} rx={r*.99} ry={r*.82} fill="#020b19" fillOpacity=".55" filter={ref("beadShadow")}/>
            <path d={`M ${-r} 0 C ${-r*1.02} ${-r*.55}, ${-r*.53} ${-r*.98}, 0 ${-r*.98} C ${r*.63} ${-r*.98}, ${r*1.03} ${-r*.47}, ${r} 0 C ${r*.96} ${r*.65}, ${r*.45} ${r*.92}, 0 ${r*.92} C ${-r*.62} ${r*.91}, ${-r} ${r*.53}, ${-r} 0 Z`} fill={ref("bead")} stroke={ref("beadEdge")} strokeWidth="1.1"/>
            <path d={`M ${-r*.65} ${-r*.18} Q ${-r*.61} ${-r*.70} ${-r*.13} ${-r*.73}`} stroke="#fff" strokeOpacity=".78" strokeWidth={Math.max(1,r*.09)} strokeLinecap="round" fill="none"/>
            <ellipse cx={-r*.33} cy={-r*.43} rx={r*.13} ry={r*.20} fill="#fff" fillOpacity=".72" transform={`rotate(25 ${-r*.33} ${-r*.43})`}/>
            <path d={`M ${r*.17} ${r*.73} Q ${r*.63} ${r*.61} ${r*.74} ${r*.18}`} stroke="#cfeaff" strokeOpacity=".48" strokeWidth=".8" strokeLinecap="round" fill="none"/>
          </g>)}
        </g>
        <path d="M207 86C240 56 272 44 313 44" stroke={finish.highlight} strokeOpacity=".48" strokeWidth="4.5" strokeLinecap="round" filter={ref("edgeGlow")}/>
        <path d="M427 369 C455 338 472 296 477 252" stroke="#f2f9ff" strokeOpacity=".53" strokeWidth="1.6" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

/* Conceptual visualization of individual water beads on the coated lens.
   It does not represent measured contact angles or a tested droplet pattern. */
function HydroFigure({ es }: { es: boolean }) {
  return (
    <figure className={styles.layersFigure}>
      <LensArt finish={finishes[1]} hydrophobic/>
      <figcaption>{es ? "Representación ilustrativa del efecto de la superficie superhidrofóbica." : "Representação ilustrativa do efeito da superfície super-hidrofóbica."}</figcaption>
    </figure>
  );
}
const standardTreatments = [
  { id:"start", name:"Start", finish:finishes[0], pt:"Antirreflexo de entrada.", es:"Antirreflejo de entrada.", ptDetail:"Opção de entrada da linha de tratamentos Opticom, com residual verde.", esDetail:"Opción de entrada de la línea de tratamientos Opticom, con residual verde." },
  { id:"safe", name:"Safe", finish:finishes[0], pt:"Evolução em camadas.", es:"Evolución en capas.", ptDetail:"Estrutura de camadas superior à do Start, com residual verde.", esDetail:"Estructura de capas superior a la de Start, con residual verde." },
  { id:"sky", name:"Sky", finish:finishes[1], pt:"Residual azul.", es:"Residual azul.", ptDetail:"Tratamento antirreflexo com acabamento residual azul.", esDetail:"Tratamiento antirreflejo con acabado residual azul." },
] as const;

export default function TreatmentsPage() {
  const es = useLocale() === "es";
  const [selected, setSelected] = useState<Finish>(finishes[0]);
  const pick = (finish: Finish) => setSelected(finish);
  const vars = { "--residual": selected.color, "--residual-light": selected.highlight } as CSSProperties;
  return (
    <div className={styles.page}>
      <Header treatmentsPage launchHeader />
      <main>
        <div className={styles.premiumCanvas}>
        <section id="premium" className={styles.opening} aria-labelledby="treatment-title" style={vars}>
          <div className={styles.wrap}>
            <nav className={styles.breadcrumb} aria-label={es ? "Ruta de navegación" : "Caminho de navegação"}>
              <Link href="/">{es ? "Inicio" : "Home"}</Link><span aria-hidden="true">/</span><span>{es ? "Tratamientos" : "Tratamentos"}</span>
            </nav>
            <div className={styles.heroGrid}>
              <div className={styles.copy}>
                <span className={styles.eyebrow}><i aria-hidden="true"/>{es ? "EXCLUSIVO · HAYAMAX FREEFORM" : "EXCLUSIVO · HAYAMAX FREEFORM"}</span>
                <h1 id="treatment-title">{es ? "Antirreflejo" : "Antirreflexo"} <span>Premium.</span></h1>
                <p className={styles.lead}>{es ? "Protección superior. Cuatro colores residuales." : "Proteção superior. Quatro cores residuais."}</p>
                <p className={styles.description}>{es ? "Transparencia superior y alta resistencia a rayaduras y limpiezas frecuentes, con una construcción multicapa." : "Transparência superior e alta resistência a riscos e a limpezas frequentes, com uma construção multicamadas."}</p>
                <div className={styles.heroSpecs} aria-label={es ? "Características del Premium" : "Características do Premium"}>
                  <div className={styles.hydroSpec}>
                    <svg width="31" height="36" viewBox="0 0 32 40" fill="none" aria-hidden="true"><path d="M16 3C12 11 4 19 4 26a12 12 0 0 0 24 0c0-7-8-15-12-23Z" stroke="currentColor" strokeWidth="1.6"/><path d="M10 26a6 6 0 0 0 5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                    <strong>{es ? "Superhidrofóbico" : "Super-hidrofóbico"}</strong>
                  </div>
                  <div><strong>12</strong><span><Link href="#garantia-premium" className={styles.warrantyLink} aria-label={es ? "12 meses de garantía: ver condiciones" : "12 meses de garantia: ver condições"}>{es ? "meses de garantía" : "meses de garantia"}<sup>*</sup></Link></span></div>
                </div>
                <div className={styles.heroActions}>
                  <Link href="#tecnologia-premium" className={styles.action}>{es ? "Conozca la tecnología" : "Conheça a tecnologia"}<Arrow down/></Link>
                  <Link href="#cores-premium" className={styles.secondaryAction}>{es ? "Ver los colores" : "Ver as cores"}<Arrow down/></Link>
                </div>
              </div>

              <div id="demonstrador-premium" className={styles.demonstrator}>
                <div className={styles.stageTop}>
                  <span className={styles.stageCaption}><i aria-hidden="true"/>{es ? "DEMOSTRADOR DE COLORES" : "DEMONSTRADOR DE CORES"}</span>
                </div>
                <div className={styles.lensStage}>
                  <LensArt finish={selected}/>
                  <div className={styles.lensLabel} aria-live="polite">
                    <span>{es ? "COLOR RESIDUAL" : "COR RESIDUAL"}</span>
                    <strong>{selected.label}</strong>
                  </div>
                </div>
                <div className={styles.selector} aria-label={es ? "Seleccionar color residual" : "Selecionar cor residual"}>
                  {finishes.map(f => <button key={f.id} type="button" aria-pressed={selected.id===f.id} className={styles.selectorButton} onClick={()=>pick(f)} style={{"--swatch":f.swatch,"--glow":f.highlight} as CSSProperties}>
                    <span className={styles.swatch} aria-hidden="true"/><span>{f.label}</span>
                  </button>)}
                </div>
                <p className={styles.note}>{es ? "Representación ilustrativa. El reflejo varía según la iluminación y el ángulo." : "Representação ilustrativa. O reflexo varia conforme a iluminação e o ângulo."}</p>
              </div>
            </div>
          </div>
          <div className={styles.wave} aria-hidden="true"/>
        </section>

        <section id="tecnologia-premium" className={styles.technology} aria-labelledby="technology-title">
          <div className={styles.wrap}>
            <div className={styles.technologyGrid}>
              <HydroFigure es={es}/>
              <div className={styles.technologyCopy}>
                <span className={styles.goldEyebrow}>{es ? "INGENIERÍA DEL TRATAMIENTO" : "ENGENHARIA DO TRATAMENTO"}</span>
                <h2 id="technology-title">{es ? "Antirreflejo" : "Antirreflexo"}<br/><strong>{es ? "superhidrofóbico." : "super-hidrofóbico."}</strong></h2>
                <p>{es ? "Superior al antirreflejo convencional, su construcción de 16 capas reúne capas antirrayas, antirreflejo y superhidrofóbicas, con transparencia superior para las lentes HayaMax Freeform." : "Superior ao antirreflexo convencional, sua construção de 16 camadas reúne camadas antirrisco, antirreflexo e super-hidrofóbicas, com transparência superior para as lentes HayaMax Freeform."}</p>
                <div className={styles.benefitList}>
                  <div><span aria-hidden="true">◇</span><div><h3>{es ? "Resistencia a rayaduras" : "Resistência a riscos"}</h3><p>{es ? "Capas antirrayas para una mayor resistencia." : "Camadas antirrisco para maior resistência."}</p></div></div>
                  <div><span aria-hidden="true">◇</span><div><h3>{es ? "Superhidrofobicidad" : "Super-hidrofobicidade"}</h3><p>{es ? "Capas superhidrofóbicas y alta resistencia a limpiezas frecuentes." : "Camadas super-hidrofóbicas e alta resistência a limpezas frequentes."}</p></div></div>
                  <div><span aria-hidden="true">◇</span><div><h3>{es ? "Transparencia superior" : "Transparência superior"}</h3><p>{es ? "Capas antirreflejo que reducen los reflejos y realzan la transparencia de las lentes." : "Camadas antirreflexo que reduzem os reflexos e valorizam a transparência das lentes."}</p></div></div>
                  <div id="garantia-premium"><span aria-hidden="true">◇</span><div><h3>{es ? "12 meses de garantía" : "12 meses de garantia"}</h3><p>{es ? "Contra defectos de fabricación. No cubre daños causados por un uso inadecuado durante la limpieza." : "Contra defeitos de fabricação. Não cobre danos decorrentes de uso inadequado durante a limpeza."}</p></div></div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="processo-antirreflexo" className={styles.processSection} aria-labelledby="process-title">
          <div className={styles.wrap}>
            <div className={styles.processGrid}>
              <figure className={styles.processFigure}>
                <Image src="/products/hayamax/calota-porta-lentes-antirreflexo.webp" width={1536} height={1024} sizes="(max-width: 800px) 95vw, 60vw" className={styles.processImage} unoptimized alt={es ? "Ilustración de una cúpula metálica portalentes con lentes ópticas transparentes posicionadas para el recubrimiento antirreflejo." : "Ilustração de uma calota metálica porta-lentes com lentes ópticas transparentes posicionadas para a aplicação do antirreflexo."}/>
                <figcaption>{es ? "Imagen ilustrativa." : "Imagem ilustrativa."}</figcaption>
              </figure>
              <div className={styles.processCopy}>
                <span className={styles.goldEyebrow}>{es ? "PROCESO DE APLICACIÓN" : "PROCESSO DE APLICAÇÃO"}</span>
                <h2 id="process-title">{es ? "Tecnología en" : "Tecnologia em"} <strong>{es ? "cada etapa del proceso." : "cada etapa do processo."}</strong></h2>
              </div>
            </div>
          </div>
        </section>
        </div>

        <section id="cores-premium" className={styles.collection} aria-labelledby="collection-title">
          <div className={styles.wrap}>
            <div className={styles.collectionHeading}>
              <div>
                <span className={styles.lightEyebrow}>{es ? "COLECCIÓN PREMIUM" : "COLEÇÃO PREMIUM"}</span>
                <h2 id="collection-title">{es ? "Cuatro colores." : "Quatro cores."} <strong>{es ? "Una identidad." : "Uma identidade."}</strong></h2>
                <p className={styles.collectionSub}>{es ? "Las cuatro versiones Premium se aplican exclusivamente a las lentes HayaMax Freeform." : "As quatro versões Premium são aplicadas exclusivamente nas lentes HayaMax Freeform."}</p>
              </div>
              <Image src="/brands/hayamax.png" alt="HayaMax Lentes Digitais" width={200} height={45} className={styles.hayamax}/>
            </div>
            <div className={styles.colorGrid}>
              {finishes.map(f=> <article className={styles.colorCard} key={f.id} style={{"--residual":f.color,"--swatch":f.swatch} as CSSProperties}>
                <div className={styles.cardVisual}><LensArt finish={f} miniature/></div>
                <div className={styles.cardCopy}>
                  <div><span>{es ? "RESIDUAL" : "RESIDUAL"}</span><h3>{f.label}</h3></div>
                  <button type="button" className={styles.viewColor} aria-label={es ? `Visualizar color ${f.label}` : `Visualizar cor ${f.label}`} onClick={()=>{ pick(f);document.getElementById("demonstrador-premium")?.scrollIntoView({block:"start"}); }}><Arrow/></button>
                </div>
              </article>)}
            </div>
          </div>
        </section>

        <section id="material-de-balcao" className={styles.counterSection} aria-labelledby="counter-title">
          <div className={styles.wrap}>
            <div className={styles.counterPanel}>
              <figure className={styles.counterVisual}>
                <Image src="/products/hayamax/antirreflexo-premium-demonstrador.webp" alt={es ? "Expositor HayaMax Antirreflejo Premium con cuatro lentes transparentes de reflejos verde, azul, Gold y rosa." : "Expositor HayaMax Antirreflexo Premium com quatro lentes transparentes de residuais verde, azul, Gold e rosa."} width={1536} height={1024} sizes="(max-width: 800px) 90vw, 50vw" className={styles.counterImage} unoptimized/>
              </figure>
              <div className={styles.counterCopy}>
                <span className={styles.lightEyebrow}>{es ? "MATERIAL DE MOSTRADOR · HAYAMAX" : "MATERIAL DE BALCÃO · HAYAMAX"}</span>
                <h2 id="counter-title">{es ? "Transforme la demostración" : "Transforme a demonstração"} <strong>{es ? "en una oportunidad de venta." : "em uma oportunidade de venda."}</strong></h2>
                <p>{es ? "Presente las cuatro opciones del Antirreflejo Premium con el expositor HayaMax. Permita a sus clientes visualizar y comparar los colores residuales y elegir con más confianza." : "Apresente as quatro opções do Antirreflexo Premium com o demonstrador HayaMax. Permita que seus clientes visualizem, comparem os residuais e escolham com mais confiança."}</p>
                <Link href="/contato" className={styles.contactAction}>{es ? "Solicite su material al asesor Opticom" : "Solicite o seu com seu consultor Opticom"}<Arrow/></Link>
              </div>
            </div>
          </div>
        </section>

        <section id="outros-tratamentos" className={styles.standardSection} aria-labelledby="standard-title">
          <div className={styles.wrap}>
            <div className={styles.standardHeading}>
              <div>
                <span className={styles.lightEyebrow}>{es ? "DEMÁS LENTES OPTICOM" : "DEMAIS LENTES OPTICOM"}</span>
                <h2 id="standard-title">{es ? "Tratamientos para" : "Tratamentos para"} <strong>{es ? "otras necesidades." : "outras necessidades."}</strong></h2>
              </div>
              <p>{es ? "Conozca las opciones antirreflejo disponibles para las demás lentes producidas por Opticom." : "Conheça as opções de antirreflexo para as demais lentes produzidas pela Opticom."}</p>
            </div>
            <div className={styles.standardGrid}>
              {standardTreatments.map(item=><article id={item.id} key={item.id} className={styles.standardCard} style={{"--residual":item.finish.color,"--swatch":item.finish.swatch} as CSSProperties}>
                <div className={styles.standardVisual}><LensArt finish={item.finish} miniature/></div>
                <div className={styles.standardCopy}>
                  <span className={styles.standardResidual}><i aria-hidden="true"/>{es ? "RESIDUAL" : "RESIDUAL"} {item.finish.label.toUpperCase()}</span>
                  <h3>{item.name}</h3>
                  <strong>{es ? item.es : item.pt}</strong>
                  <p>{es ? item.esDetail : item.ptDetail}</p>
                </div>
              </article>)}
            </div>
            <div className={styles.contactRail}>
              <div><span>{es ? "TRATAMIENTOS OPTICOM" : "TRATAMENTOS OPTICOM"}</span><h3>{es ? "Conozca las opciones con su consultor Opticom." : "Conheça todas as opções com seu consultor Opticom."}</h3></div>
              <Link href="/contato" className={styles.contactAction}>{es ? "Hablar con Opticom" : "Fale com a Opticom"}<Arrow/></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
