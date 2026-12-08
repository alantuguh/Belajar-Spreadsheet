const { Pool } = require('pg');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.STORAGE_URL || process.env.STORAGE_URL_NON_POOLING || '';
const JWT_SECRET = process.env.JWT_SECRET || '';

let pool = null;
function db() {
  if (!DB_URL) throw new Error('DATABASE_URL belum di-set di Vercel (Settings → Environment Variables).');
  if (!pool) {
    pool = new Pool({
      connectionString: DB_URL,
      ssl: /sslmode=disable/i.test(DB_URL) ? false : { rejectUnauthorized: false },
      max: 4,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
  }
  return pool;
}
function q(text, params) { return db().query(text, params); }

const COOKIE = 'bss_session';

function send(res, status, data) {
  if (res.headersSent) return;
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8').json(data);
}
function parseCookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map(x => x.trim()).filter(Boolean).map(x => {
    const i = x.indexOf('=');
    return [x.slice(0, i), decodeURIComponent(x.slice(i + 1))];
  }));
}
function getSession(req) {
  if (!JWT_SECRET) return null;
  try { return jwt.verify(parseCookies(req)[COOKIE], JWT_SECRET); } catch { return null; }
}
function setSession(res, user) {
  if (!JWT_SECRET) throw new Error('JWT_SECRET belum di-set di Vercel (Settings → Environment Variables).');
  const csrf = crypto.randomBytes(24).toString('hex');
  const token = jwt.sign({ user, csrf }, JWT_SECRET, { expiresIn: '7d' });
  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly${secure}; SameSite=Lax; Max-Age=604800`);
  return csrf;
}
function clearSession(res) {
  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly${secure}; SameSite=Lax; Max-Age=0`);
}
function csrfOK(req, s) { return !!s && req.headers['x-csrf-token'] === s.csrf; }
function userView(u) {
  return { id: u.id, full_name: u.full_name, email: u.email, student_class: u.student_class, role: u.role };
}
function requireUser(req, res, role) {
  const s = getSession(req);
  if (!s || !s.user) { send(res, 401, { ok: false, message: 'Silakan masuk terlebih dahulu.' }); return null; }
  if (role && s.user.role !== role) {
    send(res, 403, { ok: false, message: role === 'teacher' ? 'Akses khusus guru.' : 'Fitur ini hanya untuk akun siswa.' });
    return null;
  }
  return s;
}
function handle(fn) {
  return async function (req, res) {
    try {
      await fn(req, res);
    } catch (e) {
      console.error('API error:', e);
      send(res, 500, { ok: false, message: 'Kesalahan server: ' + (e && e.message ? e.message : 'tidak diketahui') });
    }
  };
}

module.exports = { q, send, getSession, setSession, clearSession, csrfOK, userView, requireUser, handle };
