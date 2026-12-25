import {validProtocol} from "./crypto.mjs";
import {notification} from "./domain.mjs";
// Pilot has no outgoing email; real sender may only be integrated in a separately
// authorized release after verified sender, TTL/retry and incident review.
export function validateOpaqueNotification(message){
 const protocol=typeof message?.idempotencyKey==="string"?message.idempotencyKey.replace(/^opticom-cadastro-/,""):"";
 if(!validProtocol(protocol))return false;
 const expected=notification(protocol);
 return JSON.stringify(message)===JSON.stringify(expected);
}
export function pilotNotificationEnabled(){return false;}
export async function dispatchOpaqueNotification(message,send){
 if(!validateOpaqueNotification(message)||!pilotNotificationEnabled())return false;
 // Future approval must enable only the exact opaque message and use a verified
 // sender + provider idempotency key, never registration payloads.
 return send(message);
}
