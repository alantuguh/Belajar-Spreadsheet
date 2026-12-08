const bcrypt = require('bcryptjs');
const { q, send, getSession, setSession, clearSession, csrfOK, userView, handle } = require('./lib/common');

module.exports = handle(async function (req, res) {
  const action = req.query.action || '';
  if (req.method === 'GET' && action === 'session') {
    const s = getSession(req);
    const csrf = s ? s.csrf : setSession(res, null);
    return send(res, 200, { ok: true, user: s ? s.user : null, csrf });
  }
  if (req.method !== 'POST') return send(res, 405, { ok: false, message: 'Metode tidak diizinkan.' });
  const s = getSession(req);
  if (!csrfOK(req, s)) return send(res, 419, { ok: false, message: 'Sesi keamanan tidak valid. Muat ulang halaman.' });
  const b = req.body || {};

  if (action === 'register') {
    const name = String(b.full_name || '').trim();
    const email = String(b.email || '').trim().toLowerCase();
    const studentClass = String(b.student_class || '').trim();
    const password = String(b.password || '');
    if (name.length < 2 || name.length > 100 || !/^\S+@\S+\.\S+$/.test(email) || studentClass.length < 1 || studentClass.length > 30 || password.length < 8) {
      return send(res, 422, { ok: false, message: 'Periksa nama, email, kelas, dan password (minimal 8 karakter).' });
    }
    const exists = await q('SELECT id FROM users WHERE email=$1 LIMIT 1', [email]);
    if (exists.rows.length) return send(res, 409, { ok: false, message: 'Email sudah terdaftar.' });
    const r = await q(
      'INSERT INTO users(full_name,email,student_class,password_hash,role) VALUES($1,$2,$3,$4,$5) RETURNING id,full_name,email,student_class,role',
      [name, email, studentClass, await bcrypt.hash(password, 12), 'student']
    );
    const user = userView(r.rows[0]);
    const csrf = setSession(res, user);
    return send(res, 200, { ok: true, message: 'Pendaftaran berhasil. Selamat belajar!', user, csrf });
  }

  if (action === 'login') {
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    const r = await q('SELECT * FROM users WHERE email=$1 LIMIT 1', [email]);
    const u = r.rows[0];
    if (!u || !u.is_active || !(await bcrypt.compare(password, u.password_hash))) {
      return send(res, 401, { ok: false, message: 'Email atau password salah, atau akun tidak aktif.' });
    }
    const user = userView(u);
    const csrf = setSession(res, user);
    return send(res, 200, { ok: true, message: 'Berhasil masuk.', user, csrf });
  }

  if (action === 'logout') {
    clearSession(res);
    const csrf = setSession(res, null);
    return send(res, 200, { ok: true, message: 'Anda sudah keluar.', csrf });
  }

  return send(res, 404, { ok: false, message: 'Aksi tidak dikenal.' });
});
