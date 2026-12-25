import { createHash, timingSafeEqual } from "node:crypto";
import { Resend } from "resend";
import { result, previewMode } from "@/lib/cadastro/server";
import { isVerifiedSenderConfigured, registrationRecipient } from "@/lib/cadastro/mail";

export const runtime = "nodejs";

// Temporary commissioning check, disabled unless a short-lived, high-entropy
// authorization digest is explicitly provisioned on the production server.
// The fixed test message contains no personal/customer data.
export async function POST(request: Request) {
  const configuration = process.env.CADASTRO_TEST_AUTH || "";
  const [digest, expiry] = configuration.split(":");
  const expiryMs = Number(expiry);
  const bearer = request.headers.get("authorization") || "";
  const supplied = bearer.startsWith("Bearer ") ? bearer.slice(7) : "";
  if (previewMode() || !/^[a-f0-9]{64}$/.test(digest || "") ||
      !Number.isSafeInteger(expiryMs) || Date.now() >= expiryMs ||
      expiryMs - Date.now() > 2 * 60 * 60 * 1000 || !/^[a-f0-9]{64}$/.test(supplied)) {
    return result({error:"Não encontrado."},404);
  }
  const given = createHash("sha256").update(supplied).digest();
  if (!timingSafeEqual(given, Buffer.from(digest,"hex"))) return result({error:"Não encontrado."},404);
  const key = process.env.CADASTRO_RESEND_API_KEY;
  const sender = process.env.CADASTRO_FROM_EMAIL;
  if (!key || !isVerifiedSenderConfigured(sender)) return result({error:"Remetente não configurado."},503);
  try {
    const sent = await new Resend(key).emails.send({
      from: "Opticom Cadastro <"+sender+">",
      to: [registrationRecipient],
      subject: "Teste de envio — Cadastro Opticom",
      text: "Teste técnico do envio de cadastros. Nenhum dado real de cliente foi utilizado. Favor desconsiderar.",
    }, {idempotencyKey:"opticom-cadastro-commissioning-20261225"});
    if (sent.error || !sent.data?.id) return result({error:"Provedor não aceitou o teste."},503);
    return result({success:true,id:sent.data.id});
  } catch {
    return result({error:"Não foi possível enviar o teste."},503);
  }
}
