import Link from "next/link";
import styles from "./UpcomingEdition.module.css";

export default function UpcomingEdition() {
  return (
    <section id="informacoes" className={styles.section} aria-labelledby="edition-title">
      <div className={styles.container}>
        <span className={styles.eyebrow}>VISION TECH DAY 2027</span>
        <h2 id="edition-title">Uma nova edição está chegando.</h2>
        <p className={styles.intro}>
          O encontro da Opticom voltado ao conhecimento, à tecnologia e ao futuro
          do mercado óptico. Acompanhe esta página para conferir as novidades.
        </p>
        <div className={styles.grid}>
          <article id="programacao" className={styles.card}>
            <h3>Programação</h3>
            <p>A programação será divulgada após a confirmação dos detalhes do evento.</p>
          </article>
          <article id="palestrantes" className={styles.card}>
            <h3>Palestrantes</h3>
            <p>Os convidados da edição de 2027 serão anunciados em breve.</p>
          </article>
          <article id="inscricao" className={styles.card}>
            <h3>Inscrições</h3>
            <p>As inscrições ainda não estão abertas. A data de abertura será divulgada nesta página.</p>
          </article>
        </div>
        <Link className={styles.link} href="/">Voltar ao site da Opticom <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}
