"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./DualFaceLaunch.module.css";

const copy = {
  pt: {
    eyebrow: "HAYAMAX · LANÇAMENTO · JANEIRO DE 2027",
    logoAlt: "DualFace — Tecnologia inovadora",
    title: "Duas superfícies. Uma nova perspectiva.",
    description:
      "A tecnologia DualFace integra as duas superfícies da lente progressiva freeform para ampliar os campos visuais.",
    gain: "de ganho, em média*",
    fields: "Campos intermediário e de perto",
    action: "Conheça a DualFace",
    visualCaption: "ENGENHARIA ÓPTICA · PONTO A PONTO",
    note: "* Média calculada por mapeamento digital, comparada a lentes freeform sem tecnologia de bloco parabólico.",
  },
  es: {
    eyebrow: "HAYAMAX · LANZAMIENTO · ENERO DE 2027",
    logoAlt: "DualFace — Tecnología innovadora",
    title: "Dos superficies. Una nueva perspectiva.",
    description:
      "La tecnología DualFace integra las dos superficies de la lente progresiva freeform para ampliar los campos visuales.",
    gain: "de ganancia, en promedio*",
    fields: "Campos de visión intermedia y de cerca",
    action: "Conozca DualFace",
    visualCaption: "INGENIERÍA ÓPTICA · PUNTO A PUNTO",
    note: "* Promedio calculado mediante mapeo digital, en comparación con lentes freeform sin tecnología de bloque parabólico.",
  },
};

export default function DualFaceLaunch({ language }: { language?: string }) {
  const pathname = usePathname();
  const isSpanish = language
    ? language.toLowerCase().startsWith("es")
    : pathname === "/es" || pathname?.startsWith("/es/");
  const t = isSpanish ? copy.es : copy.pt;
  const href = (isSpanish ? "/es" : "") + "/produtos/hayamax-dualface";

  return (
    <section id="lancamento-dualface" className={styles.section} aria-labelledby="home-dualface-title">
      <div className={styles.panel}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}><span aria-hidden="true" />{t.eyebrow}</p>
          <Image
            src="/products/hayamax/dualface-logo-transparente.svg"
            width={850}
            height={250}
            alt={t.logoAlt}
            className={styles.mark}
            unoptimized
          />
          <h2 id="home-dualface-title">{t.title}</h2>
          <p className={styles.description}>{t.description}</p>
          <div className={styles.stat}>
            <strong>+30<small>%</small></strong>
            <p><b>{t.gain}</b><br />{t.fields}</p>
          </div>
          <Link href={href} prefetch={false} className={styles.cta}>
            {t.action}
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
        <div className={styles.art} aria-hidden="true">
          <Image
            src="/products/hayamax/dualface-malha-optica.webp"
            width={1520}
            height={1160}
            sizes="(max-width: 760px) 88vw, (max-width: 1100px) 44vw, 600px"
            alt=""
            className={styles.lens}
          />
          <span>{t.visualCaption}</span>
        </div>
        <p className={styles.note}>{t.note}</p>
      </div>
    </section>
  );
}
