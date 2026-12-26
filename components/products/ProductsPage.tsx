"use client";
import { Header } from "@/components/Opticom";
import { useLocale, t, localizeHref, LocalizedLink } from "@/lib/i18n";

import Image from "next/image";
const Link = LocalizedLink;
import styles from "./ProductsPage.module.css";

/* =========================================================
   TIPOS
   ========================================================= */

type ProgressiveProduct = {
  name: string;
  description: string;
  variant: string;
  image: string;
  slug: string;
  featured?: boolean;
};

type SolutionProduct = {
  name: string;
  description: string;
  variant: string;
  image: string;
  slug: string;
};

/* =========================================================
   ÍCONES
   ========================================================= */

function ChevronDownIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m7 9 5 5 5-5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="7.5"
        r="3.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M5.5 20c.55-4.15 2.72-6.25 6.5-6.25s5.95 2.1 6.5 6.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 12h14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="m14 6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M24 4 39 10v11c0 10-6 18-15 23C15 39 9 31 9 21V10L24 4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="m17 23 5 5 10-11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TechnologyIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        r="11"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="24"
        cy="24"
        r="3.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M24 3v10M24 35v10M3 24h10M35 24h10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function QualityIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m24 5 5 5 7-1 2 7 6 4-4 6 1 7-7 2-4 6-6-4-6 4-4-6-7-2 1-7-4-6 6-4 2-7 7 1 5-5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="m18 24 4 4 8-9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 12h24v23H5V12Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M29 20h8l6 7v8H29V20Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle
        cx="14"
        cy="36"
        r="4"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="36"
        cy="36"
        r="4"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <circle
        cx="12"
        cy="12"
        r="4"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <circle
        cx="17.4"
        cy="6.8"
        r="1"
        fill="currentColor"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M13.7 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H17V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.4V11H7.5v3h2.8v8h3.4Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M5.2 7.8A2.2 2.2 0 1 0 5.2 3.4a2.2 2.2 0 0 0 0 4.4ZM3.4 9.5H7V21H3.4V9.5ZM9.2 9.5h3.5v1.6h.1c.5-.9 1.7-2 3.6-2 3.8 0 4.5 2.5 4.5 5.8V21h-3.6v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21H9.8V9.5h-.6Z" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M21.5 7.1a3 3 0 0 0-2.1-2.1C17.5 4.5 12 4.5 12 4.5S6.5 4.5 4.6 5A3 3 0 0 0 2.5 7.1 31 31 0 0 0 2 12a31 31 0 0 0 .5 4.9A3 3 0 0 0 4.6 19c1.9.5 7.4.5 7.4.5s5.5 0 7.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 22 12a31 31 0 0 0-.5-4.9ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z" />
    </svg>
  );
}

/* =========================================================
   DADOS DOS PRODUTOS
   ========================================================= */

const progressiveProducts: ProgressiveProduct[] = [
  {
    name: "HayaMax Light",
    description:
      "Uma solução progressiva da família HayaMax desenvolvida para integrar tecnologia, conforto e qualidade visual.",
    variant: "light",
    slug: "hayamax-light",
    image: "/products/hayamax/hayamax-light.webp",
  },
  {
    name: "HayaMax HD",
    description:
      "Uma solução progressiva da família HayaMax desenvolvida para oferecer tecnologia, precisão e qualidade visual.",
    variant: "hd",
    slug: "hayamax-hd",
    image: "/products/hayamax/hayamax-hd.webp",
  },
  {
    name: "HayaMax HD Plus",
    description:
      "Tecnologia progressiva HayaMax para uma experiência visual de alto desempenho e precisão.",
    variant: "hdPlus",
    slug: "hayamax-hd-plus",
    image: "/products/hayamax/hayamax-hd-plus.webp",
  },
  {
    name: "HayaMax Identity",
    description:
      "Uma solução da linha progressiva HayaMax criada para valorizar uma experiência visual mais personalizada.",
    variant: "identity",
    slug: "hayamax-identity",
    image: "/products/hayamax/hayamax-identity.webp",
  },
  {
    name: "HayaMax Premium",
    description:
      "Uma solução progressiva da família HayaMax posicionada para quem busca tecnologia e performance visual.",
    variant: "premium",
    slug: "hayamax-premium",
    image: "/products/hayamax/hayamax-premium.webp",
  },
];

