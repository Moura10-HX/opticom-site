import { NextResponse } from "next/server";
import { parseContact, sendContactEmail } from "@/lib/contact-mail";

export async function POST(request: Request) {
  try {
    const contact = parseContact(await request.json());
    if (!contact) return NextResponse.json(
      { success: false, message: "Preencha todos os campos obrigatórios." },
      { status: 400 }
    );

    const id = await sendContactEmail(contact);
    if (!id) return NextResponse.json(
      { success: false, message: "Não foi possível enviar a mensagem." },
      { status: 500 }
    );

    return NextResponse.json(
      { success: true, message: "Mensagem enviada com sucesso.", id },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Erro interno ao processar a mensagem." },
      { status: 500 }
    );
  }
}
