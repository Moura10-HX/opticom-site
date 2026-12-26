"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "./DualFaceLaunch.module.css";

const copy = {
  pt: {
    eyebrow: "HAYAMAX DUALFACE · LANÇAMENTO JANEIRO 2027",
    logoAlt: "DualFace — Tecnologia inovadora",
    title: "Uma tecnologia inovadora",
    accent: "para superar qualquer desafio.",
    description: "Hayamax DualFace, conheça e se surpreenda com os resultados.",
    action: "Conheça a DualFace",
    note: "Representação ilustrativa.",
    videoLabel: "Animação DualFace: base externa com potência dióptrica predefinida, desenho interno com engenharia digital, mapa ilustrativo dos campos visuais e lente transparente com marcações indeléveis.",
    play: "Reproduzir animação",
    pause: "Pausar animação",
    replay: "Reproduzir novamente",
  },
  es: {
    eyebrow: "HAYAMAX DUALFACE · LANZAMIENTO ENERO 2027",
    logoAlt: "DualFace — Tecnología innovadora",
    title: "Una tecnología innovadora",
    accent: "para superar cualquier desafío.",
    description: "Conozca Hayamax DualFace y sorpréndase con los resultados.",
    action: "Conozca DualFace",
    note: "Representación ilustrativa.",
    videoLabel: "Animación DualFace: base externa con potencia dióptrica predefinida, diseño interno con ingeniería digital, mapa ilustrativo de los campos visuales y lente transparente con marcas indelebles.",
    play: "Reproducir animación",
    pause: "Pausar animación",
    replay: "Volver a reproducir",
  },
};

type Playback = "ready" | "playing" | "paused" | "ended";

export default function DualFaceLaunch({ language }: { language?: string }) {
  const pathname = usePathname();
  const isSpanish = language
    ? language.toLowerCase().startsWith("es")
    : pathname === "/es" || pathname?.startsWith("/es/");
  const t = isSpanish ? copy.es : copy.pt;
  const href = (isSpanish ? "/es" : "") + "/produtos/hayamax-dualface";
  const media = "/products/hayamax/dualface-home-v8" + (isSpanish ? "-es" : "");
  const poster = "/products/hayamax/dualface-home-v4" + (isSpanish ? "-es" : "") + ".webp";
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playback, setPlayback] = useState<Playback>("ready");

  useEffect(() => {
    const video = videoRef.current;
    if (!video ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      video.muted = true;
      void video.play().catch(() => {});
    }, { threshold: 0.15 });
    observer.observe(video);
    return () => observer.disconnect();
  }, [media]);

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

  const control = playback === "playing" ? t.pause : playback === "ended" ? t.replay : t.play;

  return (
    <section id="lancamento-dualface" className={styles.section} aria-labelledby="home-dualface-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}><span aria-hidden="true" />{t.eyebrow}</p>
          <Image
            src="/products/hayamax/dualface-logo-transparente.svg"
            width={850}
            height={250}
            alt={t.logoAlt}
            className={styles.mark}
            unoptimized
            priority
          />
          <h1 id="home-dualface-title">{t.title} <span>{t.accent}</span></h1>
          <p className={styles.description}>{t.description}</p>
          <Link href={href} prefetch={false} className={styles.cta}>
            {t.action}
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
        <figure className={styles.art}>
          <div className={styles.videoStage}>
          <video
            key={media}
            id="home-dualface-video"
            ref={videoRef}
            className={styles.video}
            poster={poster}
            src={media + ".mp4"}
            muted playsInline preload="metadata"
            width={800} height={746}
            aria-label={t.videoLabel}
            onPlay={() => setPlayback("playing")}
            onPause={() => setPlayback(videoRef.current?.ended ? "ended" : "paused")}
            onEnded={() => setPlayback("ended")}
          />
          </div>
          <figcaption className={styles.controls}>
            <span className={styles.note}>{t.note}</span>
            <button type="button" onClick={togglePlayback} className={styles.control}
              aria-controls="home-dualface-video" aria-label={control}>
              <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {playback === "playing" ? <><path d="M7 4v12"/><path d="M13 4v12"/></> :
                  playback === "ended" ? <><path d="M4.6 5.4A7 7 0 1 1 3 11"/><path d="M3 3v5h5"/></> :
                    <path d="m7 4 9 6-9 6z" fill="currentColor" stroke="none"/>}
              </svg>
              {control}
            </button>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
