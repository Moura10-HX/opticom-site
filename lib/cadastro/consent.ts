// The disclosure and version are the same on browser and server. Never accept
// a client-supplied version or free-form declaration in the receipt.
export const transferConsentVersion = "opticom-cadastro-2026-12-25-v3";
export const transferConsentText = "Concordo com o tratamento das informações fornecidas para realização do cadastro solicitado, estando de acordo com a LGPD 13709/2018 que será tratado os dados fornecidos pela empresa Opticom laboratório óptico Ltda.";
export const transferConsentDisclosure = "Ao marcar o aceite, autorizo especificamente, como sócio administrador, o envio e tratamento dos meus dados, incluindo CPF e data de nascimento, nos Estados Unidos pelo Resend e prestadores necessários à análise do cadastro pela Opticom.";
export type TransferConsent = { version: typeof transferConsentVersion; accepted: true; acceptedAt: string };
export function parseTransferConsent(value:unknown,now=Date.now()):TransferConsent|null{
  if(!value||typeof value!=="object"||Array.isArray(value))return null;
  const data=value as Record<string,unknown>;
  if(data.version!==transferConsentVersion||data.accepted!==true||typeof data.acceptedAt!=="string"||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/.test(data.acceptedAt))return null;
  const time=Date.parse(data.acceptedAt);
  if(!Number.isFinite(time)||new Date(time).toISOString()!==data.acceptedAt||time>now+300000||time<now-86400000)return null;
  return {version:transferConsentVersion,accepted:true,acceptedAt:data.acceptedAt};
}
