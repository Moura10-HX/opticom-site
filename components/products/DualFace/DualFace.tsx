"use client";
import { useLocale, t, localizeHref, LocalizedLink } from "@/lib/i18n";

import Image from "next/image";
const Link = LocalizedLink;
import styles from "./DualFace.module.css";
import { DualFaceFilm } from "./DualFaceFilm";

const benefits = [
  { title: "Campos intermediário e de perto ampliados", text: "A distribuição da adição pelas duas superfícies favorece campos mais amplos tanto para telas quanto para leitura.", tag: "01" },
  { title: "Estabilidade visual", text: "O controle da distribuição de potência nas zonas laterais é projetado para reduzir a sensação de oscilação da imagem durante o movimento.", tag: "02" },
  { title: "Equilíbrio binocular", text: "A distribuição óptica busca favorecer a coordenação entre os dois olhos, especialmente na visão intermediária e próxima.", tag: "03" },
  { title: "Visão periférica maior", text: "A otimização do desenho interno busca compensar aberrações decorrentes do olhar oblíquo e reduzir o desfoque nas regiões de uso.", tag: "04" },
  { title: "Menor volume e curvas suavizadas", text: "A construção integrada possibilita reduzir o volume de material e suavizar as curvas em prescrições altas, favorecendo a estética sem abrir mão da qualidade visual.", tag: "05" },
];

function BrandMark() {
  const locale = useLocale();

  return <Image src="/products/hayamax/dualface-logo-transparente.svg" alt={t(locale,"DualFace — Tecnologia inovadora")}
    width={850} height={250} unoptimized sizes="(max-width: 760px) 88vw, 540px" className={styles.logo} />;
}

function Wave() {
  return <div className={styles.wave} aria-hidden="true"><Image src="/products/hayamax/dualface-onda-pontos.webp" alt="" fill sizes="100vw" className={styles.waveImage} /></div>;
}

export function DualFaceFeature() {
  const locale = useLocale();

  return <section className={styles.feature} aria-labelledby="dualface-feature">
    <div className={styles.featurePanel}>
      <Wave/>
      <div className={styles.featureBrand}><BrandMark/></div>
      <div>
        <span className={styles.eyebrow}>{t(locale,"LANÇAMENTO · JANEIRO DE 2027")}</span>
        <h2 id="dualface-feature">{t(locale,"Duas superfícies. Campos intermediário e de perto com design único.")}</h2>
        <p>{t(locale,"Lentes progressivas freeform com curvatura frontal variável e cálculo óptico da face interna, para ampliar os campos intermediário e de perto.")}</p>
        <Link className={styles.lightButton} href="/produtos/hayamax-dualface">{t(locale,"Conheça a DualFace ")}<span aria-hidden="true">→</span></Link>
      </div>
    </div>
  </section>;
}

