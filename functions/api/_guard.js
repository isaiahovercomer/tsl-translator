// 配額以 D1 原子更新；任何設定或資料庫錯誤都拒絕請求。
const reply = (error, status) => Response.json({ error }, { status });
async function count(db, key, limit, expires) {
  return db.prepare(`INSERT INTO quota (key, count, expires) VALUES (?, 1, ?)
    ON CONFLICT(key) DO UPDATE SET count = count + 1 WHERE count < ? RETURNING count`)
    .bind(key, expires, limit).first();
}
export async function guard(request, env, kind, code) {
  const secret = kind === 'collect' ? env.COLLECT_CODE : env.API_CODE;
  if (!secret || !env.LIMITS_DB) return reply('服務尚未設定授權或用量限制', 503);
  if (request.headers.get('origin') && request.headers.get('origin') !== new URL(request.url).origin) return reply('不允許跨來源請求', 403);
  const ip = request.headers.get('cf-connecting-ip');
  if (!ip) return reply('無法確認連線來源', 403);
  try {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
    const hash = Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, '0')).join('');
    const now = Date.now(), minute = Math.floor(now / 60000), day = Math.floor(now / 86400000);
    if (!await count(env.LIMITS_DB, `ip:${hash}:${minute}`, 10, (minute + 1) * 60000)) return reply('請求太頻繁，請稍後再試', 429);
    if ((kind === 'collect' ? code : request.headers.get('x-access-code')) !== secret) return reply(kind === 'collect' ? '收集碼不對' : '雲端使用碼不正確', 403);
    if (!await count(env.LIMITS_DB, `${kind}:${day}`, kind === 'collect' ? 500 : 10000, (day + 1) * 86400000)) return reply('今日用量已達上限', 429);
    // 過期紀錄可清除；每 100 次請求最多嘗試一次。
    if (Math.random() < 0.01) await env.LIMITS_DB.prepare('DELETE FROM quota WHERE expires < ?').bind(now).run();
    return null;
  } catch { return reply('用量限制暫時無法使用，請稍後再試', 503); }
}
export async function readLimited(request, max) {
  if (Number(request.headers.get('content-length')) > max) throw new RangeError('too large');
  const reader = request.body?.getReader(); if (!reader) return new Uint8Array();
  const chunks = []; let size = 0;
  while (true) { const {done,value} = await reader.read(); if (done) break; size += value.length; if (size > max) { await reader.cancel(); throw new RangeError('too large'); } chunks.push(value); }
  const bytes = new Uint8Array(size); let offset = 0; for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; } return bytes;
}
