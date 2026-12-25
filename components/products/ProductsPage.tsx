import Image from "next/image";
import Link from "next/link";
import styles from "./ProductsPage.module.css";
import OptiVisionPage from "./OptiVisionPage";
import { DualFaceFeature } from "./DualFace/DualFace";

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
  {
    name: "HayaMax OptiVision IA",
    description:
      "O lançamento da linha HayaMax que une tecnologia, personalização e inteligência aplicada à experiência visual.",
    variant: "optivision",
    slug: "hayamax-optivision-ia",
    image: "/products/hayamax/optivision-IA.webp",
    featured: true,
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

function ProductsHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link
          href="/"
          className={styles.logoLink}
          aria-label="Opticom Laboratório Óptico - Página inicial"
        >
          <Image
            src="/images/opticom-lab.svg"
            alt="Opticom Laboratório Óptico"
            width={220}
            height={72}
            priority
            className={styles.logo}
          />
        </Link>

        <nav
          className={styles.desktopNav}
          aria-label="Navegação principal"
        >
          <Link
            href="/produtos"
            className={`${styles.navLink} ${styles.navLinkActive}`}
          >
            <span>PRODUTOS</span>
            <ChevronDownIcon />
          </Link>

          <Link
            href="/#tratamentos"
            className={styles.navLink}
          >
            TRATAMENTOS
          </Link>

          <Link
            href="/#tecnologia"
            className={styles.navLink}
          >
            TECNOLOGIA
          </Link>

          <Link
            href="/#empresa"
            className={styles.navLink}
          >
            <span>EMPRESA</span>
            <ChevronDownIcon />
          </Link>

          <Link
            href="/#blog"
            className={styles.navLink}
          >
            BLOG
          </Link>

          <Link
            href="/#contato"
            className={styles.navLink}
          >
            CONTATO
          </Link>
        </nav>

        <button
          type="button"
          className={styles.partnerButton}
        >
          <UserIcon />
          <span>ÁREA DO PARCEIRO</span>
          <ChevronDownIcon />
        </button>
      </div>
    </header>
  );
}

/* =========================================================
   HERO
   ========================================================= */

