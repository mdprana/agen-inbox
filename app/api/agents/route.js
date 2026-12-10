import { requireSheets, readAgents, errorResponse } from '../../../lib/google.js';
export async function GET() {
  try {
    const rows = await readAgents(await requireSheets());
    const counts = new Map(); rows.forEach(r => counts.set(JSON.stringify([r.sheet,r.email]), (counts.get(JSON.stringify([r.sheet,r.email]))||0)+1));
    return Response.json({agents:rows.map(r => ({email:r.email, name:r.name, status:r.status, sheet:r.sheet, city:r.city, district:r.district, village:r.village, writable:r.statusColumn >= 0 && counts.get(JSON.stringify([r.sheet,r.email])) === 1, duplicate:counts.get(JSON.stringify([r.sheet,r.email]))>1}))}, {headers:{'Cache-Control':'no-store'}});
  } catch(e) { return errorResponse(e); }
}
