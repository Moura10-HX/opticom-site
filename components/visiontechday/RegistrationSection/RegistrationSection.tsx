"use client";

import {  ChangeEvent,  FormEvent,  useState,} from "react";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MapPin,
  Sparkles,
} from "lucide-react";

import styles from "./RegistrationSection.module.css";

type SubmitStatus = "idle" | "loading" | "success" | "error";

interface ApiResponse {
  success: boolean;
  message: string;
}

export default function RegistrationSection() {
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [message, setMessage] = useState("");
  function handleNameChange(
  event: ChangeEvent<HTMLInputElement>,
) {
  event.currentTarget.value =
    event.currentTarget.value.replace(
      /[^\p{L}\p{M}\s.'’\-]/gu,
      "",
    );
}

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
  fullName: String(
    formData.get("fullName") || "",
  ),

  email: String(
    formData.get("email") || "",
  ),

  whatsapp: String(
    formData.get("whatsapp") || "",
  ),

  city: String(
    formData.get("city") || "",
  ),

  opticalStore: String(
    formData.get("opticalStore") || "",
  ),
};

    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/visiontechday/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Não foi possível concluir sua inscrição.",
        );
      }

      setStatus("success");
      setMessage(
        data.message || "Inscrição realizada com sucesso.",
      );

      form.reset();
    } catch (error) {
      setStatus("error");

      setMessage(
        error instanceof Error
          ? error.message
          : "Ocorreu um erro inesperado. Tente novamente.",
      );
    }
  }

  return (
    <section
  className={styles.section}
  id="programacao"
  aria-labelledby="registration-title"
  >
      <div
        className={styles.backgroundGlow}
        aria-hidden="true"
      />

      <div
        className={styles.backgroundGrid}
        aria-hidden="true"
      />

      <div className={styles.container}>
        <div className={styles.content}>
          <div className={styles.badge}>
            <Sparkles aria-hidden="true" />

            <span>Inscrições abertas</span>
          </div>

          <h2
            className={styles.title}
            id="registration-title"
          >
            Garanta sua vaga no

            <span>Vision Tech Day</span>
          </h2>

          <p className={styles.description}>
            Participe de uma tarde de tecnologia, conhecimento e
            visão de futuro para o mercado óptico. Um encontro
            exclusivo para profissionais que desejam acompanhar as
            transformações do setor e descobrir novas oportunidades.
          </p>

          <div className={styles.benefits}>
            <div className={styles.benefit}>
              <CheckCircle2 aria-hidden="true" />

              <span>Conteúdo voltado ao mercado óptico</span>
            </div>

            <div className={styles.benefit}>
              <CheckCircle2 aria-hidden="true" />

              <span>Palestrantes com experiência no setor</span>
            </div>

            <div className={styles.benefit}>
              <CheckCircle2 aria-hidden="true" />

              <span>Tecnologia aplicada ao futuro das óticas</span>
            </div>

            <div className={styles.benefit}>
              <CheckCircle2 aria-hidden="true" />

              <span>Networking e novas oportunidades</span>
            </div>
          </div>

          <div className={styles.eventInfo}>
            <div className={styles.infoCard}>
              <CalendarDays aria-hidden="true" />

              <div>
                <small>Data</small>

                <strong>01 de agosto de 2026</strong>
              </div>
            </div>

            <div className={styles.infoCard}>
              <Clock3 aria-hidden="true" />

              <div>
                <small>Horário</small>

                <strong>Início às 14h</strong>
              </div>
            </div>

            <div className={styles.infoCard}>
              <MapPin aria-hidden="true" />

              <div>
                <small>Local</small>

                <strong>
                  Av. Tiradentes, 501 — Auditório do Twin Towers,
                  Londrina-PR
                </strong>
              </div>
            </div>
          </div>
        </div>

        <div
  className={styles.formCard}
  id="inscricao"
>
          <header className={styles.formHeader}>
            <span className={styles.formBadge}>
              Vagas limitadas
            </span>

            <h3>Faça sua inscrição</h3>

            <p>
              Preencha seus dados para confirmar sua participação no
              Vision Tech Day.
            </p>
          </header>

          <form
            className={styles.form}
            id="registration-form"
            onSubmit={handleSubmit}
          >
            <div className={styles.field}>
              <label htmlFor="fullName">
                Nome completo
              </label>

              <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Digite seu nome completo"
              autoComplete="name"
              minLength={3}
              maxLength={100}
              onChange={handleNameChange}
              disabled={status === "loading"}
              title="Utilize somente letras no nome."
              required
              />
            </div>
              <div className={styles.field}>
  <label htmlFor="email">
    E-mail
  </label>

  <input
    id="email"
    name="email"
    type="email"
    placeholder="seuemail@exemplo.com"
    autoComplete="email"
    inputMode="email"
    maxLength={150}
    disabled={status === "loading"}
    required
  />
</div>
            <div className={styles.field}>
              <label htmlFor="whatsapp">
                WhatsApp
              </label>

              <input
                id="whatsapp"
                name="whatsapp"
                type="tel"
                placeholder="(43) 99999-9999"
                autoComplete="tel"
                inputMode="tel"
                disabled={status === "loading"}
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="city">
                Cidade
              </label>

              <input
                id="city"
                name="city"
                type="text"
                placeholder="Digite sua cidade"
                autoComplete="address-level2"
                disabled={status === "loading"}
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="opticalStore">
                Qual ótica você representa?
              </label>

              <input
                id="opticalStore"
                name="opticalStore"
                type="text"
                placeholder="Digite o nome da ótica"
                autoComplete="organization"
                disabled={status === "loading"}
                required
              />
            </div>

            <button
              className={styles.submitButton}
              type="submit"
              disabled={status === "loading"}
            >
              {status === "loading" ? (
                <>
                  <LoaderCircle
                    className={styles.loadingIcon}
                    aria-hidden="true"
                  />

                  Enviando inscrição...
                </>
              ) : (
                "Confirmar minha inscrição"
              )}
            </button>

            {message && (
              <div
                className={`${styles.formMessage} ${
                  status === "success"
                    ? styles.successMessage
                    : styles.errorMessage
                }`}
                role={status === "error" ? "alert" : "status"}
                aria-live="polite"
              >
                {message}
              </div>
            )}

            <p className={styles.disclaimer}>
              Ao enviar seus dados, você concorda com o uso das
              informações exclusivamente para organização e
              comunicação relacionadas ao Vision Tech Day.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}