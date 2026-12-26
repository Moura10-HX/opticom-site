"use client";

import { useLocale, tr, localizeHref } from "@/lib/i18n";

import styles from "./UpcomingEdition.module.css";

export default function UpcomingEdition() {
  const locale = useLocale();
  const t = (pt: string, es: string) => tr(locale, pt, es);
  return (
    <section id="informacoes" className={styles.section} aria-labelledby="edition-title">
      <div className={styles.container}>
        <span className={styles.eyebrow}>VISION TECH DAY 2027</span>
        <h2 id="edition-title">{t("Uma nova edição está chegando.", "Se acerca una nueva edición.")}</h2>
        <p className={styles.intro}>
          {t("O encontro da Opticom voltado ao conhecimento, à tecnologia e ao futuro do mercado óptico. Acompanhe esta página para conferir as novidades.", "El encuentro de Opticom dedicado al conocimiento, la tecnología y el futuro del mercado óptico. Visite esta página para conocer las novedades.")}
        </p>
        <div className={styles.grid}>
          <article id="programacao" className={styles.card}>
            <h3>{t("Programação", "Programa")}</h3>
            <p>{t("A programação será divulgada após a confirmação dos detalhes do evento.", "El programa se anunciará una vez confirmados los detalles del evento.")}</p>
          </article>
          <article id="palestrantes" className={styles.card}>
            <h3>{t("Palestrantes", "Ponentes")}</h3>
            <p>{t("Os convidados da edição de 2027 serão anunciados em breve.", "Los invitados de la edición de 2027 se anunciarán próximamente.")}</p>
          </article>
          <article id="inscricao" className={styles.card}>
            <h3>{t("Inscrições", "Inscripciones")}</h3>
            <p>{t("As inscrições ainda não estão abertas.", "Las inscripciones aún no están abiertas.")}</p>
          </article>
        </div>
        <a className={styles.link} href={localizeHref(locale, "/")}>{t("Voltar ao site da Opticom", "Volver al sitio de Opticom")} <span aria-hidden="true">→</span></a>
      </div>
    </section>
  );
}
