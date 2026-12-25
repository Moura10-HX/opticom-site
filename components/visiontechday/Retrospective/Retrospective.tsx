"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./Retrospective.module.css";

const imageBase = "/visiontechday/retrospectiva-2026/";

const photos = [
  { file: "palestra-gestao.webp", caption: "Conhecimento que gera resultados", alt: "Palestrante apresentando conteúdo sobre gestão e resultados no palco.", width: 1600, height: 1060 },
  { file: "auditorio.webp", caption: "Profissionais conectados pelo conhecimento", alt: "Participantes sentados no auditório acompanhando uma apresentação na primeira edição do Vision Tech Day.", width: 1600, height: 1060 },
  { file: "conexoes.webp", caption: "Conexões e troca de experiências", alt: "Participantes conversando em frente à projeção de boas-vindas do evento.", width: 1600, height: 1060 },
  { file: "publico.webp", caption: "Aprendizado em conjunto", alt: "Público acompanhando uma apresentação no auditório.", width: 1060, height: 1600 },
  { file: "tecnologia-optica.webp", caption: "Tecnologia aplicada à visão", alt: "Apresentação de tecnologia de lentes oftálmicas no palco do evento.", width: 1060, height: 1600 },
  { file: "momento-evento.webp", caption: "Momentos especiais", alt: "Participantes registrando um momento do encontro em frente ao painel de apresentação.", width: 1600, height: 1060 },
  { file: "recepcao.webp", caption: "Boas-vindas à primeira edição", alt: "Participantes na recepção, ao lado da identificação do Vision Tech Day.", width: 1060, height: 1600 },
];

export default function Retrospective() {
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
            <span className={styles.eyebrow}>RETROSPECTIVA · PRIMEIRA EDIÇÃO</span>
            <h2 id="retrospective-title">A primeira edição<br className={styles.desktopBreak} /> já deixou sua marca.</h2>
          </div>
          <div className={styles.info}>
            <span className={styles.date}>01 DE AGOSTO DE 2026 · LONDRINA/PR</span>
            <p>O Vision Tech Day nasceu para conectar profissionais do mercado óptico. Na primeira edição, reunimos pessoas em torno do conhecimento, da inovação e da troca de experiências para fortalecer o futuro do setor.</p>
          </div>
        </header>
        <div className={styles.gallery} aria-label="Galeria de fotos da primeira edição do Vision Tech Day">
          {photos.map((photo, index) => (
            <button
              className={styles.photo}
              type="button"
              key={photo.file}
              aria-label={`Ampliar foto: ${photo.caption}`}
              onClick={(event) => openPhoto(index, event.currentTarget)}
            >
              <div className={styles.imageWrap}>
                <Image
                  src={imageBase + photo.file}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes={index === 0 ? "(max-width: 760px) 92vw, 66vw" : "(max-width: 760px) 46vw, 33vw"}
                  unoptimized
                  className={styles.photoImage}
                />
              </div>
              <div className={styles.caption}>
                <span>{photo.caption}</span>
                <span className={styles.expand} aria-hidden="true">＋</span>
              </div>
            </button>
          ))}
        </div>
        <div className={styles.footer}>
          <p>Registros reais do Vision Tech Day 2026. Selecione uma foto para ampliá-la.</p>
          <a href="#informacoes" className={styles.nextEdition}>Conheça a próxima edição <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <dialog
        ref={dialogRef}
        className={styles.viewer}
        aria-label="Fotos do Vision Tech Day 2026"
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
            <button type="button" aria-label="Fechar galeria" onClick={() => dialogRef.current?.close()}>✕</button>
          </div>
          <Image src={imageBase + photos[selected].file} alt={photos[selected].alt} width={photos[selected].width} height={photos[selected].height} unoptimized className={styles.viewerImage} />
          <div className={styles.viewerBottom}>
            <button type="button" aria-label="Foto anterior" onClick={() => changePhoto(-1)}>←</button>
            <p aria-live="polite">{photos[selected].caption}</p>
            <button type="button" aria-label="Próxima foto" onClick={() => changePhoto(1)}>→</button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
