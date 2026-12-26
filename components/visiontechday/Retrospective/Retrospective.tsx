"use client";

import { useLocale, tr } from "@/lib/i18n";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./Retrospective.module.css";

const imageBase = "/visiontechday/retrospectiva-2026/";

const photos = [
  { file: "palestra-gestao.webp", caption: ["Conhecimento que gera resultados", "Conocimiento que genera resultados"], alt: ["Palestrante apresentando conteúdo sobre gestão e resultados no palco.", "Ponente presentando contenidos de gestión y resultados en el escenario."], width: 1600, height: 1060 },
  { file: "auditorio.webp", caption: ["Profissionais conectados pelo conhecimento", "Profesionales conectados por el conocimiento"], alt: ["Participantes sentados no auditório acompanhando uma apresentação na primeira edição do Vision Tech Day.", "Participantes sentados en el auditorio durante una presentación de la primera edición de Vision Tech Day."], width: 1600, height: 1060 },
  { file: "conexoes.webp", caption: ["Conexões e troca de experiências", "Conexiones e intercambio de experiencias"], alt: ["Participantes conversando em frente à projeção de boas-vindas do evento.", "Participantes conversando frente a la proyección de bienvenida del evento."], width: 1600, height: 1060 },
  { file: "publico.webp", caption: ["Aprendizado em conjunto", "Aprendizaje en conjunto"], alt: ["Público acompanhando uma apresentação no auditório.", "Público asistiendo a una presentación en el auditorio."], width: 1060, height: 1600 },
  { file: "tecnologia-optica.webp", caption: ["Tecnologia aplicada à visão", "Tecnología aplicada a la visión"], alt: ["Apresentação de tecnologia de lentes oftálmicas no palco do evento.", "Presentación de tecnología de lentes oftálmicas en el escenario del evento."], width: 1060, height: 1600 },
  { file: "momento-evento.webp", caption: ["Momentos especiais", "Momentos especiales"], alt: ["Participantes registrando um momento do encontro em frente ao painel de apresentação.", "Participantes capturando un momento del encuentro frente al panel de presentación."], width: 1600, height: 1060 },
  { file: "recepcao.webp", caption: ["Boas-vindas à primeira edição", "Bienvenida a la primera edición"], alt: ["Participantes na recepção, ao lado da identificação do Vision Tech Day.", "Participantes en la recepción, junto al identificador de Vision Tech Day."], width: 1060, height: 1600 },
];

export default function Retrospective() {
  const locale = useLocale();
  const t = (pt: string, es: string) => tr(locale, pt, es);
  const [selected, setSelected] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  function openPhoto(index: number, trigger: HTMLButtonElement) {
    setSelected(index);
    triggerRef.current = trigger;
    dialogRef.current?.showModal();
  }

  function changePhoto(delta: number) {
    setSelected((index) => (index + delta + photos.length) % photos.length);
  }

  return (
    <section id="edicao-2026" aria-labelledby="retrospective-title" className={styles.section}>
      <div className={styles.container}>
        <header className={styles.intro}>
          <div>
            <span className={styles.eyebrow}>{t("RETROSPECTIVA · PRIMEIRA EDIÇÃO", "RETROSPECTIVA · PRIMERA EDICIÓN")}</span>
            <h2 id="retrospective-title">{t("A primeira edição", "La primera edición")}<br className={styles.desktopBreak} /> {t("já deixou sua marca.", "ya dejó su huella.")}</h2>
          </div>
          <div className={styles.info}>
            <span className={styles.date}>{t("01 DE AGOSTO DE 2026 · LONDRINA/PR", "1 DE AGOSTO DE 2026 · LONDRINA/PR")}</span>
            <p>{t("O Vision Tech Day nasceu para conectar profissionais do mercado óptico. Na primeira edição, reunimos pessoas em torno do conhecimento, da inovação e da troca de experiências para fortalecer o futuro do setor.", "Vision Tech Day nació para conectar a los profesionales del mercado óptico. En la primera edición, reunimos a personas en torno al conocimiento, la innovación y el intercambio de experiencias para fortalecer el futuro del sector.")}</p>
          </div>
        </header>
        <div className={styles.gallery} aria-label={t("Galeria de fotos da primeira edição do Vision Tech Day", "Galería de fotos de la primera edición de Vision Tech Day")}>
          {photos.map((photo, index) => (
            <button
              className={styles.photo}
              type="button"
              key={photo.file}
              aria-label={`${t("Ampliar foto:", "Ampliar foto:")} ${t(photo.caption[0], photo.caption[1])}`}
              onClick={(event) => openPhoto(index, event.currentTarget)}
            >
              <div className={styles.imageWrap}>
                <Image
                  src={imageBase + photo.file}
                  alt={t(photo.alt[0], photo.alt[1])}
                  width={photo.width}
                  height={photo.height}
                  sizes={index === 0 ? "(max-width: 760px) 92vw, 66vw" : "(max-width: 760px) 46vw, 33vw"}
                  className={styles.photoImage}
                />
              </div>
              <div className={styles.caption}>
                <span>{t(photo.caption[0], photo.caption[1])}</span>
                <span className={styles.expand} aria-hidden="true">＋</span>
              </div>
            </button>
          ))}
        </div>
        <div className={styles.footer}>
          <p>{t("Registros reais do Vision Tech Day 2026. Selecione uma foto para ampliá-la.", "Imágenes reales de Vision Tech Day 2026. Seleccione una foto para ampliarla.")}</p>
          <a href="#informacoes" className={styles.nextEdition}>{t("Conheça a próxima edição", "Conozca la próxima edición")} <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <dialog
        ref={dialogRef}
        className={styles.viewer}
        aria-label={t("Fotos do Vision Tech Day 2026", "Fotos de Vision Tech Day 2026")}
        onClose={() => triggerRef.current?.focus()}
        onClick={(e) => { if (e.target === e.currentTarget) dialogRef.current?.close(); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") { e.preventDefault(); changePhoto(-1); }
          if (e.key === "ArrowRight") { e.preventDefault(); changePhoto(1); }
        }}
      >
        <div className={styles.viewerInner}>
          <div className={styles.viewerToolbar}>
            <span aria-live="polite">{selected + 1} / {photos.length}</span>
            <button type="button" aria-label={t("Fechar galeria", "Cerrar galería")} onClick={() => dialogRef.current?.close()}>✕</button>
          </div>
          <Image src={imageBase + photos[selected].file} alt={t(photos[selected].alt[0], photos[selected].alt[1])} width={photos[selected].width} height={photos[selected].height} sizes="(max-width: 760px) 92vw, 1000px" className={styles.viewerImage} />
          <div className={styles.viewerBottom}>
            <button type="button" aria-label={t("Foto anterior", "Foto anterior")} onClick={() => changePhoto(-1)}>←</button>
            <p aria-live="polite">{t(photos[selected].caption[0], photos[selected].caption[1])}</p>
            <button type="button" aria-label={t("Próxima foto", "Siguiente foto")} onClick={() => changePhoto(1)}>→</button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
