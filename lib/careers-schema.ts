// Shared size/area definitions; no sender/recipient or environment secrets in client bundles.
export const CAREERS_PDF_LIMIT=3*1024*1024;
export const CAREERS_BODY_LIMIT=4*Math.ceil(CAREERS_PDF_LIMIT/3)+8192;
export const careersAreas=["producao","comercial","administrativo","outra"] as const;
export type CareersArea=typeof careersAreas[number];
