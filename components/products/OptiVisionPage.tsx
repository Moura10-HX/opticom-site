"use client";
import { useLocale, t, localizeHref, LocalizedLink } from "@/lib/i18n";

import Image from "next/image";
const Link = LocalizedLink;

import styles from "./OptiVisionPage.module.css";

function ArrowRightIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 12H19"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      <path
        d="M13 6L19 12L13 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function OptiVisionPage() {
  const locale = useLocale();

  return (
    <section className={styles.section}>
      <div
        className={styles.backgroundGlow}
        aria-hidden="true"
      />

      <div className={styles.container}>
        {/* =====================================================
            CONTEÚDO
        ===================================================== */}

        <div className={styles.content}>
          <div className={styles.launchInfo}>
            <span className={styles.eyebrowLine} />

            <div className={styles.launchText}>
              <span className={styles.eyebrow}>{t(locale,"LANÇAMENTO OPTIVISION IA")}</span>

              <span className={styles.launchDate}>{t(locale,"DISPONÍVEL A PARTIR DE 03/08")}</span>
            </div>
          </div>

          <h2 className={styles.title}>{t(locale,"A inteligência artificial")}<span>{t(locale," aplicada à visão.")}</span>
          </h2>

          <p className={styles.description}>{t(locale,"HayaMax OptiVision IA representa uma nova geração de lentes progressivas, desenvolvida para unir personalização, tecnologia avançada e uma experiência visual ainda mais natural.")}</p>

          <Link
            href="/produtos/hayamax-optivision-ia"
            className={styles.button}
          >
            <span>{t(locale,"CONHEÇA O OPTIVISION IA")}</span>
            <ArrowRightIcon />
          </Link>
        </div>

        {/* =====================================================
            ÁREA VISUAL
        ===================================================== */}

        <div className={styles.visual}>
          <div className={styles.imageFrame}>
            <Image
              src="/products/hayamax/optivision-IA-banner.webp"
              alt="HayaMax OptiVision IA"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 55vw"
              className={styles.image}
            />
          </div>

          <div className={styles.highlight}>
            <span className={styles.highlightLabel}>{t(locale,"NOVA GERAÇÃO DE LENTES")}</span>

            <p>{t(locale,"Hiperpersonalização baseada nos hábitos e no estilo de vida de cada usuário, com decisões técnicas orientadas por IA.")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}