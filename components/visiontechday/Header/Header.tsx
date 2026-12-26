"use client";

import { useLocale, tr, localizeHref } from "@/lib/i18n";

import Image from "next/image";
import { useEffect, useState } from "react";

import styles from "./Header.module.css";

const navigationItems = [
  { label: ["Edição 2026", "Edición 2026"], href: "#edicao-2026" },
  {
    label: ["Palestrantes", "Ponentes"],
    href: "#palestrantes",
  },
  {
    label: ["Programação", "Programa"],
    href: "#programacao",
  },
  {
    label: ["Informações", "Información"],
    href: "#informacoes",
  },
];

function MenuIcon({ open }: { open: boolean }) {
  return (
    <span
      className={`${styles.menuIcon} ${
        open ? styles.menuIconOpen : ""
      }`}
      aria-hidden="true"
    >
      <span />
      <span />
      <span />
    </span>
  );
}

export default function Header() {
  const locale = useLocale();
  const t = (pt: string, es: string) => tr(locale, pt, es);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);


  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 900) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen
      ? "hidden"
      : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  function scrollToTop() {
    setIsMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <header
  id="topo"
  className={`${styles.header} ${
    isScrolled ? styles.headerScrolled : ""
  }`}
>
      <div className={styles.container}>
        <button
          type="button"
          className={styles.logoButton}
          onClick={scrollToTop}
          aria-label={t("Voltar ao início do Vision Tech Day", "Volver al inicio de Vision Tech Day")}
        >
          <Image
            src="/visiontechday/logos/opticom-lab.svg"
            alt="Opticom Lab Óptico"
            width={154}
            height={48}
            priority
            className={styles.logo}
          />
        </button>

        <nav
          id="vision-tech-day-navigation"
          className={`${styles.navigation} ${
            isMenuOpen ? styles.navigationOpen : ""
          }`}
          aria-label={t("Navegação do Vision Tech Day", "Navegación de Vision Tech Day")}
        >
          {navigationItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={styles.navigationLink}
              onClick={closeMenu}
            >
              {t(item.label[0], item.label[1])}
            </a>
          ))}

          <a
            href={localizeHref(locale, "/")}
            className={styles.mobileCta}
            onClick={closeMenu}
          >
            {t("Site da Opticom", "Sitio de Opticom")}
          </a>
        </nav>

        <div className={styles.actions}>
          <a
            href={localizeHref(locale, "/")}
            className={styles.cta}
            onClick={closeMenu}
          >
            {t("Site da Opticom", "Sitio de Opticom")}
          </a>

          <button
            type="button"
            className={styles.menuButton}
            onClick={() =>
              setIsMenuOpen((current) => !current)
            }
            aria-label={
              isMenuOpen
                ? t("Fechar menu de navegação", "Cerrar menú de navegación")
                : t("Abrir menu de navegação", "Abrir menú de navegación")
            }
            aria-expanded={isMenuOpen}
            aria-controls="vision-tech-day-navigation"
          >
            <MenuIcon open={isMenuOpen} />
          </button>
        </div>
      </div>
    </header>
  );
}