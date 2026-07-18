import { NextResponse } from "next/server";

export const runtime = "nodejs";

interface RegistrationPayload {
  fullName?: string;
  email?: string;
  whatsapp?: string;
  city?: string;
  opticalStore?: string;
}

function normalizeText(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().replace(/\s+/g, " ");
}

function normalizeEmail(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().toLowerCase();
}

function normalizeWhatsapp(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  return value.replace(/\D/g, "");
}

function isValidFullName(value: string): boolean {
  const validNamePattern =
    /^[\p{L}\p{M}.'’\-]+(?:\s+[\p{L}\p{M}.'’\-]+)*$/u;

  return value.length >= 3 && validNamePattern.test(value);
}

function isValidEmail(value: string): boolean {
  const emailPattern =
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  return emailPattern.test(value);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RegistrationPayload;

    const fullName = normalizeText(body.fullName);
    const email = normalizeEmail(body.email);
    const whatsapp = normalizeWhatsapp(body.whatsapp);
    const city = normalizeText(body.city);
    const opticalStore = normalizeText(body.opticalStore);

    if (
      !fullName ||
      !email ||
      !whatsapp ||
      !city ||
      !opticalStore
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Preencha todos os campos obrigatórios.",
        },
        {
          status: 400,
        },
      );
    }

    if (!isValidFullName(fullName)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Informe um nome válido, utilizando somente letras.",
        },
        {
          status: 400,
        },
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Informe um endereço de e-mail válido.",
        },
        {
          status: 400,
        },
      );
    }

    if (whatsapp.length < 10 || whatsapp.length > 13) {
      return NextResponse.json(
        {
          success: false,
          message: "Informe um WhatsApp válido com DDD.",
        },
        {
          status: 400,
        },
      );
    }

    if (city.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "Informe uma cidade válida.",
        },
        {
          status: 400,
        },
      );
    }

    if (opticalStore.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "Informe o nome da ótica ou empresa.",
        },
        {
          status: 400,
        },
      );
    }

    const webhookUrl =
      process.env.VISIONTECHDAY_WEBHOOK_URL;

    if (!webhookUrl) {
      console.error(
        "A variável VISIONTECHDAY_WEBHOOK_URL não foi configurada.",
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "O sistema de inscrições ainda não está configurado.",
        },
        {
          status: 500,
        },
      );
    }

    const registrationData = {
      fullName,
      email,
      whatsapp,
      city,
      opticalStore,
      registeredAt: new Date().toISOString(),
      source: "Landing Page Vision Tech Day",
    };

    const webhookResponse = await fetch(webhookUrl, {
      method: "POST",

      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },

      body: JSON.stringify(registrationData),

      cache: "no-store",
    });

    if (!webhookResponse.ok) {
      console.error(
        "Erro ao enviar inscrição para a planilha:",
        webhookResponse.status,
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Não foi possível concluir sua inscrição. Tente novamente.",
        },
        {
          status: 502,
        },
      );
    }

    const webhookResult = await webhookResponse
      .json()
      .catch(() => null);

    if (webhookResult?.success === false) {
      return NextResponse.json(
        {
          success: false,
          message:
            webhookResult.message ||
            "Não foi possível concluir sua inscrição.",
        },
        {
          status: 400,
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Inscrição realizada com sucesso. Esperamos você no Vision Tech Day!",
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      "Erro ao processar inscrição:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Ocorreu um erro inesperado. Tente novamente em instantes.",
      },
      {
        status: 500,
      },
    );
  }
}