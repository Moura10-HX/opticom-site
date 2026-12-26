import { handleCareersRequest } from "@/lib/careers-request";
export const runtime="nodejs";
export async function POST(request:Request){return handleCareersRequest(request);}
