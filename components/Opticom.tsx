"use client";
import DualFaceLaunch from "@/components/DualFaceLaunch";
import { useLocale, t, localizeHref, LocalizedLink } from "@/lib/i18n";


import Image from "next/image";
const Link = LocalizedLink;
import { useCallback, useEffect, useState } from "react";
import ContactSecurity from "@/components/contact/ContactSecurity";
import styles from "./Opticom.module.css";

/* =========================================================
   TIPOS
   ========================================================= */

type IconProps = {
  className?: string;
};

type Product = {
  title: string;
  description: string;
  image: string;
  href: string;
};


/* =========================================================
   ÍCONES
   Todos os SVGs recebem dimensões via CSS.
   ========================================================= */

function ArrowRightIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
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

function ChevronDownIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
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

function MenuIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m6 6 12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function UserIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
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

function CartIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 8h5l4 22h21l5-15H14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="19"
        cy="38"
        r="3"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="34"
        cy="38"
        r="3"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

function TrophyIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16 7h16v8c0 8-3 13-8 16-5-3-8-8-8-16V7Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M16 11H9v4c0 6 3 10 9 11M32 11h7v4c0 6-3 10-9 11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M24 31v7M17 41h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ShieldIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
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

function TechnologyIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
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

function QualityIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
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

function TruckIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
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

function EquipmentIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m24 5 4 5 7-1 2 7 6 4-4 6 1 7-7 2-4 6-5-4-6 4-4-6-7-2 1-7-4-6 6-4 2-7 7 1 5-5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle
        cx="24"
        cy="23"
        r="6"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function DigitalProcessIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 36 34 14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="m28 10 10 10M8 31l9 9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="m14 28 6 6M20 22l6 6M26 16l6 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function InstagramIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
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
      <circle cx="17.4" cy="6.8" r="1" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M13.7 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H17V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.4V11H7.5v3h2.8v8h3.4Z" />
    </svg>
  );
}

function LinkedinIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M5.2 7.8A2.2 2.2 0 1 0 5.2 3.4a2.2 2.2 0 0 0 0 4.4ZM3.4 9.5H7V21H3.4V9.5ZM9.2 9.5h3.5v1.6h.1c.5-.9 1.7-2 3.6-2 3.8 0 4.5 2.5 4.5 5.8V21h-3.6v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21H9.8V9.5h-.6Z" />
    </svg>
  );
}

function YoutubeIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M21.5 7.1a3 3 0 0 0-2.1-2.1C17.5 4.5 12 4.5 12 4.5S6.5 4.5 4.6 5A3 3 0 0 0 2.5 7.1 31 31 0 0 0 2 12a31 31 0 0 0 .5 4.9A3 3 0 0 0 4.6 19c1.9.5 7.4.5 7.4.5s5.5 0 7.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 22 12a31 31 0 0 0-.5-4.9ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z" />
    </svg>
  );
}

/* =========================================================
   DADOS DA HOME
   ========================================================= */

const products: Product[] = [
  {
    title: "LENTES PROGRESSIVAS",
    description:
      "Visão confortável e nítida para diferentes distâncias e necessidades visuais.",
    image: "/products/home/progressivas-hayamax.webp",
    href: "/produtos#progressivas",
  },
  {
    title: "LENTES MONOFOCAIS",
    description:
      "Tecnologia de precisão óptica para necessidades visuais como miopia, hipermetropia e astigmatismo.",
    image: "/products/home/monofocais-hayamax.webp",
    href: "/produtos/hayamax-single",
  },
  {
    title: "LENTES OCUPACIONAIS",
    description:
      "Soluções desenvolvidas para trabalho, leitura, telas e atividades de visão próxima.",
    image: "/products/home/ocupacionais-hayamax.webp",
    href: "/produtos#ocupacionais",
  },
  {
    title: "CONTROLE DE MIOPIA",
    description:
      "Tecnologia patenteada para o cuidado visual e o controle da progressão da miopia.",
    image: "/products/home/controle-de-miopia-hayamax.webp",
    href: "/produtos/hayamax-myo-safe",
  },
  {
    title: "LENTES INTELIGENTES",
    description:
      "Uma nova geração de lentes com hiperpersonalização e decisões técnicas orientadas por IA.",
    image: "/products/home/optivision.webp",
    href: "/produtos/hayamax-optivision-ia",
  },
];


