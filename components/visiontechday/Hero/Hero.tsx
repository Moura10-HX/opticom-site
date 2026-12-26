"use client";

import Image from "next/image";
import styles from "./Hero.module.css";

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function Hero() {
  const scrollToInformation = () => {
    const informationSection =
      document.getElementById("informacoes");

    if (!informationSection) return;

    informationSection.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section
      className={styles.hero}
      aria-labelledby="vision-tech-day-title"
    >
      <div
        className={styles.backgroundGrid}
        aria-hidden="true"
      />

      <div
        className={styles.glowTop}
        aria-hidden="true"
      />

      <div
        className={styles.glowBottom}
        aria-hidden="true"
      />

      <div className={styles.container}>
        <div className={styles.content}>
          <span className={styles.badge}>
            <span
              className={styles.badgeDot}
              aria-hidden="true"
            />

            Próxima edição • 2027
          </span>

          <h1
            id="vision-tech-day-title"
            className={styles.title}
          >
            <span className={styles.titleVision}>
              Vision
            </span>

            <span className={styles.titleTech}>
              Tech Day
            </span>

            <span className={styles.titleYear}>
              2027
            </span>
          </h1>

          <p className={styles.slogan}>
            Tecnologia, conhecimento e visão de futuro
            para <strong>Óticas.</strong>
          </p>

          <p className={styles.description}>
            Um encontro criado para empresários, gestores
            e profissionais que desejam acompanhar as
            transformações do setor óptico, ampliar seus
            conhecimentos e preparar seus negócios para o
            futuro.
          </p>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={scrollToInformation}
            >
              <span>Saiba mais</span>
              <ArrowIcon />
            </button>

            <span className={styles.registrationNote}>
              Inscrições ainda não abertas
            </span>
          </div>
        </div>

        <div className={styles.visualStack}>
          <div className={styles.visual}>
            <div
              className={styles.visualGlow}
              aria-hidden="true"
            />

            <div
              className={styles.visualLines}
              aria-hidden="true"
            />

            <div className={styles.imageFrame}>
              <Image
                src="/visiontechday/retrospectiva-2026/auditorio.webp"
                alt="Registro real do público assistindo às apresentações do Vision Tech Day 2026"
                fill
                priority
                sizes="(max-width: 1100px) 92vw, 52vw"
                className={styles.heroImage}
              />

              <div
                className={styles.imageOverlay}
                aria-hidden="true"
              />

              <div className={styles.eventCard}>
                <span className={styles.eventCardLabel}>
                  Registro da edição 2026
                </span>

                <strong>
                  O futuro da óptica começa aqui.
                </strong>
              </div>
            </div>
          </div>

          <div className={styles.organizersWrapper}>
            <div className={styles.organizers}>
              <div className={styles.organizer}>
                <span className={styles.organizerLabel}>
                  Realização
                </span>

                <div className={styles.logoWrapper}>
                  <Image
                    src="/visiontechday/logos/opticom-lab.svg"
                    alt="Opticom Lab Óptico"
                    width={270}
                    height={85}
                    className={styles.opticomLogo}
                  />
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
}