function ProductsHero() {
  return (
    <section className={styles.hero}>
      <div className={styles.heroBackground}>
        <div className={styles.heroGlow} />
        <div className={styles.lensLarge} />
        <div className={styles.lensSmall} />
      </div>

      <div className={styles.heroInner}>
        <div className={styles.breadcrumb}>
          <Link href="/">HOME</Link>
          <span>›</span>
          <strong>PRODUTOS</strong>
        </div>

        <div className={styles.heroContent}>
          <span className={styles.heroEyebrow}>
            SOLUÇÕES OPTICOM
          </span>

          <h1>
            NOSSAS SOLUÇÕES
            <br />
            <strong>ÓPTICAS</strong>
          </h1>

          <p>
            Tecnologia, precisão e inovação em cada lente
            para oferecer experiências visuais de alto desempenho.
          </p>

          <Link
            href="#linha-hayamax"
            className={styles.heroLink}
          >
            <span>CONHEÇA NOSSAS SOLUÇÕES</span>
            <ArrowRightIcon />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   LENTES PROGRESSIVAS
   ========================================================= */

function ProgressiveSection() {
  return (
    <section
      id="progressivas"
      className={styles.progressiveSection}
    >
      <div className={styles.sectionContainer}>
        <div className={styles.sectionHeading}>
          <span className={styles.sectionEyebrow}>
            LINHA HAYAMAX
          </span>

          <h2>
            Lentes
            <br />
            <strong>Progressivas</strong>
          </h2>

          <p>
            Conheça a família de lentes progressivas HayaMax e
            encontre a solução mais adequada para cada perfil e
            necessidade visual.
          </p>
        </div>

        <DualFaceFeature />
        <div className={styles.progressiveGrid}>
          {progressiveProducts.map((product) => (
            <article
              key={product.name}
              className={`${styles.productCard} ${
                product.featured ? styles.productCardFeatured : ""
              }`}
            >
              <div className={styles.productVisual}>
  {product.featured && (
    <span className={styles.cardLaunchBadge}>
      LANÇAMENTO
    </span>
  )}

  <Image
  src={product.image}
  alt={product.name}
  fill
  sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 25vw"
  className={styles.solutionImage}
/>
</div>

              <div className={styles.productCardContent}>
                <span className={styles.productCategory}>
                  LENTE PROGRESSIVA
                </span>

                <h3>{product.name}</h3>

                <p>{product.description}</p>

                <Link
                  href={`/produtos/${product.slug}`}
                  className={styles.productLink}
                >
                  <span>SAIBA MAIS</span>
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
   OUTRAS SOLUÇÕES
   ========================================================= */

function SolutionsSection() {
  return (
    <section
      id="ocupacionais"
      className={styles.solutionsSection}
    >
      <div className={styles.sectionContainer}>
        <div className={styles.solutionsHeading}>
          <div>
            <span className={styles.sectionEyebrow}>
              OUTRAS SOLUÇÕES
            </span>

            <h2>
              Tecnologia HayaMax para
              <br />
              <strong>diferentes necessidades.</strong>
            </h2>
          </div>

          <p>
            Um portfólio desenvolvido para ampliar as possibilidades
            de atendimento da sua ótica com soluções para diferentes
            perfis de consumidores.
          </p>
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

                <p>{product.description}</p>

                <Link
                  href={`/produtos/${product.slug}`}
                  className={styles.solutionLink}
                  aria-label={`Saiba mais sobre ${product.name}`}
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
  return (
    <section className={styles.differentialsSection}>
      <div className={styles.sectionContainer}>
        <div className={styles.differentialsHeading}>
          <span className={styles.sectionEyebrow}>
            DIFERENCIAIS OPTICOM
          </span>

          <h2>
            Tecnologia e precisão
            <br />
            em cada detalhe.
          </h2>
        </div>

        <div className={styles.differentialsGrid}>
          <article className={styles.differentialItem}>
            <div className={styles.differentialIcon}>
              <TechnologyIcon />
            </div>

            <div>
              <h3>Tecnologia</h3>
              <p>
                Estrutura e processos voltados para soluções ópticas
                de alta qualidade.
              </p>
            </div>
          </article>

          <article className={styles.differentialItem}>
            <div className={styles.differentialIcon}>
              <QualityIcon />
            </div>

            <div>
              <h3>Precisão</h3>
              <p>
                Atenção aos detalhes em todas as etapas do processo
                de produção.
              </p>
            </div>
          </article>

          <article className={styles.differentialItem}>
            <div className={styles.differentialIcon}>
              <ShieldIcon />
            </div>

            <div>
              <h3>Qualidade</h3>
              <p>
                Compromisso com padrões de qualidade e confiança
                para nossos parceiros.
              </p>
            </div>
          </article>

          <article className={styles.differentialItem}>
            <div className={styles.differentialIcon}>
              <TruckIcon />
            </div>

            <div>
              <h3>Parceria</h3>
              <p>
                Soluções e atendimento para apoiar o crescimento
                das óticas parceiras.
              </p>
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
          <span>ENCONTRE A SOLUÇÃO IDEAL</span>

          <h2>
            Sua ótica merece tecnologia
            <br />
            para enxergar o futuro.
          </h2>

          <p>
            Fale com a Opticom e conheça as soluções HayaMax
            disponíveis para ampliar o portfólio da sua ótica.
          </p>
        </div>

        <Link
          href="/#contato"
          className={styles.ctaButton}
        >
          <span>FALE COM A OPTICOM</span>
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
  return (
    <footer className={styles.footer}>
      <div className={styles.footerMain}>
        <div className={styles.footerBrand}>
          <Image
            src="/images/logo.svg"
            alt="Opticom Laboratório Óptico"
            width={190}
            height={62}
            className={styles.footerLogo}
          />

          <p>
            Tecnologia, qualidade e precisão
            <br />
            a serviço da visão.
          </p>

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
          <h3>PRODUTOS</h3>

          <Link href="#progressivas">
            Lentes Progressivas
          </Link>
      
          <Link href="#progressivas">
            HayaMax Light
          </Link>
          
          <Link href="#progressivas">
             HayaMax HD
          </Link>

          <Link href="#progressivas">
            HayaMax HD Plus
          </Link>

          <Link href="#progressivas">
            HayaMax Identity
          </Link>

          <Link href="#progressivas">
            HayaMax Premium
          </Link>

          <Link href="/produtos/hayamax-dualface">
            HayaMax DualFace
          </Link>

          <Link href="#linha-hayamax">
            OptiVision IA
          </Link>
        </div>

        <div className={styles.footerColumn}>
          <h3>SOLUÇÕES</h3>

          <Link href="#">
            HayaMax Work
          </Link>

          <Link href="#">
            HayaMax Easy Read
          </Link>

          <Link href="#">
            HayaMax Single
          </Link>

          <Link href="#">
            HayaMax Myo Safe
          </Link>
        </div>

        <div className={styles.footerColumn}>
          <h3>EMPRESA</h3>

          <Link href="/#empresa">
            Quem Somos
          </Link>

          <Link href="/#tecnologia">
            Tecnologia
          </Link>

          <Link href="/#contato">
            Contato
          </Link>

          <Link href="/">
            Página Inicial
          </Link>
        </div>

        <div className={styles.footerColumn}>
          <h3>CONTATO</h3>

          <a href="tel:+554333360000">
            43 3336-XXXX
          </a>

          <a href="mailto:contato@opticom.com.br">
            contato@opticom.com.br
          </a>

          <span>Londrina - PR</span>
          <span>Atendemos todo o Brasil</span>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <span>
          © 2026 Opticom Laboratório Óptico. Todos os direitos
          reservados.
        </span>

        <div className={styles.footerLegal}>
          <Link href="#">
            Política de Privacidade
          </Link>

          <Link href="#">
            Termos de Uso
          </Link>
        </div>
      </div>
    </footer>
  );
}

/* =========================================================
   PÁGINA DE PRODUTOS
   ========================================================= */

export default function ProductsPage() {
  return (
    <div className={styles.page}>
      <ProductsHeader />

      <main>
        <ProductsHero />
        <OptiVisionPage />
        <ProgressiveSection />
        <SolutionsSection />
        <DifferentialsSection />
        <ProductsCta />
      </main>

      <ProductsFooter />
    </div>
  );
}