const solutionProducts: SolutionProduct[] = [
  {
    name: "HayaMax Work",
    description:
      "Uma solução HayaMax desenvolvida para necessidades visuais específicas da rotina e das atividades do dia a dia.",
    variant: "work",
    slug: "hayamax-work",
    image: "/products/hayamax/hayamax-work-horizontal.webp",
  },
  {
    name: "HayaMax Easy Read",
    description:
      "Uma solução da família HayaMax criada para oferecer uma experiência visual adequada às necessidades de visão próxima.",
    variant: "easyRead",
    slug: "hayamax-easy-read",
    image: "/products/hayamax/hayamax-easy-read-horizontal.webp",
  },
  {
    name: "HayaMax Single",
    description:
      "Uma solução HayaMax para necessidades visuais que exigem precisão, qualidade e confiança.",
    variant: "single",
    slug: "hayamax-single",
    image: "/products/hayamax/hayamax-single.webp",
  },
  {
    name: "HayaMax Myo Safe",
    description:
      "Uma solução especializada da família HayaMax, desenvolvida para integrar tecnologia e cuidado visual.",
    variant: "myoSafe",
    slug: "hayamax-myo-safe",
    image: "/products/hayamax/hayamax-myo-safe.webp",
  },
];

/* =========================================================
   HEADER
   ========================================================= */

/* =========================================================
   HERO
   ========================================================= */

