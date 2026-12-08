const { q, send, requireUser, csrfOK, handle } = require('./lib/common');

const answerKeys = { 1: [1, 2, 1, 2, 0], 2: [1, 2, 0, 1, 2], 3: [0, 1, 1, 2, 3] };
const feedback = {
  1: ['Sel adalah pertemuan antara satu baris dan satu kolom.', 'Alamat sel ditulis dengan huruf kolom lalu nomor baris.', 'Rentang adalah kumpulan sel, misalnya A1:C5.', 'Baris ditandai nomor, sedangkan kolom ditandai huruf.', 'A sampai B adalah dua kolom, baris 1 sampai 3 adalah tiga baris.'],
  2: ['Rumus spreadsheet diawali tanda sama dengan (=).', 'SUM digunakan untuk menjumlahkan nilai dalam rentang.', 'AVERAGE menghitung nilai rata-rata.', 'MAX mengembalikan nilai terbesar.', 'IF menghasilkan nilai berdasarkan kondisi benar atau salah.'],
  3: ['Grafik kolom atau batang memudahkan perbandingan antarkategori.', 'Grafik garis membantu melihat perubahan atau tren dari waktu ke waktu.', 'Pilih data beserta labelnya sebelum menyisipkan grafik.', 'Judul harus menggambarkan data yang ditampilkan.', 'Nilai terbesar adalah 25 pada bulan Mei.'],
};

module.exports = handle(async function (req, res) {
  const s = requireUser(req, res, 'student');
  if (!s) return;
  const a = req.query.action || '';
  const b = req.body || {};
  if (req.method === 'POST' && !csrfOK(req, s)) return send(res, 419, { ok: false, message: 'Sesi keamanan tidak valid.' });

  if (a === 'quiz-submit' && req.method === 'POST') {
    const ch = Number(b.chapter);
    const answers = b.answers || [];
    if (!answerKeys[ch] || !Array.isArray(answers)) return send(res, 422, { ok: false, message: 'Data kuis tidak valid.' });
    let correct = 0;
    const details = answerKeys[ch].map((key, i) => {
      const ok = Number(answers[i]) === key;
      if (ok) correct++;
      return { question: i + 1, correct: ok, correct_answer: key, explanation: feedback[ch][i] };
    });
    const score = correct * 20;
    await q('INSERT INTO quiz_attempts(user_id,chapter,score,correct_count,answers_json) VALUES($1,$2,$3,$4,$5::jsonb)', [s.user.id, ch, score, correct, JSON.stringify(answers)]);
    return send(res, 200, {
      ok: true, score, correct_count: correct, passed: score >= 70, details,
      message: score >= 70 ? 'Bab tuntas. Kamu dapat melanjutkan.' : 'Skor belum mencapai 70. Pelajari kembali materi yang disarankan.',
    });
  }

  if (a === 'reflection' && req.method === 'POST') {
    const ch = Number(b.chapter);
    const response = String(b.response || '').trim();
    if (ch < 1 || ch > 3 || !response) return send(res, 422, { ok: false, message: 'Bab dan refleksi wajib diisi.' });
    await q('INSERT INTO reflections(user_id,chapter,response) VALUES($1,$2,$3)', [s.user.id, ch, response]);
    return send(res, 200, { ok: true, message: 'Refleksi berhasil disimpan.' });
  }

  if (a === 'question' && req.method === 'POST') {
    const ch = Number(b.chapter);
    const question = String(b.question || '').trim();
    if (ch < 1 || ch > 3 || question.length < 5 || question.length > 2000) return send(res, 422, { ok: false, message: 'Pertanyaan harus 5–2.000 karakter.' });
    await q('INSERT INTO teacher_questions(user_id,chapter,question) VALUES($1,$2,$3)', [s.user.id, ch, question]);
    return send(res, 200, { ok: true, message: 'Pertanyaan berhasil dikirim kepada guru.' });
  }

  if (a === 'my-results' && req.method === 'GET') {
    const r = await q('SELECT chapter,score,correct_count,completed_at FROM quiz_attempts WHERE user_id=$1 ORDER BY completed_at DESC', [s.user.id]);
    return send(res, 200, { ok: true, data: r.rows });
  }

  if (a === 'my-questions' && req.method === 'GET') {
    const r = await q('SELECT chapter,question,answer,status,created_at,answered_at FROM teacher_questions WHERE user_id=$1 ORDER BY created_at DESC', [s.user.id]);
    return send(res, 200, { ok: true, data: r.rows });
  }

  return send(res, 404, { ok: false, message: 'Aksi tidak dikenal.' });
});
