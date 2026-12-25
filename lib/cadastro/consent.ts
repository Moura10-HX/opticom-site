// The disclosure and version are the same on browser and server. Never accept
// a client-supplied version or free-form declaration in the receipt.
export const transferConsentVersion = "opticom-cadastro-2026-12-25-v1";
export const transferConsentText = "Sou o próprio sócio administrador, li o aviso de privacidade e autorizo especificamente o envio e tratamento dos meus dados (inclusive CPF e data de nascimento) nos Estados Unidos pelo Resend e pelos prestadores necessários ao envio e à segurança do cadastro, para análise da minha solicitação pela Opticom. Sei que posso optar pelo cadastro diretamente com o Financeiro e revogar esta autorização.";
export type TransferConsent = { version: typeof transferConsentVersion; accepted: true; acceptedAt: string };
export function parseTransferConsent(value:unknown,now=Date.now()):TransferConsent|null{
  if(!value||typeof value!=="object"||Array.isArray(value))return null;
  const data=value as Record<string,unknown>;
  if(data.version!==transferConsentVersion||data.accepted!==true||typeof data.acceptedAt!=="string"||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/.test(data.acceptedAt))return null;
  const time=Date.parse(data.acceptedAt);
  if(!Number.isFinite(time)||new Date(time).toISOString()!==data.acceptedAt||time>now+300000||time<now-86400000)return null;
  return {version:transferConsentVersion,accepted:true,acceptedAt:data.acceptedAt};
}
