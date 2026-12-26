"use client";
import { useLocale, t, localizeHref, LocalizedLink } from "@/lib/i18n";


import { useEffect, useRef, useState } from "react";
import styles from "./DualFace.module.css";

type Playback = "ready" | "playing" | "paused" | "ended";

export function DualFaceFilm() {
  const locale = useLocale();

  const videoRef = useRef<HTMLVideoElement>(null);
  const [playback, setPlayback] = useState<Playback>("ready");

  useEffect(() => {
    const video = videoRef.current;
    if (
      !video ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ||
      !("IntersectionObserver" in window)
    ) return;

    // Reprodução silenciosa quando a entrada se torna visível.
    // Se o navegador impedir a reprodução automática, o botão continua disponível.
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      video.muted = true;
      void video.play().catch(() => {});
    }, { threshold: 0.2 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused && !video.ended) {
      video.pause();
      return;
    }
    if (video.ended) video.currentTime = 0;
    void video.play().catch(() => setPlayback("paused"));
  }

  const action = playback === "playing" ? "Pausar animação" :
    playback === "ended" ? "Reproduzir novamente" : "Reproduzir animação";

  return (
    <figure className={styles.film} aria-labelledby="dualface-film-caption">
      <div className={styles.filmBackdrop}>
        <video
          ref={videoRef}
          id="dualface-film"
          className={styles.filmVideo}
          muted
          playsInline
          preload="metadata"
          poster={locale==="es"?"/products/hayamax/dualface-filme-poster-v9-es.webp":"/products/hayamax/dualface-filme-poster-v9.webp"}
          aria-describedby="dualface-film-caption"
          aria-label={t(locale,"Animação da construção das duas superfícies e do mapa ilustrativo dos campos visuais da DualFace")}
          width={1440}
          height={810}
          onPlay={() => setPlayback("playing")}
          onPause={() => setPlayback(videoRef.current?.ended ? "ended" : "paused")}
          onEnded={() => setPlayback("ended")}
        >
          <source src={locale==="es"?"/products/hayamax/dualface-construcao-v9-es.mp4":"/products/hayamax/dualface-construcao-v9.mp4"} type="video/mp4" />{t(locale,"A descrição da tecnologia está disponível nesta página.")}</video>
      </div>
      <figcaption id="dualface-film-caption" className={styles.srOnly}>{t(locale,"Filme conceitual de 34 segundos; mapeamento ilustrativo, sem escala ou valores de prescrição.")}</figcaption>
        <div className={styles.filmOverlay}>
          <button type="button" className={styles.filmControl} onClick={togglePlayback}
            aria-controls="dualface-film" aria-label={t(locale,action)}>
            <svg aria-hidden="true" viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {playback === "playing" ? <><path d="M7 4v12"/><path d="M13 4v12"/></> :
                playback === "ended" ? <><path d="M4.6 5.4A7 7 0 1 1 3 11"/><path d="M3 3v5h5"/></> :
                  <path d="m7 4 9 6-9 6z" fill="currentColor" stroke="none"/>}
            </svg>
            <span>{t(locale,action)}</span>
          </button>
        </div>
    </figure>
  );
}
