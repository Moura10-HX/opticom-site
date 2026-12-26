// Direct Resend API for outbound-only contact messages. No inbound MIME
// parser or SDK dependency is required. Registration keeps its dedicated key.
type Contact = {
  name: string; company: string; whatsapp: string; email: string;
  city: string; state: string; subject: string; message: string;
};

export function parseContact(value: unknown): Contact | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const fields = ["name", "company", "whatsapp", "email", "city", "state", "subject", "message"] as const;
  const contact = {} as Contact;
  for (const field of fields) {
    const raw = record[field];
    const max = field === "message" ? 10_000 : 320;
    if (raw != null && (typeof raw !== "string" || raw.length > max)) return null;
    contact[field] = typeof raw === "string" ? raw.trim() : "";
  }
  if (!contact.name || !contact.company || !contact.whatsapp || !contact.email || !contact.message || /[\x00-\x1f\x7f]/.test(contact.email) ||
      !/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(contact.email)) return null;
  return contact;
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, character =>
  ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[character]!));

export async function sendContactEmail(contact: Contact, env: NodeJS.ProcessEnv = process.env, send: typeof fetch = fetch): Promise<string | null> {
  const key = env.RESEND_API_KEY;
  if (!key) return null;
  const subjects = new Map([
    ["parceiro", "Quero ser parceiro da Opticom"],
    ["produtos", "Quero conhecer produtos e soluções"],
    ["comercial", "Atendimento comercial"],
    ["outro", "Outro assunto"],
  ]);
  const selectedSubject = subjects.get(contact.subject) || "Contato pelo site da Opticom";
  const fields = [
    ["Nome", contact.name], ["Ótica / Empresa", contact.company],
    ["WhatsApp", contact.whatsapp], ["E-mail", contact.email],
    ["Cidade", contact.city || "Não informado"], ["Estado", contact.state || "Não informado"],
    ["Assunto", selectedSubject],
  ];
  const html = `<div style="font-family: Arial, sans-serif; color: #061b4f; line-height: 1.6;">
    <h2>Novo contato pelo site da Opticom</h2>
    ${fields.map(([label, value]) => `<p><strong>${label}:</strong> ${escapeHtml(value)}</p>`).join("")}
    <hr /><p><strong>Mensagem:</strong></p><p>${escapeHtml(contact.message).replace(/\r?\n/g, "<br />")}</p>
    </div>`;
  try {
    const result = await send("https://api.resend.com/emails", {
      method: "POST", cache: "no-store", redirect: "error",
      signal: AbortSignal.timeout(12000),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Opticom Site <onboarding@resend.dev>",
        to: [env.CONTACT_EMAIL || "emourajunior@hotmail.com"],
        reply_to: contact.email, subject: `[Site Opticom] ${selectedSubject}`, html,
      }),
    });
    if (!result.ok) {
      await result.body?.cancel().catch(() => {});
      return null;
    }
    const data: unknown = await result.json();
    if (!data || typeof data !== "object" || !("id" in data) || typeof data.id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.id)) return null;
    return data.id;
  } catch { return null; }
}
