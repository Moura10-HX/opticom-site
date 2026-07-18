import {
  CalendarDays,
  Clock3,
  MapPin,
  MessageCircle,
} from "lucide-react";

import { FaInstagram } from "react-icons/fa";

import styles from "./Location.module.css";

const mapsUrl =
  "https://www.google.com/maps/search/?api=1&query=Av.+Tiradentes,+501,+Londrina,+PR";

const whatsappShareUrl =
  "https://wa.me/?text=Participe%20do%20Vision%20Tech%20Day%202026%20em%20Londrina!";

export default function Location() {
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
            <h3>Compartilhe este evento</h3>

            <p>
              Convide colegas e amigos para participar deste grande
              encontro.
            </p>

            <div className={styles.shareButtons}>
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Compartilhar no WhatsApp"
              >
                <MessageCircle aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              <a
                href="https://www.instagram.com/opticomlab/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram da Opticom"
              >
                <FaInstagram aria-hidden="true" />
                <span>Instagram</span>
              </a>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
}