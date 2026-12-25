"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import styles from "./Header.module.css";

const navigationItems = [
  { label: "Edição 2026", href: "#edicao-2026" },
  {
    label: "Palestrantes",
    href: "#palestrantes",
  },
  {
    label: "Programação",
    href: "#programacao",
  },
  {
    label: "Informações",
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
          aria-label="Voltar ao início do Vision Tech Day"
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
          aria-label="Navegação do Vision Tech Day"
        >
          {navigationItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={styles.navigationLink}
              onClick={closeMenu}
            >
              {item.label}
            </a>
          ))}

          <a
            href="/"
            className={styles.mobileCta}
            onClick={closeMenu}
          >
            Site da Opticom
          </a>
        </nav>

        <div className={styles.actions}>
          <a
            href="/"
            className={styles.cta}
            onClick={closeMenu}
          >
            Site da Opticom
          </a>

          <button
            type="button"
            className={styles.menuButton}
            onClick={() =>
              setIsMenuOpen((current) => !current)
            }
            aria-label={
              isMenuOpen
                ? "Fechar menu de navegação"
                : "Abrir menu de navegação"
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