function ProductsHero() {
  const locale = useLocale();

  return (
    <section className={styles.hero}>
      <div className={styles.heroBackground}>
        <div className={styles.heroGlow} />
        <div className={styles.lensLarge} />
        <div className={styles.lensSmall} />
      </div>

      <div className={styles.heroInner}>
        <div className={styles.breadcrumb}>
          <Link href="/">{t(locale,"HOME")}</Link>
          <span>›</span>
          <strong>{t(locale,"PRODUTOS")}</strong>
        </div>

        <div className={styles.heroContent}>
          <span className={styles.heroEyebrow}>{t(locale,"PRODUTOS")}</span>

          <h1>{t(locale,"NOSSAS SOLUÇÕES")}<br />
            <strong>ÓPTICAS</strong>
          </h1>

          <p>{t(locale,"Tecnologia, precisão e inovação em cada lente para oferecer experiências visuais de alto desempenho.")}</p>

          <Link
            href="#progressivas"
            className={styles.heroLink}
          >
            <span>{t(locale,"CONHEÇA NOSSAS SOLUÇÕES")}</span>
            <ArrowRightIcon />
          </Link>
          <nav className={styles.catalogIndex} aria-label={locale === "es" ? "Categorías de lentes" : "Categorias de lentes"}>
            <Link href="#progressivas">{locale === "es" ? "Progresivas" : "Progressivas"}</Link>
            <Link href="#ocupacionais">{locale === "es" ? "Otras soluciones" : "Outras soluções"}</Link>
          </nav>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   LENTES PROGRESSIVAS
   ========================================================= */

function ProgressiveSection() {
  const locale = useLocale();
  const es = locale === "es";

  return (
    <section id="progressivas" className={styles.progressiveSection} aria-labelledby="progressive-title">
      <div id="linha-hayamax" className={styles.legacyAnchor} aria-hidden="true" />
      <div className={styles.progressiveShowcase}>
        <div className={styles.sectionContainer}>
          <div className={styles.progressiveIntro}>
            <div>
              <span className={styles.showcaseEyebrow}><i aria-hidden="true" />{es ? "PORTAFOLIO · HAYAMAX" : "PORTFÓLIO · HAYAMAX"}</span>
              <h2 id="progressive-title">Lentes <strong>{es ? "progresivas" : "progressivas"}</strong></h2>
              <p>{t(locale,"Conheça a família de lentes progressivas HayaMax e encontre a solução mais adequada para cada perfil e necessidade visual.")}</p>
            </div>
            <nav className={styles.progressiveQuickNav} aria-label={es ? "Explorar lentes progresivas" : "Explorar lentes progressivas"}>
              <Link href="#dualface-destaque" className={styles.collectionJump}>DualFace <span aria-hidden="true">↓</span></Link>
              <Link href="#optivision-destaque" className={styles.collectionJump}>OptiVision IA <span aria-hidden="true">↓</span></Link>
              <Link href="#colecao-progressiva" className={styles.collectionJump}>{es ? "Línea completa" : "Linha completa"} <span aria-hidden="true">↓</span></Link>
            </nav>
          </div>

          <div className={styles.featuredGrid}>
            <article id="dualface-destaque" className={`${styles.innovationCard} ${styles.innovationDual}`}>
              <div className={styles.innovationArt} aria-hidden="true">
                <Image src="/products/hayamax/dualface-malha-optica.webp" alt="" fill sizes="(max-width: 720px) 90vw, 30vw" className={styles.dualArt} />
              </div>
              <div className={styles.innovationCopy}>
                <span className={styles.innovationBadge}><i aria-hidden="true" />{es ? "LANZAMIENTO · ENERO 2027" : "LANÇAMENTO · JANEIRO 2027"}</span>
                <h3 className={styles.dualBrand}>
                  <Image src="/products/hayamax/dualface-logo-transparente.svg" alt="HayaMax DualFace" width={850} height={250} unoptimized />
                </h3>
                <p className={styles.innovationHeadline}>{es ? "Dos superficies. Una nueva perspectiva." : "Duas superfícies. Uma nova perspectiva."}</p>
                <p className={styles.innovationDescription}>{es ? "Ingeniería de las dos superficies para ampliar los campos intermedio y de cerca." : "Engenharia das duas superfícies para ampliar os campos intermediário e de perto."}</p>
                <Link href="/produtos/hayamax-dualface" className={styles.innovationLink}>{es ? "Conozca DualFace" : "Conheça a DualFace"} <ArrowRightIcon /></Link>
              </div>
            </article>
            <article id="optivision-destaque" className={`${styles.innovationCard} ${styles.innovationAI}`}>
              <div className={styles.innovationArt} aria-hidden="true">
                <Image src="/products/hayamax/optivision-IA.webp" alt="" fill sizes="(max-width: 720px) 90vw, 30vw" className={styles.aiArt} />
              </div>
              <div className={styles.innovationCopy}>
                <span className={styles.innovationBadge}><i aria-hidden="true" />{es ? "INTELIGENCIA ARTIFICIAL" : "INTELIGÊNCIA ARTIFICIAL"}</span>
                <h3 className={styles.aiBrand}>OptiVision <span>IA</span></h3>
                <p className={styles.innovationHeadline}>{es ? "Inteligencia artificial aplicada a la visión." : "Inteligência artificial aplicada à visão."}</p>
                <p className={styles.innovationDescription}>{es ? "Hiperpersonalización basada en hábitos y estilo de vida, con decisiones técnicas orientadas por IA." : "Hiperpersonalização baseada nos hábitos e no estilo de vida, com decisões técnicas orientadas por IA."}</p>
                <Link href="/produtos/hayamax-optivision-ia" className={styles.innovationLink}>{es ? "Conozca OptiVision IA" : "Conheça a OptiVision IA"} <ArrowRightIcon /></Link>
              </div>
            </article>
          </div>
        </div>
      </div>
      <div id="colecao-progressiva" className={styles.progressiveCollection}>
        <div className={styles.sectionContainer}>
          <div className={styles.collectionHeading}>
            <div>
              <span className={styles.sectionEyebrow}>{es ? "COLECCIÓN HAYAMAX" : "COLEÇÃO HAYAMAX"}</span>
              <h2>{es ? "Una solución para cada perfil." : "Uma solução para cada perfil."}</h2>
            </div>
            <p>{es ? "Explore las demás lentes progresivas y conozca sus características." : "Explore as demais lentes progressivas e conheça suas características."}</p>
          </div>
          <div className={styles.progressiveGrid}>
            {progressiveProducts.map((product) => (
              <article key={product.name} className={styles.productCard}>
                <div className={styles.productVisual}>
                  <Image src={product.image} alt={product.name} fill sizes="(max-width: 560px) 90vw, (max-width: 800px) 50vw, (max-width: 1199px) 33vw, 20vw" className={styles.solutionImage} />
                </div>
                <div className={styles.productCardContent}>
                  <span className={styles.productCategory}>{t(locale,"LENTE PROGRESSIVA")}</span>
                  <h3>{product.name}</h3>
                  <p>{t(locale,product.description)}</p>
                  <Link href={`/produtos/${product.slug}`} className={styles.productLink}>
                    <span>{t(locale,"SAIBA MAIS")}</span>
                    <ArrowRightIcon />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   OUTRAS SOLUÇÕES
   ========================================================= */

function SolutionsSection() {
  const locale = useLocale();

  return (
    <section
      id="ocupacionais"
      className={styles.solutionsSection}
    >
      <div className={styles.sectionContainer}>
        <div className={styles.solutionsHeading}>
          <div>
            <span className={styles.sectionEyebrow}>{t(locale,"OUTRAS SOLUÇÕES")}</span>

            <h2>{t(locale,"Tecnologia HayaMax para")}<br />
              <strong>{t(locale,"diferentes necessidades.")}</strong>
            </h2>
          </div>

          <p>{t(locale,"Um portfólio desenvolvido para ampliar as possibilidades de atendimento da sua ótica com soluções para diferentes perfis de consumidores.")}</p>
        </div>

        <div className={styles.solutionsGrid}>
          {solutionProducts.map((product) => (
            <article
              key={product.name}
              className={styles.solutionCard}
            >
              <div className={styles.solutionVisual}>
  <Image
    src={product.image}
    alt={product.name}
    fill
    sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 25vw"
    className={styles.solutionImage}
  />
</div>

              <div className={styles.solutionContent}>
                <span>HAYAMAX</span>

                <h3>{product.name}</h3>

                <p>{t(locale,product.description)}</p>

                <Link
                  href={`/produtos/${product.slug}`}
                  className={styles.solutionLink}
                  aria-label={locale==="es"?`Más información sobre ${product.name}`:`Saiba mais sobre ${product.name}`}
                >
                  <ArrowRightIcon />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   DIFERENCIAIS
   ========================================================= */

function DifferentialsSection() {
  const locale = useLocale();

  return (
    <section className={styles.differentialsSection}>
      <div className={styles.sectionContainer}>
        <div className={styles.differentialsHeading}>
          <span className={styles.sectionEyebrow}>{t(locale,"DIFERENCIAIS OPTICOM")}</span>

          <h2>{t(locale,"Tecnologia e precisão")}<br />{t(locale,"em cada detalhe.")}</h2>
        </div>

        <div className={styles.differentialsGrid}>
          <article className={styles.differentialItem}>
            <div className={styles.differentialIcon}>
              <TechnologyIcon />
            </div>

            <div>
              <h3>{t(locale,"Tecnologia")}</h3>
              <p>{t(locale,"Estrutura e processos voltados para soluções ópticas de alta qualidade.")}</p>
            </div>
          </article>

          <article className={styles.differentialItem}>
            <div className={styles.differentialIcon}>
              <QualityIcon />
            </div>

            <div>
              <h3>{t(locale,"Precisão")}</h3>
              <p>{t(locale,"Atenção aos detalhes em todas as etapas do processo de produção.")}</p>
            </div>
          </article>

          <article className={styles.differentialItem}>
            <div className={styles.differentialIcon}>
              <ShieldIcon />
            </div>

            <div>
              <h3>{t(locale,"Qualidade")}</h3>
              <p>{t(locale,"Compromisso com padrões de qualidade e confiança para nossos parceiros.")}</p>
            </div>
          </article>

          <article className={styles.differentialItem}>
            <div className={styles.differentialIcon}>
              <TruckIcon />
            </div>

            <div>
              <h3>{t(locale,"Parceria")}</h3>
              <p>{t(locale,"Soluções e atendimento para apoiar o crescimento das óticas parceiras.")}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   CTA COMERCIAL
   ========================================================= */

function ProductsCta() {
  const locale = useLocale();

  return (
    <section
      id="contato-produtos"
      className={styles.ctaSection}
    >
      <div className={styles.ctaBackground}>
        <div className={styles.ctaLensOne} />
        <div className={styles.ctaLensTwo} />
      </div>

      <div className={styles.ctaContainer}>
        <div className={styles.ctaContent}>
          <span>{t(locale,"ENCONTRE A SOLUÇÃO IDEAL")}</span>

          <h2>{t(locale,"Sua ótica merece tecnologia")}<br />{t(locale,"para enxergar o futuro.")}</h2>

          <p>{t(locale,"Fale com a Opticom e conheça as soluções HayaMax disponíveis para ampliar o portfólio da sua ótica.")}</p>
        </div>

        <Link
          href="/contato"
          className={styles.ctaButton}
        >
          <span>{t(locale,"FALE COM A OPTICOM")}</span>
          <ArrowRightIcon />
        </Link>
      </div>
    </section>
  );
}

/* =========================================================
   FOOTER
   ========================================================= */

function ProductsFooter() {
  const locale = useLocale();

  return (
    <footer className={styles.footer}>
      <div className={styles.footerMain}>
        <div className={styles.footerBrand}>
          <Image
            src="/images/logo.svg"
            alt={t(locale,"Opticom Laboratório Óptico")}
            width={190}
            height={62}
            className={styles.footerLogo}
          />

          <p>{t(locale,"Tecnologia, qualidade e precisão")}<br />{t(locale,"a serviço da visão.")}</p>

          <div className={styles.socialLinks}>
            <a href="#" aria-label="Instagram">
              <InstagramIcon />
            </a>

            <a href="#" aria-label="Facebook">
              <FacebookIcon />
            </a>

            <a href="#" aria-label="LinkedIn">
              <LinkedinIcon />
            </a>

            <a href="#" aria-label="YouTube">
              <YoutubeIcon />
            </a>
          </div>
        </div>

        <div className={styles.footerColumn}>
          <h3>{t(locale,"PRODUTOS")}</h3>

          <Link href="#progressivas">{t(locale,"Lentes Progressivas")}</Link>
      
          <Link href="/produtos/hayamax-light">
            HayaMax Light
          </Link>
          
          <Link href="/produtos/hayamax-hd">
             HayaMax HD
          </Link>

          <Link href="/produtos/hayamax-hd-plus">
            HayaMax HD Plus
          </Link>

          <Link href="/produtos/hayamax-identity">
            HayaMax Identity
          </Link>

          <Link href="/produtos/hayamax-premium">
            HayaMax Premium
          </Link>

          <Link href="/produtos/hayamax-dualface">
            HayaMax DualFace
          </Link>

          <Link href="/produtos/hayamax-optivision-ia">
            OptiVision IA
          </Link>
        </div>

        <div className={styles.footerColumn}>
          <h3>{t(locale,"SOLUÇÕES")}</h3>

          <Link href="/produtos/hayamax-work">
            HayaMax Work
          </Link>

          <Link href="/produtos/hayamax-easy-read">
            HayaMax Easy Read
          </Link>

          <Link href="/produtos/hayamax-single">
            HayaMax Single
          </Link>

          <Link href="/produtos/hayamax-myo-safe">
            HayaMax Myo Safe
          </Link>
        </div>

        <div className={styles.footerColumn}>
          <h3>EMPRESA</h3>

          <Link href="/quem-somos">{t(locale,"Quem Somos")}</Link>
          <Link href="/nossa-historia">{t(locale,"Nossa História")}</Link>
          <Link href="/missao-visao-valores">{t(locale,"Missão, Visão e Valores")}</Link>
          <Link href="/trabalhe-conosco">{t(locale,"Trabalhe Conosco")}</Link>

          <Link href="/#tecnologia">{t(locale,"Tecnologia")}</Link>

          <Link href="/contato">{t(locale,"Contato")}</Link>

          <Link href="/">{t(locale,"Página Inicial")}</Link>
        </div>

        <div className={styles.footerColumn}>
          <h3>{t(locale,"CONTATO")}</h3>

          <a href="tel:+554333250600">
            43 3325-0600
          </a>

          <a href="mailto:contato@opticom.com.br">
            contato@opticom.com.br
          </a>

          <span>Londrina - PR</span>
          <span>{t(locale,"Atendemos todo o Brasil")}</span>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <span>{t(locale,"© 2026 Opticom Laboratório Óptico. Todos os direitos reservados.")}</span>

        <div className={styles.footerLegal}>
          <Link href="#">{t(locale,"Política de Privacidade")}</Link>

          <Link href="#">{t(locale,"Termos de Uso")}</Link>
        </div>
      </div>
    </footer>
  );
}

/* =========================================================
   PÁGINA DE PRODUTOS
   ========================================================= */

export default function ProductsPage() {
  const locale = useLocale();

  return (
    <div className={styles.page}>
      <Header productsPage launchHeader />

      <main>
        <div className={styles.portfolioCanvas}>
          <ProductsHero />
          <ProgressiveSection />
        </div>
        <SolutionsSection />
        <DifferentialsSection />
        <ProductsCta />
      </main>

      <ProductsFooter />
    </div>
  );
}