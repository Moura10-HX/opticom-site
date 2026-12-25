import Image from "next/image";
import Link from "next/link";
import styles from "./DualFace.module.css";

const benefits = [
  { title: "Campos intermediário e de perto ampliados", text: "A distribuição da adição pelas duas superfícies favorece campos mais amplos tanto para telas quanto para leitura.", tag: "01" },
  { title: "Estabilidade visual", text: "O controle da distribuição de potência nas zonas laterais é projetado para reduzir a sensação de oscilação da imagem durante o movimento.", tag: "02" },
  { title: "Equilíbrio binocular", text: "A distribuição óptica busca favorecer a coordenação entre os dois olhos, especialmente na visão intermediária e próxima.", tag: "03" },
  { title: "Visão periférica maior", text: "A otimização do desenho interno busca compensar aberrações decorrentes do olhar oblíquo e reduzir o desfoque nas regiões de uso.", tag: "04" },
  { title: "Menor volume e curvas suavizadas", text: "A construção integrada possibilita reduzir o volume de material e suavizar as curvas em prescrições altas, favorecendo a estética sem abrir mão da qualidade visual.", tag: "05" },
];

function BrandMark() {
  return <Image src="/products/hayamax/dualface-logo.webp" alt="DualFace — Tecnologia inovadora"
    width={850} height={250} sizes="(max-width: 760px) 88vw, 540px" className={styles.logo} />;
}

function LensDiagram() {
  return <figure className={styles.diagram}>
    <Image src="/products/hayamax/dualface-malha-optica.webp" alt="Ilustração da face externa variável e da face interna compensada para controle das distorções, representadas por uma malha luminosa de pontos de cálculo." width={760} height={580} sizes="(max-width: 760px) 92vw, 50vw" className={styles.lensArt} priority />
    <figcaption className={styles.diagramCaption}>
      <div className={styles.diagramLegend}><span><b>01</b> FACE EXTERNA VARIÁVEL</span><span><b>02</b> FACE INTERNA COMPENSADA PARA CONTROLE DAS DISTORÇÕES</span></div>
      <div className={styles.diagramEngineering}>DESIGN GEOMÉTRICO + CÁLCULO DIGITAL FREEFORM</div>
      <span>Ilustração conceitual · sem escala</span>
    </figcaption>
  </figure>;
}

function Wave() {
  return <div className={styles.wave} aria-hidden="true"><Image src="/products/hayamax/dualface-onda-pontos.webp" alt="" fill sizes="100vw" className={styles.waveImage} /></div>;
}

export function DualFaceFeature() {
  return <section className={styles.feature} aria-labelledby="dualface-feature">
    <div className={styles.featurePanel}>
      <Wave/>
      <div className={styles.featureBrand}><BrandMark/></div>
      <div>
        <span className={styles.eyebrow}>LANÇAMENTO · JANEIRO DE 2027</span>
        <h2 id="dualface-feature">Duas superfícies. Campos intermediário e de perto com design único.</h2>
        <p>Lentes progressivas freeform com curvatura frontal variável e cálculo óptico da face interna, para ampliar os campos intermediário e de perto.</p>
        <Link className={styles.lightButton} href="/produtos/hayamax-dualface">Conheça a DualFace <span aria-hidden="true">→</span></Link>
      </div>
    </div>
  </section>;
}

