export const statuses=["received","review","approved","rejected","abandoned"];
export const DAY=86400000,RETENTION_DAYS=90;
export function eligibleForPurge(meta,now){return meta.holdReason===null&&(meta.status==="approved"?meta.transferAt!==null&&meta.transferAt<=now:meta.lastReviewAt<=now-RETENTION_DAYS*DAY)}
export function change(meta,mutation,now){const out={...meta,version:meta.version+1};
 if(mutation.type==="status"){const possible={received:["review","rejected","abandoned"],review:["review","approved","rejected","abandoned"],approved:[],rejected:["review"],abandoned:["review"]};if(!possible[meta.status]?.includes(mutation.status))return null;return {...out,status:mutation.status,lastReviewAt:now}}
 if(mutation.type==="transfer"){if(meta.status!=="approved"||meta.transferAt!==null||mutation.confirm!==true)return null;return {...out,transferAt:now,lastReviewAt:now}}
 if(mutation.type==="hold"){if(!["legal_obligation","rights_claim"].includes(mutation.reason)||!Number.isFinite(mutation.reviewAt)||mutation.reviewAt<=now)return null;return {...out,holdReason:mutation.reason,holdReviewAt:mutation.reviewAt}}
 if(mutation.type==="release_hold"){if(!meta.holdReason||mutation.confirm!==true)return null;return {...out,holdReason:null,holdReviewAt:null}}return null;
}
export function notification(protocol){return {to:["financeiro@opticom.com.br"],subject:"[Opticom] Novo cadastro disponível",text:"Há um novo cadastro disponível para análise.\nProtocolo: "+protocol+"\nAcesse sua conta: https://www.opticom.com.br/cadastro/administracao\nNão responda com dados pessoais.",idempotencyKey:"opticom-cadastro-"+protocol}}
