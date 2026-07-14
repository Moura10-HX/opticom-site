import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      name,
      company,
      whatsapp,
      email,
      city,
      state,
      subject,
      message,
    } = body;

    if (!name || !company || !whatsapp || !email || !message) {
      return NextResponse.json(
        {
          success: false,
          message: "Preencha todos os campos obrigatórios.",
        },
        { status: 400 }
      );
    }

    const subjectLabels: Record<string, string> = {
      parceiro: "Quero ser parceiro da Opticom",
      produtos: "Quero conhecer produtos e soluções",
      comercial: "Atendimento comercial",
      outro: "Outro assunto",
    };

    const selectedSubject =
      subjectLabels[subject] || "Contato pelo site da Opticom";

    const { data, error } = await resend.emails.send({
      from: "Opticom Site <onboarding@resend.dev>",
      to: [process.env.CONTACT_EMAIL || "emourajunior@hotmail.com"],
      replyTo: email,
      subject: `[Site Opticom] ${selectedSubject}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #061b4f; line-height: 1.6;">
          <h2>Novo contato pelo site da Opticom</h2>

          <p><strong>Nome:</strong> ${name}</p>
          <p><strong>Ótica / Empresa:</strong> ${company}</p>
          <p><strong>WhatsApp:</strong> ${whatsapp}</p>
          <p><strong>E-mail:</strong> ${email}</p>
          <p><strong>Cidade:</strong> ${city || "Não informado"}</p>
          <p><strong>Estado:</strong> ${state || "Não informado"}</p>
          <p><strong>Assunto:</strong> ${selectedSubject}</p>

          <hr />

          <p><strong>Mensagem:</strong></p>
          <p>${message}</p>
        </div>
      `,
    });

    if (error) {
      console.error("Erro do Resend:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Não foi possível enviar a mensagem.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Mensagem enviada com sucesso.",
        id: data?.id,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro na API de contato:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Erro interno ao processar a mensagem.",
      },
      { status: 500 }
    );
  }
}