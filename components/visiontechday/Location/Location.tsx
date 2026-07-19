"use client";

import {
  CalendarDays,
  Clock3,
  MapPin,
  MessageCircle,
} from "lucide-react";

import styles from "./Location.module.css";

const mapsUrl =
  "https://www.google.com/maps/search/?api=1&query=Av.+Tiradentes,+501,+Londrina,+PR";

export default function Location() {
  const shareWhatsApp = () => {
    const message = encodeURIComponent(
      `🚀 Vamos juntos para o Vision Tech Day 2026!

A Opticom preparou um evento exclusivo para empresários, gestores e profissionais do mercado óptico.

📅 01 de agosto de 2026
🕑 14h00
📍 Auditório do Twin Towers
Av. Tiradentes, 501
Londrina - PR

✅ Faça sua inscrição gratuita:

https://www.opticom.com.br/visiontechday#inscricao`
    );

    window.open(
      `https://wa.me/?text=${message}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <section
      className={styles.section}
      id="informacoes"
      aria-labelledby="location-title"
    >
      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>
            Informações do evento
          </span>

          <h2
            className={styles.title}
            id="location-title"
          >
            Localização e detalhes
          </h2>
        </header>

        <div className={styles.card}>
          <div className={styles.eventDetails}>
            <div className={styles.infoItem}>
              <span className={styles.icon}>
                <CalendarDays aria-hidden="true" />
              </span>

              <div>
                <small>Data</small>
                <strong>01 de agosto de 2026</strong>
              </div>
            </div>

            <div className={styles.infoItem}>
              <span className={styles.icon}>
                <Clock3 aria-hidden="true" />
              </span>

              <div>
                <small>Horário</small>
                <strong>14h00</strong>
              </div>
            </div>

            <div className={styles.infoItem}>
              <span className={styles.icon}>
                <MapPin aria-hidden="true" />
              </span>

              <div>
                <small>Local</small>

                <strong>
                  Av. Tiradentes, 501
                  <br />
                  Auditório do Twin Towers
                  <br />
                  Londrina — PR
                </strong>
              </div>
            </div>

            <a
              className={styles.mapButton}
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
            >
              Ver no mapa
            </a>
            <a
            className={styles.whatsappButton}
            href="https://wa.me/554333250600?text=Olá!%20Gostaria%20de%20mais%20informações%20sobre%20o%20Vision%20Tech%20Day%202026."
             target="_blank"
            rel="noreferrer"
            >
           <MessageCircle aria-hidden="true" />
            <span>Mais informações</span>
          </a>
          </div>
          
          <div className={styles.mapWrapper}>
            <iframe
              className={styles.map}
              title="Localização do Vision Tech Day"
              src="https://www.google.com/maps?q=Av.%20Tiradentes%20501%20Londrina%20PR&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className={styles.share}>
            <h3>Convide um amigo</h3>

            <p>
              Para estar com você nesta expriência.
              Compartilhe agora no botão abaixo!
            </p>

            <button
              type="button"
              className={styles.inviteButton}
              onClick={shareWhatsApp}
              aria-label="Convidar um amigo pelo WhatsApp"
            >
              <MessageCircle aria-hidden="true" />
              <span>CONVIDAR UM AMIGO</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}