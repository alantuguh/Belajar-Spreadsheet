const { q, send, requireUser, csrfOK, handle } = require('./lib/common');

module.exports = handle(async function (req, res) {
  const s = requireUser(req, res, 'teacher');
  if (!s) return;
  const a = req.query.action || '';

  if (req.method === 'GET' && a === 'dashboard') {
    const [students, attempts, questions, reflections] = await Promise.all([
      q("SELECT id,full_name,email,student_class,created_at FROM users WHERE role='student' ORDER BY student_class,full_name"),
      q('SELECT a.id,a.chapter,a.score,a.correct_count,a.completed_at,u.full_name,u.student_class FROM quiz_attempts a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.completed_at DESC'),
      q('SELECT t.id,t.chapter,t.question,t.answer,t.status,t.created_at,t.answered_at,u.full_name,u.student_class FROM teacher_questions t LEFT JOIN users u ON u.id=t.user_id ORDER BY t.created_at DESC'),
      q('SELECT r.chapter,r.response,r.created_at,u.full_name,u.student_class FROM reflections r LEFT JOIN users u ON u.id=r.user_id ORDER BY r.created_at DESC'),
    ]);
    return send(res, 200, {
      ok: true,
      students: students.rows,
      attempts: attempts.rows,
      questions: questions.rows,
      reflections: reflections.rows,
    });
  }

  if (req.method === 'POST' && a === 'answer') {
    if (!csrfOK(req, s)) return send(res, 419, { ok: false, message: 'Sesi keamanan tidak valid.' });
    const id = Number(req.body && req.body.id);
    const answer = String((req.body && req.body.answer) || '').trim();
    if (!(id >= 1) || answer.length < 2 || answer.length > 3000) {
      return send(res, 422, { ok: false, message: 'Jawaban minimal 2 karakter dan maksimal 3.000 karakter.' });
    }
    const r = await q("UPDATE teacher_questions SET answer=$1,status='answered',answered_by=$2,answered_at=now() WHERE id=$3 RETURNING id", [answer, s.user.id, id]);
    if (!r.rows.length) return send(res, 404, { ok: false, message: 'Pertanyaan tidak ditemukan atau gagal diperbarui.' });
    return send(res, 200, { ok: true, message: 'Jawaban berhasil dikirim.' });
  }

  return send(res, 404, { ok: false, message: 'Aksi tidak dikenal.' });
});