export function DualFaceDetail() {
  return <div className={styles.page}>
    <header className={styles.header}>
      <Link href="/" aria-label="Opticom - página inicial"><Image src="/images/opticom-lab.svg" alt="Opticom Laboratório Óptico" width={190} height={62} className={styles.opticom}/></Link>
      <Link href="/produtos#progressivas" className={styles.back}>← Portfólio HayaMax</Link>
    </header>
    <main>
      <section className={styles.hero} aria-labelledby="dualface-title">
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <span className={styles.eyebrow}><i/> LANÇAMENTO · JANEIRO DE 2027</span>
            <h1 className={styles.srOnly} id="dualface-title">HayaMax DualFace</h1>
            <BrandMark/>
            <h2>Duas superfícies.<br/><span>Campos intermediário e de perto com design único.</span></h2>
            <p>A tecnologia DualFace integra a curvatura frontal variável ao cálculo óptico da face interna para ampliar os campos intermediário e de perto das lentes progressivas freeform.</p>
            <div className={styles.heroStat}><strong>30<small>%</small></strong><div><b>de ganho, em média*</b><br/>Campos intermediário e de perto</div></div>
            <Link href="#tecnologia-dualface" className={styles.lightButton}>Explore a tecnologia <span aria-hidden="true">↓</span></Link>
          </div>
          <LensDiagram/>
        </div>
        <div className={styles.heroFooter}><span>DUALFACE, TECNOLOGIA E ENGENHARIA ÓPTICA</span><span>01 / CÁLCULO PONTO A PONTO</span></div>
      </section>
      <section id="tecnologia-dualface" className={styles.tech}>
        <div className={styles.wrap}>
          <span className={styles.label}>O PRINCÍPIO DUALFACE</span>
          <h2>A evolução começa na geometria da lente.</h2>
          <p className={styles.lead}>A inovação da DualFace está na forma de construir a progressão. Em vez de concentrar toda a construção da adição na face interna, a tecnologia integra as duas superfícies: a curvatura frontal variável contribui para a potência de perto otimizada, permitindo que a parcela de adição construída na face interna seja menor, sem reduzir a adição prescrita e controlando as distorções oblíquas, que estão entre as principais causas de queixas na adaptação às lentes multifocais.</p>
          <div className={styles.twoCol}>
            <article className={styles.techCard}><span>01 / GEOMETRIA</span><h3>Curvatura frontal variável por adição e curva base.</h3><p>A superfície frontal contribui gradualmente para a potência de perto. Em conjunto com a face interna, essa geometria favorece uma transição progressiva mais suave e o aproveitamento dos campos intermediário e de perto, otimizados em um design sofisticado e com menor incidência de distorções periféricas.</p></article>
            <article className={styles.techCard}><span>02 / ENGENHARIA DIGITAL</span><h3>Cálculo digital que une as duas superfícies.</h3><p>Com uma parcela menor de adição a construir na face interna, cada ponto é calculado em harmonia com a superfície frontal. A distribuição da potência possibilita curvas mais suaves e menor volume de material, favorecendo a menor incidência do efeito refrativo da luz.</p></article>
          </div>
          <div className={styles.precision}>
            <div><span className={styles.label}>TECNOLOGIA DUALFACE</span><h3>Cada ponto importa.</h3><p>A integração das duas superfícies permite distribuir a potência ao longo da progressão. O cálculo individual de cada região considera a prescrição e os parâmetros de uso, buscando maior aproveitamento visual sem comprometer a potência prescrita.</p></div>
            <ul className={styles.parameters}>
              <li><span>01</span> Prescrição e adição</li>
              <li><span>02</span> Medidas otimizadas</li>
              <li><span>03</span> Controle da potência periférica</li>
              <li><span>04</span> Equilíbrio entre as zonas de visão</li>
            </ul>
          </div>
        </div>
      </section>
      <section className={styles.experience} aria-labelledby="experience-title">
        <div className={styles.wrap}>
          <div className={styles.sectionHead}><div><span className={styles.eyebrow}>EXPERIÊNCIA VISUAL</span><h2 id="experience-title">Da engenharia à rotina.</h2></div><p>Campos ampliados, curvas suavizadas e precisão digital, em uma proposta pensada para as exigências do cotidiano.</p></div>
          <div className={styles.benefitGrid}>{benefits.map((b)=><article className={styles.benefit} key={b.tag}><span>{b.tag}</span><h3>{b.title}</h3><p>{b.text}</p></article>)}</div>
          <p className={styles.note}>* Média calculada por sistema de mapeamento digital das lentes, usando como comparação lentes freeform que não utilizam tecnologia de bloco parabólico.</p>
        </div>
      </section>
      <section className={styles.authenticity}>
        <div className={styles.wrap}>
          <div className={styles.authGrid}>
            <div><span className={styles.label}>EXCLUSIVO EM CADA DETALHE</span><h2>Autenticidade em cada detalhe.</h2><p>Um produto premium, para consumidores exigentes e acostumados com lentes de alta tecnologia de marcas internacionais.</p><Link className={styles.darkButton} href="/contato">Fale com seu consultor <span aria-hidden="true">→</span></Link></div>
            <div className={styles.certificateVisual}><Image src="/products/hayamax/dualface-certificate.webp" alt="Identidade visual HayaMax DualFace, Tecnologia Inovadora" width={1400} height={917} sizes="(max-width: 760px) 90vw, 540px" className={styles.certificate}/></div>
          </div>
        </div>
      </section>
      <section className={styles.cta}>
        <Wave/>
        <div className={styles.wrap}><span className={styles.eyebrow}>HAYAMAX DUALFACE</span><h2>Ofereça as lentes HayaMax DualFace e conquiste o consumidor com o programa de adaptação garantida.</h2><p>Consulte a Opticom e saia na frente com essa tecnologia no seu ponto de venda. Conheça as condições do programa de adaptação e a disponibilidade com seu consultor.</p><Link className={styles.lightButton} href="/contato">Fale com a Opticom <span aria-hidden="true">→</span></Link></div>
      </section>
    </main>
    <footer className={styles.footer}><Link href="/produtos#progressivas">← Voltar ao portfólio HayaMax</Link><span>Opticom Laboratório Óptico</span></footer>
  </div>;
}
