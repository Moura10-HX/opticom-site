import Image from "next/image";

import styles from "./SpeakersSection.module.css";

const speakers = [
  {
    name: "Breno Barbosa",
    description:
      "Especialista em tráfego para óticas.",
    image:
      "/visiontechday/speakers/breno-barbosa.webp",
  },
  {
    name: "Prof. Irineu Ricardo",
    description:
      "Professor e Optometrista.",
    image:
      "/visiontechday/speakers/irineu-ricardo.webp",
  },
  {
    name: "Orlando Optidados",
    description:
      "Empresário, palestrante e especialista em gestão para o varejo óptico",
    image:
      "/visiontechday/speakers/orlando-optidados.webp",
  },
];

export default function SpeakersSection() {
  return (
    <section
      className={styles.section}
      id="palestrantes"
      aria-labelledby="speakers-title"
    >
      <div
        className={styles.backgroundGlow}
        aria-hidden="true"
      />

      <div
        className={styles.backgroundPattern}
        aria-hidden="true"
      />

      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>
            Palestrantes confirmados
          </span>

          <h2
            className={styles.title}
            id="speakers-title"
          >
            Aprenda com quem é referência no setor
          </h2>
        </header>

        <div className={styles.grid}>
          {speakers.map((speaker) => (
            <article
              className={styles.card}
              key={speaker.name}
            >
              <div className={styles.imageWrapper}>
                <Image
                  src={speaker.image}
                  alt={speaker.name}
                  fill
                  sizes="(max-width: 900px) 100vw, 33vw"
                  className={styles.image}
                />
              </div>

              <div className={styles.content}>
                <h3 className={styles.name}>
                  {speaker.name}
                </h3>

                <span
                  className={styles.nameAccent}
                  aria-hidden="true"
                />

                <p className={styles.description}>
                  {speaker.description}
                </p>

              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}