export function DualFaceDetail() {
  const locale = useLocale();

  return <div className={styles.page}>
    <header className={styles.header}>
      <Link href="/" aria-label={t(locale,"Opticom - página inicial")}><Image src="/images/opticom-lab.svg" alt={t(locale,"Opticom Laboratório Óptico")} width={190} height={62} className={styles.opticom}/></Link>
      <Link href="/produtos#progressivas" className={styles.back}>{t(locale,"← Portfólio HayaMax")}</Link>
    </header>
    <main>
      <section className={styles.hero} aria-labelledby="dualface-title">
        <h1 className={styles.srOnly} id="dualface-title">HayaMax DualFace</h1>
        <DualFaceFilm/>
        <div className={styles.heroInner}>
          <div className={styles.heroIntro}>
            <div className={styles.heroBrand}>
              <span className={styles.eyebrow}><i/>{t(locale," LANÇAMENTO · JANEIRO DE 2027")}</span>
              <BrandMark/>
            </div>
            <div className={styles.heroText}>
              <h2>{t(locale,"Duas superfícies.")}<br/><span>{t(locale,"Uma nova perspectiva.")}</span></h2>
              <p>{t(locale,"A tecnologia DualFace combina uma base externa de curvatura variável, com potência dióptrica predefinida, à engenharia digital do desenho interno para otimizar e ampliar os campos visuais.")}</p>
            </div>
          </div>
          <div className={styles.heroBottom}>
            <div className={styles.heroStat}><strong>+30<small>%</small></strong><div><b>{t(locale,"de ganho, em média*")}</b><br/>{t(locale,"Campos intermediário e de perto")}</div></div>
            <div className={styles.heroAction}>
              <p>{t(locale,"Conheça a construção que integra as duas superfícies da lente progressiva freeform.")}</p>
              <Link href="#tecnologia-dualface" className={styles.lightButton}>{t(locale,"Explore a tecnologia ")}<span aria-hidden="true">↓</span></Link>
            </div>
          </div>
        </div>
      </section>
      <section id="tecnologia-dualface" className={styles.tech}>
        <div className={styles.wrap}>
          <span className={styles.label}>{t(locale,"O PRINCÍPIO DUALFACE")}</span>
          <h2>{t(locale,"A evolução começa na geometria da lente.")}</h2>
          <p className={styles.lead}>{t(locale,"A inovação da DualFace está na forma de construir a progressão. Em vez de concentrar toda a construção da adição na face interna, a tecnologia integra as duas superfícies: a base externa de curvatura variável possui potência dióptrica predefinida, e a engenharia digital desenvolve o desenho interno para otimizar e completar os campos visuais, permitindo que a parcela de adição construída na face interna seja menor, sem reduzir a adição prescrita e controlando as distorções oblíquas, que estão entre as principais causas de queixas na adaptação às lentes multifocais.")}</p>
          <div className={styles.twoCol}>
            <article className={styles.techCard}><span>{t(locale,"01 / GEOMETRIA")}</span><h3>{t(locale,"Base externa com potência dióptrica predefinida.")}</h3><p>{t(locale,"Com um design de curvatura variável por adição e curva base, a superfície frontal contribui gradualmente para a potência de perto. Em conjunto com a face interna, essa geometria favorece uma transição progressiva mais suave e o aproveitamento dos campos intermediário e de perto, otimizados em um design sofisticado e com menor incidência de distorções periféricas.")}</p></article>
            <article className={styles.techCard}><span>{t(locale,"02 / ENGENHARIA DIGITAL")}</span><h3>{t(locale,"Engenharia digital do desenho interno.")}</h3><p>{t(locale,"A engenharia digital desenvolve o desenho interno para otimizar e completar os campos visuais. Com uma parcela menor de adição a construir na face interna, cada ponto é calculado em harmonia com a superfície frontal. A distribuição da potência possibilita curvas mais suaves e menor volume de material, favorecendo a menor incidência do efeito refrativo da luz.")}</p></article>
          </div>
          <div className={styles.precision}>
            <div><span className={styles.label}>{t(locale,"TECNOLOGIA DUALFACE")}</span><h3>{t(locale,"Cada ponto importa.")}</h3><p>{t(locale,"A integração das duas superfícies permite distribuir a potência ao longo da progressão. O cálculo individual de cada região considera a prescrição e os parâmetros de uso, buscando maior aproveitamento visual sem comprometer a potência prescrita.")}</p></div>
            <ul className={styles.parameters}>
              <li><span>01</span>{t(locale," Prescrição e adição")}</li>
              <li><span>02</span>{t(locale," Medidas otimizadas")}</li>
              <li><span>03</span>{t(locale," Controle da potência periférica")}</li>
              <li><span>04</span>{t(locale," Equilíbrio entre as zonas de visão")}</li>
            </ul>
          </div>
        </div>
      </section>
      <section className={styles.experience} aria-labelledby="experience-title">
        <div className={styles.wrap}>
          <div className={styles.sectionHead}><div><span className={styles.eyebrow}>{t(locale,"EXPERIÊNCIA VISUAL")}</span><h2 id="experience-title">{t(locale,"Da engenharia à rotina.")}</h2></div><p>{t(locale,"Campos ampliados, curvas suavizadas e precisão digital, em uma proposta pensada para as exigências do cotidiano.")}</p></div>
          <div className={styles.benefitGrid}>{benefits.map((b)=><article className={styles.benefit} key={b.tag}><span>{b.tag}</span><h3>{t(locale,b.title)}</h3><p>{t(locale,b.text)}</p></article>)}</div>
          <p className={styles.note}>{t(locale,"* Média calculada por sistema de mapeamento digital das lentes, usando como comparação lentes freeform que não utilizam tecnologia de bloco parabólico.")}</p>
        </div>
      </section>
      <section className={styles.authenticity}>
        <div className={styles.wrap}>
          <div className={styles.authGrid}>
            <div><span className={styles.label}>{t(locale,"EXCLUSIVO EM CADA DETALHE")}</span><h2>{t(locale,"Autenticidade em cada detalhe.")}</h2><p>{t(locale,"Um produto premium, para consumidores exigentes e acostumados com lentes de alta tecnologia de marcas internacionais.")}</p><Link className={styles.darkButton} href="/contato">{t(locale,"Fale com seu consultor ")}<span aria-hidden="true">→</span></Link></div>
            <div className={styles.certificateVisual}><Image src="/products/hayamax/dualface-certificate.webp" alt={t(locale,"Identidade visual HayaMax DualFace, Tecnologia Inovadora")} width={1400} height={917} sizes="(max-width: 760px) 90vw, 540px" className={styles.certificate}/></div>
          </div>
        </div>
      </section>
      <section className={styles.cta}>
        <Wave/>
        <div className={styles.wrap}><span className={styles.eyebrow}>HAYAMAX DUALFACE</span><h2>{t(locale,"Ofereça tecnologia de ponta e surpreenda o seu cliente.")}</h2><p>{t(locale,"Consulte a Opticom e saia na frente com essa tecnologia no seu ponto de venda. Conheça as condições do programa de adaptação e a disponibilidade com seu consultor.")}</p><Link className={styles.lightButton} href="/contato">{t(locale,"Fale com a Opticom ")}<span aria-hidden="true">→</span></Link></div>
      </section>
    </main>
    <footer className={styles.footer}><Link href="/produtos#progressivas">{t(locale,"← Voltar ao portfólio HayaMax")}</Link><span>{t(locale,"Opticom Laboratório Óptico")}</span></footer>
  </div>;
}
