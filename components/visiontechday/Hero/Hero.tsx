"use client";

import Image from "next/image";
import styles from "./Hero.module.css";

type EventInfoProps = {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
};

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7 2v3M17 2v3M3.5 9h17M5.5 4h13a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      <path d="M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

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

function EventInfo({
  icon,
  label,
  value,
  detail,
}: EventInfoProps) {
  return (
    <div className={styles.infoItem}>
      <span className={styles.infoIcon}>{icon}</span>

      <div className={styles.infoContent}>
        <span className={styles.infoLabel}>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </div>
  );
}

export default function Hero() {
  const scrollToRegistration = () => {
    const registrationSection =
      document.getElementById("inscricao");

    if (!registrationSection) return;

    registrationSection.scrollIntoView({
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

            Evento exclusivo para o mercado óptico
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
              2026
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

          <div
            className={styles.infoGrid}
            aria-label="Informações do evento"
          >
            <EventInfo
              icon={<CalendarIcon />}
              label="Data"
              value="01 de agosto"
              detail="Sábado • 2026"
            />

            <EventInfo
              icon={<ClockIcon />}
              label="Horário"
              value="14h00"
              detail="Início do evento"
            />

            <EventInfo
              icon={<LocationIcon />}
              label="Local"
              value="Twin Towers"
              detail="Av. Tiradentes, 501 • Londrina"
            />
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={scrollToRegistration}
            >
              <span>Quero participar</span>
              <ArrowIcon />
            </button>

            <span className={styles.registrationNote}>
              Inscrição gratuita • Vagas limitadas
            </span>
          </div>
        </div>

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
              src="/visiontechday/hero/hero.webp"
              alt="Ambiente tecnológico do Vision Tech Day"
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
                Vision Tech Day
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

            <span
              className={styles.organizerDivider}
              aria-hidden="true"
            />

            <div className={styles.organizer}>
              <span className={styles.organizerLabel}>
                Apoio
              </span>

              <div className={styles.logoWrapper}>
                <Image
                  src="/visiontechday/logos/fafiltec3.svg"
                  alt="Fafiltec"
                  width={235}
                  height={82}
                  className={styles.fafiltecLogo}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}