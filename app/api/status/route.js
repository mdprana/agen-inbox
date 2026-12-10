import { requireSheets, writeStatus, errorResponse } from '../../../lib/google.js';
import { checkOrigin, jsonBody } from '../../../lib/auth.js';
import { email as normalizeEmail } from '../../../lib/helpers.js';
const errors = {
  STATUS_INPUT_REQUIRED:[400,'Email dan status wajib diisi.'],
  STATUS_EMAIL_INVALID:[400,'Alamat email tidak valid.'],
  STATUS_SHEET_INVALID:[400,'Sheet tidak valid. Pilih ulang agen.'],
  STATUS_TARGET_NOT_FOUND:[404,'Agen tidak ditemukan. Muat ulang daftar agen.'],
  STATUS_TARGET_AMBIGUOUS:[409,'Email duplikat pada target penyimpanan. Perbaiki data sebelum menyimpan.']
};
export async function POST(request) {
  try {
    checkOrigin(request);
    const session = await requireSheets();
    const {email, status, field, sheet} = await jsonBody(request);
    if (typeof email !== 'string' || typeof status !== 'string') throw {code:'STATUS_INPUT_REQUIRED'};
    let address;
    try { address = normalizeEmail(email); } catch { throw {code:'STATUS_EMAIL_INVALID'}; }
    if (sheet !== undefined && (typeof sheet !== 'string' || !sheet.trim())) throw {code:'STATUS_SHEET_INVALID'};
    return Response.json(await writeStatus(session, address, status, field || 'status', sheet), {headers:{'Cache-Control':'no-store'}});
  } catch(e) {
    if (Object.hasOwn(errors,e?.code)) {
      const [status,error] = errors[e.code];
      return Response.json({error,code:e.code}, {status,headers:{'Cache-Control':'no-store'}});
    }
    return errorResponse(e);
  }
}
