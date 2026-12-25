import {randomUUID} from "node:crypto";
import {writeFile} from "node:fs/promises";
import {digest,keyedDigest,randomToken} from "../../lib/portal/crypto.mjs";
// Owner runs on a trusted terminal; no DATABASE_URL needed. Only hash-only SQL
// is created. The raw one-time token is displayed exactly once on the TTY.
const useProvided=process.argv.includes("--use-token-env");
if(!useProvided&&(!process.stdin.isTTY||!process.stdout.isTTY)){console.error("Execute em terminal privado interativo; nenhum convite gerado.");process.exit(1);}
const email=process.argv[2]?.trim().toLowerCase(),role=process.argv[3]||"admin";
const rate=process.env.PORTAL_RATE_KEY;
if(!email||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||!["admin","finance"].includes(role)||!rate||!/^[A-Za-z0-9_-]{43}$/.test(rate))throw Error("Invalid invite configuration");
const key=Buffer.from(rate,"base64url");if(key.length!==32)throw Error("Invalid key");
const token=useProvided?process.env.PORTAL_INVITE_TOKEN:randomToken();if(!token||!/^[A-Za-z0-9_-]{43}$/.test(token))throw Error("Use a cryptographically random 32-byte base64url token");
const id=randomUUID(),tokenDigest=digest(token),loginDigest=keyedDigest(key,"login:"+email),expires=Date.now()+30*60*1000;
const sql="INSERT INTO portal_activations (id,token_digest,login_digest,role,expires_at) VALUES ('"+id+"','"+tokenDigest+"','"+loginDigest+"','"+role+"',"+expires+");\n";
await writeFile("portal-invite-hash-only.sql",sql,{flag:"wx",mode:0o600});
console.log("Importe portal-invite-hash-only.sql no banco piloto. Prazo: 30 minutos. Entregue ao titular, em canal privado, apenas o código abaixo. NÃO registre em logs ou arquivos. A chave TOTP será criada na ativação.");
if(!useProvided)console.log(token); else console.log("Convite externo usado sem exibir o valor.");
