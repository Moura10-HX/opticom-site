"use client";

import { useEffect, useRef } from "react";
import styles from "./DualFace.module.css";

export function DualFaceFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // A versão móvel e quem prefere movimento reduzido podem iniciar o filme
    // pelos controles nativos. O desktop começa apenas quando o filme é visível.
    if (
      !window.matchMedia("(min-width: 761px)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) return;

    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      video.muted = true;
      void video.play().catch(() => {
        // Caso o navegador bloqueie a reprodução, os controles continuam disponíveis.
      });
    }, { threshold: 0.35 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className={styles.film} aria-labelledby="dualface-film-caption">
      <div className={styles.filmFrame}>
        <video
          ref={videoRef}
          className={styles.filmVideo}
          controls
          muted
          playsInline
          preload="metadata"
          poster="/products/hayamax/dualface-filme-poster.webp"
          aria-label="Animação da construção das duas superfícies e do mapa ilustrativo dos campos visuais da DualFace"
          width={1440}
          height={810}
        >
          <source src="/products/hayamax/dualface-construcao-v8.mp4" type="video/mp4" />
          Seu navegador não consegue reproduzir este vídeo. A descrição da tecnologia está disponível nesta página.
        </video>
      </div>
      <figcaption id="dualface-film-caption" className={styles.filmCaption}>
        <span><i aria-hidden="true" /> ENGENHARIA ÓPTICA · PONTO A PONTO</span>
        <span>Filme conceitual · 34 segundos · sem escala</span>
      </figcaption>
    </figure>
  );
}
