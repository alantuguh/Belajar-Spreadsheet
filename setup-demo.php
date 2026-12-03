<?php
// Jalankan sekali melalui localhost/<nama-folder>/setup-demo.php, lalu HAPUS file ini.
require_once __DIR__ . '/config/app.php';
require_once __DIR__ . '/config/database.php';
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
if (!in_array($ip, ['127.0.0.1', '::1'], true)) {
    http_response_code(403);
    exit('Setup akun demo hanya boleh dijalankan dari localhost.');
}
$accounts = [
 ['full_name'=>'Guru Demo','email'=>'guru.demo@spreadsheet.test','student_class'=>'-','password'=>'GuruDemo123!','role'=>'teacher'],
 ['full_name'=>'Siswa Demo','email'=>'siswa.demo@spreadsheet.test','student_class'=>'VIII A','password'=>'SiswaDemo123!','role'=>'student'],
];
$results=[];
foreach ($accounts as $a) {
 $hash=password_hash($a['password'], PASSWORD_DEFAULT);
 $check=$pdo->prepare('SELECT id FROM users WHERE email=? LIMIT 1');
 $check->execute([$a['email']]);
 $existing=$check->fetchColumn();
 if ($existing) {
  $stmt=$pdo->prepare('UPDATE users SET full_name=?,student_class=?,password_hash=?,role=?,is_active=1 WHERE id=?');
  $stmt->execute([$a['full_name'],$a['student_class'],$hash,$a['role'],$existing]);
  $results[]='Password dan peran akun demo diperbarui: '.$a['email'];
 } else {
  $stmt=$pdo->prepare('INSERT INTO users(full_name,email,student_class,password_hash,role,is_active) VALUES(?,?,?,?,?,1)');
  $stmt->execute([$a['full_name'],$a['email'],$a['student_class'],$hash,$a['role']]);
  $results[]='Akun demo dibuat: '.$a['email'];
 }
}
?>
<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Setup Akun Demo</title>
<body style="font-family:Arial,sans-serif;max-width:760px;margin:40px auto;padding:0 18px;line-height:1.6;color:#172554">
<h1>Akun demo berhasil disiapkan</h1><ul><?php foreach($results as $r): ?><li><?= htmlspecialchars($r,ENT_QUOTES,'UTF-8') ?></li><?php endforeach ?></ul>
<table border="1" cellpadding="10" cellspacing="0"><tr><th>Peran</th><th>Email</th><th>Password</th></tr><tr><td>Guru</td><td>guru.demo@spreadsheet.test</td><td>GuruDemo123!</td></tr><tr><td>Siswa</td><td>siswa.demo@spreadsheet.test</td><td>SiswaDemo123!</td></tr></table>
<p><strong>PENTING:</strong> Hapus file <code>setup-demo.php</code> setelah halaman ini berhasil dibuka.</p><p><a href="index.php#akun">Buka halaman akun</a></p></body></html>