/* =========================================================
   COMPONENTES AUXILIARES
   ========================================================= */



/* =========================================================
   HEADER
   ========================================================= */

export function Header({ productsPage = false, treatmentsPage = false, companyPage = false, launchHeader = false }: { productsPage?: boolean; treatmentsPage?: boolean; companyPage?: boolean; launchHeader?: boolean }) {
  const locale = useLocale();
  const homeSection = (hash: string) => productsPage || treatmentsPage || companyPage ? "/" + hash : hash;

  const [partnerOpen, setPartnerOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  function closeMenus() {
    setPartnerOpen(false);
    setMobileOpen(false);
  }

  return (
    <header className={`${styles.header}${launchHeader ? " " + styles.launchHeader : ""}`}>
      <div className={styles.headerInner}>
        <Link
          href="/"
          className={styles.logoLink}
          aria-label={t(locale,"Opticom Laboratório Óptico - Página inicial")}
          onClick={closeMenus}
        >
          <Image
            src="/images/logo.svg"
            alt={t(locale,"Opticom Laboratório Óptico")}
            width={220}
            height={72}
            priority
            className={styles.logo}
          />
        </Link>

        <nav
          className={styles.desktopNav}
          aria-label={t(locale,"Navegação principal")}
        >
          <Link href={productsPage || treatmentsPage || companyPage ? "/produtos" : "#produtos"} className={styles.navLink} aria-current={productsPage ? "page" : undefined}>
            <span>{t(locale,"PRODUTOS")}</span>
            <ChevronDownIcon className={styles.navChevron} />
          </Link>

          <Link href="/tratamentos" className={styles.navLink} aria-current={treatmentsPage ? "page" : undefined}>{t(locale,"TRATAMENTOS")}</Link>

          <Link href={homeSection("#tecnologia")} className={styles.navLink}>{t(locale,"TECNOLOGIA")}</Link>

          <Link href={homeSection("#empresa")} className={styles.navLink}>
            <span>EMPRESA</span>
            <ChevronDownIcon className={styles.navChevron} />
          </Link>

          <Link href={homeSection("#blog")} className={styles.navLink}>
            BLOG
          </Link>

          <Link href="/contato" className={styles.navLink}>{t(locale,"CONTATO")}</Link>
        </nav>

        <div className={styles.headerActions}>
          <div
            className={`${styles.partnerAccess} ${partnerOpen ? styles.partnerAccessOpen : ""}`}
            onPointerLeave={event => {
              if (event.pointerType === "mouse") setPartnerOpen(false);
            }}
            onKeyDown={event => { if (event.key === "Escape") setPartnerOpen(false); }}
          >
            <button
              type="button"
              className={styles.partnerButton}
              onClick={() => setPartnerOpen((current) => !current)}
              aria-expanded={partnerOpen}
              aria-controls="partner-access-menu"
            >
              <UserIcon className={styles.partnerButtonIcon} />

              <span>{t(locale,"ÁREA DO PARCEIRO")}</span>

              <ChevronDownIcon
                className={`${styles.partnerChevron} ${
                  partnerOpen ? styles.partnerChevronOpen : ""
                }`}
              />
            </button>

            {partnerOpen && (
              <div
                id="partner-access-menu"
                className={styles.partnerMenu}
              >
                <button type="button" className={styles.partnerClose} onClick={() => setPartnerOpen(false)} aria-label={locale === "es" ? "Cerrar área de socios" : "Fechar área do parceiro"}>×</button>
                <span className={styles.partnerMenuEyebrow}>{t(locale,"PORTAIS DE ACESSO")}</span>

                <div className={styles.portalItem}>
                  <div className={styles.portalIcon}>
                    <CartIcon />
                  </div>

                  <div className={styles.portalContent}>
                    <strong>WebPedidos</strong>

                    <p>{t(locale,"Sistema tradicional de pedidos integrado ao SAO.")}</p>

                    <a href="http://24.152.17.68:8080/saoweb/index.html" rel="noreferrer">{t(locale,"ACESSAR WEBPEDIDOS")}<ArrowRightIcon />
                    </a>
                  </div>
                </div>

                <div className={styles.portalItem}>
                  <div className={styles.portalIcon}>
                    <TrophyIcon />
                  </div>

                  <div className={styles.portalContent}>
                    <strong>OptiMeta</strong>

                    <p>{t(locale,"Programa de fidelidade, pontos e resgates.")}</p>

                    <span className={styles.portalPending}>{locale === "es" ? "Acceso en preparación" : "Acesso em preparação"}</span>
                  </div>
                </div>

                <div className={styles.portalItem}>
                  <div className={styles.portalIcon}>
                    <UserIcon />
                  </div>

                  <div className={styles.portalContent}>
                    <strong>Representantes</strong>

                    <p>{t(locale,"Acesso exclusivo para representantes Opticom.")}</p>

                    <span className={styles.portalPending}>{locale === "es" ? "Acceso en preparación" : "Acesso em preparação"}</span>
                  </div>
                </div>

                <div className={styles.partnerHelp}>
                  <div>
                    <strong>{t(locale,"Precisa de ajuda?")}</strong>
                    <span>{t(locale,"Fale com nosso time de suporte.")}</span>
                  </div>

                  <Link href="/contato" onClick={closeMenus}>{t(locale,"FALE CONOSCO")}</Link>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className={styles.mobileMenuButton}
            onClick={() => { setPartnerOpen(false); setMobileOpen((current) => !current); }}
            aria-label={
              mobileOpen ? t(locale,"Fechar menu") : t(locale,"Abrir menu")
            }
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <CloseIcon className={styles.mobileMenuIcon} />
            ) : (
              <MenuIcon className={styles.mobileMenuIcon} />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className={styles.mobileNav}
          aria-label={t(locale,"Navegação móvel")}
        >
          <Link href={productsPage || treatmentsPage || companyPage ? "/produtos" : "#produtos"} onClick={closeMenus}>{t(locale,"PRODUTOS")}</Link>

          <Link href="/tratamentos" onClick={closeMenus} aria-current={treatmentsPage ? "page" : undefined}>{t(locale,"TRATAMENTOS")}</Link>

          <Link href={homeSection("#tecnologia")} onClick={closeMenus}>{t(locale,"TECNOLOGIA")}</Link>

          <Link href={homeSection("#empresa")} onClick={closeMenus}>
            EMPRESA
          </Link>

          <Link href={homeSection("#blog")} onClick={closeMenus}>
            BLOG
          </Link>

          <Link href="/contato" onClick={closeMenus}>{t(locale,"CONTATO")}</Link>

          <button
            type="button"
            onClick={() => {
              setPartnerOpen(true);
              setMobileOpen(false);
            }}
          >{t(locale,"ÁREA DO PARCEIRO")}</button>
        </nav>
      )}
    </header>
  );
}

/* =========================================================
   HERO
   ========================================================= */

function HeroSection() {
  const locale = useLocale();

  return (
    <section className={styles.hero}>
      <div className={styles.heroInner}>
        <div className={styles.heroContent}>
          <h2 className={styles.heroTitle}>{t(locale,"TECNOLOGIA PARA")}<br />{t(locale,"ENXERGAR O ")}<span>FUTURO.</span>
          </h2>

          <p className={styles.heroDescription}>{t(locale,"Precisão, inovação e qualidade em cada lente")}<br className={styles.desktopBreak} />{t(locale,"produzida para impulsionar o sucesso da sua ótica.")}</p>

          <div className={styles.heroActions}>
            <Link
              href="#parceiro"
              className={styles.primaryButton}
            >
              <span>{t(locale,"SEJA UM PARCEIRO")}</span>
              <ArrowRightIcon />
            </Link>

            <Link
              href="#produtos"
              className={styles.secondaryButton}
            >
              <span>{t(locale,"CONHEÇA NOSSOS PRODUTOS")}</span>
              <ArrowRightIcon />
            </Link>
          </div>
        </div>

        <div className={styles.heroImageWrapper}>
          <Image
            src="/hero/hero-hayamax.webp"
            alt={t(locale,"Lente oftálmica de alta tecnologia em ambiente de laboratório")}
            fill
            sizes="(max-width: 900px) 100vw, 58vw"
            className={styles.heroImage}
          />
        </div>
      </div>
    </section>
  );
}

/* =========================================================
    BAR
   ========================================================= */

function TrustBar() {
  const locale = useLocale();

  return (
    <section
      className={styles.trustBar}
      aria-label={t(locale,"Diferenciais Opticom")}
    >
      <div className={styles.trustBarInner}>
        <div className={styles.trustItem}>
          <div className={styles.trustIcon}>
            <ShieldIcon />
          </div>

          <div className={styles.trustText}>
            <strong>{t(locale,"PRODUÇÃO COM PADRÕES")}</strong>
            <span>{t(locale,"internacionais")}</span>
          </div>
        </div>

        <div className={styles.trustDivider} />

        <div className={styles.trustItem}>
          <div className={styles.trustIcon}>
            <TechnologyIcon />
          </div>

          <div className={styles.trustText}>
            <strong>{t(locale,"TECNOLOGIA")}</strong>
            <span>{t(locale,"de última geração")}</span>
          </div>
        </div>

        <div className={styles.trustDivider} />

        <div className={styles.trustItem}>
          <div className={styles.trustIcon}>
            <QualityIcon />
          </div>

          <div className={styles.trustText}>
            <strong>{t(locale,"QUALIDADE GARANTIDA")}</strong>
            <span>{t(locale,"1 ano de garantia")}</span>
          </div>
        </div>

        <div className={styles.trustDivider} />

        <div className={styles.trustItem}>
          <div className={styles.trustIcon}>
            <TruckIcon />
          </div>

          <div className={styles.trustText}>
            <strong>LOGÍSTICA ÁGIL</strong>
            <span>{t(locale,"Entregamos em todo o Brasil")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   PRODUTOS
   ========================================================= */

function ProductsSection() {
  const locale = useLocale();

  return (
    <section
      id="produtos"
      className={styles.productsSection}
    >
      <div className={styles.sectionContainer}>
        <div className={styles.productsHeader}>
          <div>
            <span className={styles.sectionEyebrow}>{t(locale,"NOSSAS LINHAS DE LENTES")}</span>

            <h2 className={styles.sectionTitle}>{t(locale,"Soluções para")}<br />{t(locale,"cada necessidade")}</h2>
          </div>

          <Link href="/produtos" className={styles.viewAllLink}>
            <span>{t(locale,"VER TODOS OS PRODUTOS")}</span>
            <ArrowRightIcon />
          </Link>
        </div>

        <div className={styles.productGrid}>
          {products.map((product) => (
            <article
              key={product.title}
              className={styles.productCard}
            >
              <div className={styles.productImageWrapper}>
                <Image
                  src={product.image}
                  alt={t(locale,product.title)}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 20vw"
                  className={styles.productImage}
                />
              </div>

              <div className={styles.productCardContent}>
                <h3>{t(locale,product.title)}</h3>

                <p>{t(locale,product.description)}</p>

                <Link
                  href={product.href}
                  className={styles.productLink}
                >
                  <span>{t(locale,"SAIBA MAIS")}</span>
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
   TECNOLOGIA E PRECISÃO
   ========================================================= */

function TechnologySection() {
  const locale = useLocale();

  return (
    <section
      id="tecnologia"
      className={styles.technologySection}
    >
      <div className={styles.technologyInner}>
        <div className={styles.technologyContent}>
          <span className={styles.technologyEyebrow}>{t(locale,"TECNOLOGIA E PRECISÃO")}</span>

          <h2>{t(locale,"Estrutura completa para")}<br />
            resultados superiores
          </h2>

          <p className={styles.technologyDescription}>{t(locale,"Investimos constantemente em tecnologia de ponta e em profissionais qualificados para entregar lentes com máxima precisão, durabilidade e desempenho.")}</p>

          <div className={styles.technologyBenefits}>
            <div className={styles.technologyBenefit}>
              <EquipmentIcon
                className={styles.technologyBenefitIcon}
              />

              <span>{t(locale,"Equipamentos")}<br />{t(locale,"de última geração")}</span>
            </div>

            <div className={styles.technologyBenefit}>
              <DigitalProcessIcon
                className={styles.technologyBenefitIcon}
              />

              <span>{t(locale,"Processos digitais")}<br />{t(locale,"e automatizados")}</span>
            </div>

            <div className={styles.technologyBenefit}>
              <QualityIcon
                className={styles.technologyBenefitIcon}
              />

              <span>{t(locale,"Rigoroso controle")}<br />{t(locale,"de qualidade")}</span>
            </div>
          </div>
        </div>

        <div className={styles.technologyImageWrapper}>
          <Image
            src="/technology/freeform-opticom.webp"
            alt={t(locale,"Estrutura tecnológica do laboratório óptico Opticom")}
            fill
            sizes="(max-width: 900px) 100vw, 55vw"
            className={styles.technologyImage}
          />
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   COMO FUNCIONA
   ========================================================= */

function ProcessSection() {
  const locale = useLocale();

/* =========================================================
   MARCAS PARCEIRAS
   ========================================================= */

const brands = [
  {
    name: "HayaMax",
    src: "/brands/hayamax.png",
    className: styles.logoHayamax,
  },
  {
    name: "ZEISS",
    src: "/brands/zeiss.png",
    className: styles.logoZeiss,
  },
  {
    name: "Varilux",
    src: "/brands/varilux.svg",
    className: styles.logoVarilux,
  },
  {
    name: "HOYA",
    src: "/brands/hoya.png",
    className: styles.logoHoya,
  },
];

  return (
    <section
      className={styles.brandsSection}
      aria-labelledby="brands-title"
    >
      <div className={styles.brandsContainer}>
        <div className={styles.brandsHeader}>
          <span className={styles.brandsEyebrow}>{t(locale,"MARCAS PARCEIRAS")}</span>

          <h2
            id="brands-title"
            className={styles.brandsTitle}
          >{t(locale,"As melhores marcas do mercado")}<br />{t(locale,"em um único lugar.")}</h2>
        </div>

        <div
          className={styles.brandsGrid}
          aria-label={t(locale,"Marcas disponíveis na Opticom")}
        >
          {brands.map((brand) => (
            <div
              key={brand.name}
              className={styles.brandItem}
            >
              <Image
                src={brand.src}
                alt={`Logo ${brand.name}`}
                width={220}
                height={100}
                className={styles.brandLogo}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   SEJA UM PARCEIRO
   ========================================================= */

function PartnerSection() {
  const locale = useLocale();

  return (
    <section
      id="parceiro"
      className={styles.partnerSection}
    >
      <div className={styles.partnerSectionInner}>
        <div className={styles.partnerSectionContent}>
          <span className={styles.partnerEyebrow}>{t(locale,"SEJA UM PARCEIRO")}</span>

          <h2>{t(locale,"Sua ótica merece um parceiro")}<br />{t(locale,"que enxerga o futuro com você.")}</h2>

          <p>{t(locale,"Oferecemos soluções completas, atendimento especializado e benefícios exclusivos para impulsionar o crescimento da sua ótica.")}</p>

          <Link
            href="/contato"
            className={styles.partnerCtaButton}
          >
            <span>{t(locale,"QUERO SER PARCEIRO")}</span>
            <ArrowRightIcon className={styles.partnerCtaIcon} />
          </Link>
        </div>

        <div className={styles.partnerImageWrapper}>
          <Image
            src="/products/partner/handshake-2.webp"
            alt={t(locale,"Parceria comercial Opticom")}
            fill
            sizes="(max-width: 900px) 100vw, 55vw"
            className={styles.partnerImage}
          />
        </div>
      </div>
    </section>
  );
}

export function ContactSection({siteKey}: {siteKey:string|null}) {
  const locale = useLocale();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [turnstileToken,setTurnstileToken]=useState<string|null>(null);
  const [resetKey,setResetKey]=useState(0);
  const onSecurityToken=useCallback((token:string|null)=>setTurnstileToken(token),[]);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    if (!turnstileToken || !siteKey || isSubmitting) {
      setFeedback({type:"error", message:t(locale,"Conclua a verificação de segurança antes de enviar.")});
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: formData.get("name"),
      company: formData.get("company"),
      whatsapp: formData.get("whatsapp"),
      email: formData.get("email"),
      city: formData.get("city"),
      state: formData.get("state"),
      subject: formData.get("subject"),
      message: formData.get("message"),
      turnstileToken,
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        const messages:Record<string,string> = {
          origin:"No se permitió el origen de la solicitud.",
          invalid:"Revise los datos del formulario.",
          security_invalid:"Complete la verificación de seguridad e inténtelo de nuevo.",
          security_unavailable:"Verificación de seguridad no disponible. Inténtelo más tarde.",
          limited:"Límite temporal de envíos. Inténtelo más tarde.",
          delivery:"No se pudo enviar el mensaje. Inténtelo más tarde."
        };
        throw new Error(locale==="es" ? (messages[result.code] || "No se pudo enviar el mensaje. Inténtelo de nuevo.") : (result.message || "Não foi possível enviar a mensagem."));
      }

      setFeedback({
        type: "success",
        message:
          "Mensagem enviada com sucesso. Nossa equipe entrará em contato.",
      });

      form.reset();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Não foi possível enviar a mensagem. Tente novamente.",
      });
    } finally {
      setTurnstileToken(null); setResetKey(v=>v+1);
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="contato"
      className={styles.contactSection}
    >
      <div className={styles.contactContainer}>
        <div className={styles.contactIntro}>
          <div className={styles.contactHomeRow}>
            <Link href="/" className={styles.contactHomeLink}>
              <ArrowRightIcon />
              {locale === "es" ? "Volver al inicio" : "Voltar à página inicial"}
            </Link>
          </div>
          <span className={styles.contactEyebrow}>{t(locale,"FALE COM A OPTICOM")}</span>

          <h2>{t(locale,"Vamos construir novas")}{" "}<br />
            <strong>{t(locale,"possibilidades juntos.")}</strong>
          </h2>

          <p>{t(locale,"Se você representa uma ótica e deseja conhecer nossas soluções, tornar-se parceiro ou falar com nossa equipe comercial, entre em contato.")}</p>
        </div>

        <form
          className={styles.contactForm}
          onSubmit={handleSubmit}
        >
          <div className={styles.contactFormGrid}>
            <label className={styles.contactField}>
              <span>{t(locale,"NOME")}</span>
              <input
                type="text"
                name="name"
                placeholder={t(locale,"Seu nome")}
                required
              />
            </label>

            <label className={styles.contactField}>
              <span>{t(locale,"ÓTICA / EMPRESA")}</span>
              <input
                type="text"
                name="company"
                placeholder={t(locale,"Nome da empresa")}
                required
              />
            </label>

            <label className={styles.contactField}>
              <span>WHATSAPP</span>
              <input
                type="tel"
                name="whatsapp"
                placeholder="(00) 00000-0000"
                required
              />
            </label>

            <label className={styles.contactField}>
              <span>E-MAIL</span>
              <input
                type="email"
                name="email"
                placeholder={t(locale,"seu@email.com")}
                required
              />
            </label>

            <label className={styles.contactField}>
              <span>{t(locale,"CIDADE")}</span>
              <input
                type="text"
                name="city"
                placeholder={t(locale,"Sua cidade")}
              />
            </label>

            <label className={styles.contactField}>
              <span>ESTADO</span>
              <input
                type="text"
                name="state"
                placeholder={t(locale,"UF")}
                maxLength={2}
              />
            </label>
          </div>

          <label className={styles.contactField}>
            <span>{t(locale,"ASSUNTO")}</span>
            <select
              name="subject"
              defaultValue="parceiro"
            >
              <option value="parceiro">{t(locale,"Quero ser parceiro da Opticom")}</option>

              <option value="produtos">{t(locale,"Quero conhecer produtos e soluções")}</option>

              <option value="comercial">{t(locale,"Atendimento comercial")}</option>

              <option value="outro">{t(locale,"Outro assunto")}</option>
            </select>
          </label>

          <label className={styles.contactField}>
            <span>{t(locale,"MENSAGEM")}</span>
            <textarea
              name="message"
              rows={4}
              placeholder={t(locale,"Como podemos ajudar?")}
              required
            />
          </label>

          {feedback && (
            <p
              role="status"
              aria-live="polite"
            >
              {t(locale,feedback.message)}
            </p>
          )}

          <ContactSecurity siteKey={siteKey} lang={locale} onToken={onSecurityToken} resetKey={resetKey}/>
          <button
            type="submit"
            className={styles.contactSubmit}
            disabled={isSubmitting || !siteKey || !turnstileToken}
          >
            <span>
              {isSubmitting
                ? "ENVIANDO..."
                : t(locale,"ENVIAR MENSAGEM")}
            </span>

            <ArrowRightIcon
              className={styles.contactSubmitIcon}
            />
          </button>
        </form>
      </div>
    </section>
  );
}

/* =========================================================
   FOOTER
   ========================================================= */

export function Footer() {
  const locale = useLocale();

  return (
    <footer
      className={styles.footer}
    >
      <div className={styles.footerMain}>
        <div className={styles.footerBrand}>
          <div className={styles.footerLogoWrapper}>
            <Image
              src="/images/opticom-lab.svg"
              alt={t(locale,"Opticom Laboratório Óptico")}
              width={190}
              height={62}
              className={styles.footerLogo}
            />
          </div>

          <p>{t(locale,"Tecnologia, qualidade e precisão")}<br />{t(locale,"a serviço da visão.")}</p>

          <div className={styles.socialLinks}>
            <a
             href="https://www.instagram.com/opticomlab"
              target="_blank"
               rel="noopener noreferrer"
              aria-label={t(locale,"Instagram da Opticom")}
              >
              <InstagramIcon />
              </a>

            <a
            href="https://www.facebook.com/share/1D1fem3L3N/?mibextid=wwXIfr"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(locale,"Facebook da Opticom")}
            >
            <FacebookIcon />
            </a>

            <a href="#" aria-label="LinkedIn">
              <LinkedinIcon />
            </a>

            <a
            href="https://www.youtube.com/@Opticomlab"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(locale,"YouTube da Opticom")}
              >
              <YoutubeIcon />
            </a>
          </div>
        </div>

        <div className={styles.footerColumn}>
          <h3>{t(locale,"PRODUTOS")}</h3>

          <Link href="/produtos#progressivas">{t(locale,"Lentes Progressivas")}</Link>
          <Link href="/produtos/hayamax-single">{t(locale,"Lentes Monofocais")}</Link>
          <Link href="/produtos/hayamax-myo-safe">{t(locale,"Lentes Controle de Miopia")}</Link>
          <Link href="/produtos/hayamax-optivision-ia">{t(locale,"Lentes Inteligentes")}</Link>
          <Link href="/produtos#ocupacionais">{t(locale,"Lentes Ocupacionais")}</Link>
          <Link href="/produtos">{t(locale,"Ver Todos")}</Link>
        </div>

        <div
          id="tratamentos"
          className={styles.footerColumn}
        >
          <h3>{t(locale,"TRATAMENTOS")}</h3>

          <Link href="/tratamentos#premium">{locale === "es" ? "Antirreflejo Premium" : "Antirreflexo Premium"}</Link>
          <Link href="/tratamentos#start">Start</Link>
          <Link href="/tratamentos#safe">Safe</Link>
          <Link href="/tratamentos#sky">Sky</Link>
          <Link href="/tratamentos">Ver todos</Link>
        </div>

        <div
          id="empresa"
          className={styles.footerColumn}
        >
          <h3>EMPRESA</h3>

          <Link href="/quem-somos">{t(locale,"Quem Somos")}</Link>
          <Link href="/nossa-historia">{t(locale,"Nossa História")}</Link>
          <Link href="#">{t(locale,"Missão e Valores")}</Link>
          <Link href="/trabalhe-conosco">{t(locale,"Trabalhe Conosco")}</Link>
          <a href={localizeHref(locale,"/visiontechday")}>Vision Tech Day 2027</a>
        </div>

        <div className={styles.footerColumn}>
          <h3>{t(locale,"CONTATO")}</h3>

          <a href="tel:+554333250600">
            43 3325-0600
          </a>

          <a href="mailto:contato@opticom.com.br">
            contato@opticom.com.br
          </a>

          <a
  href="https://www.google.com/maps/search/?api=1&query=Rua%20Bartolomeu%20Bueno%2C%20226%2C%20Vila%20Ipiranga%2C%20Londrina%2C%20PR"
  target="_blank"
  rel="noopener noreferrer"
  className={styles.footerAddress}
>
  Rua Bartolomeu Bueno, 226
  <br />
  Vila Ipiranga — Londrina/PR
  <br />
  <strong>{t(locale,"Ver localização no Google Maps")}</strong>
</a>
          <span>{t(locale,"Atendemos todo o Brasil")}</span>
        </div>

        <div className={styles.newsletter}>
          <h3>{locale==="es"?"CONTACTO":"CONTATO"}</h3>
          <p>{locale==="es"?"Conozca nuestras soluciones y novedades.":"Conheça nossas soluções e novidades."}</p>
          <a href={localizeHref(locale,"/contato")} className={styles.productLink}>{locale==="es"?"Hable con Opticom":"Fale com a Opticom"} <ArrowRightIcon /></a>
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
   HOME PAGE
   ========================================================= */

function VisionTechDaySection() {
  const locale = useLocale();

  return (
    <section
      id="eventos"
      className={styles.eventSection}
      aria-labelledby="home-event-title"
    >
      <div className={styles.sectionContainer}>
        <div className={styles.eventCard}>
          <div className={styles.eventCopy}>
            <span className={styles.eventEyebrow}>{t(locale,"EVENTOS OPTICOM · PRÓXIMA EDIÇÃO")}</span>
            <h2 id="home-event-title">Vision Tech Day <span>2027</span></h2>
            <p>{t(locale,"Tecnologia, conhecimento e visão de futuro para o mercado óptico.")}</p>
          </div>
          <div className={styles.eventAction}>
            <a href={localizeHref(locale,"/visiontechday")} className={styles.eventLink}>{t(locale,"Conheça o Vision Tech Day")}<ArrowRightIcon className={styles.eventArrow} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Opticom() {
  const locale = useLocale();

  // The fragment is a navigation target, not a permanent indication of the
  // current section. Keep deep links intact until the target has been reached,
  // then remove the stale fragment when scrolling fully outside that target.
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    let observer: IntersectionObserver | undefined;

    function observeCurrentAnchor() {
      observer?.disconnect();
      observer = undefined;
      const hash = window.location.hash;
      if (!hash) return;
      let id: string;
      try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
      const target = document.getElementById(id);
      if (!target || !target.closest("main, footer")) return;

      let reached = false;
      const currentObserver = new IntersectionObserver(([entry]) => {
        if (!entry || window.location.hash !== hash) return;
        if (entry.isIntersecting) {
          reached = true;
        } else if (reached) {
          // Preserve the current history entry, locale, query and Next.js state.
          window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
          currentObserver.disconnect();
        }
      });
      observer = currentObserver;
      observer.observe(target);
    }

    observeCurrentAnchor();
    window.addEventListener("hashchange", observeCurrentAnchor);
    return () => {
      observer?.disconnect();
      window.removeEventListener("hashchange", observeCurrentAnchor);
    };
  }, [locale]);

  return (
    <div className={styles.site}>
      <Header launchHeader />
      <main>
        <DualFaceLaunch />
        <TrustBar />
        <HeroSection />
        <ProductsSection />
        <TechnologySection />
        <ProcessSection />
        <PartnerSection />
        <VisionTechDaySection />
      </main>

      <Footer />
    </div>
  );
}