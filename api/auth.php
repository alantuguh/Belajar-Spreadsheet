<?php
require_once __DIR__ . '/../config/app.php';
require_once __DIR__ . '/../config/database.php';
$action = $_GET['action'] ?? '';
if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'session') {
    json_response(['ok'=>true,'user'=>current_user(),'csrf'=>csrf_token()]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['ok'=>false,'message'=>'Metode tidak diizinkan.'],405);
verify_csrf();
$input = json_decode(file_get_contents('php://input'), true) ?? [];
if ($action === 'register') {
    $name = trim($input['full_name'] ?? '');
    $email = strtolower(trim($input['email'] ?? ''));
    $class = trim($input['student_class'] ?? '');
    $password = $input['password'] ?? '';
    if (mb_strlen($name) < 2 || mb_strlen($name) > 100) json_response(['ok'=>false,'message'=>'Nama harus 2–100 karakter.'],422);
    if (!filter_var($email,FILTER_VALIDATE_EMAIL)) json_response(['ok'=>false,'message'=>'Format email tidak valid.'],422);
    if (mb_strlen($class) < 1 || mb_strlen($class) > 30) json_response(['ok'=>false,'message'=>'Kelas wajib diisi.'],422);
    if (strlen($password) < 8) json_response(['ok'=>false,'message'=>'Password minimal 8 karakter.'],422);
    $stmt=$pdo->prepare('SELECT id FROM users WHERE email=?');$stmt->execute([$email]);
    if ($stmt->fetch()) json_response(['ok'=>false,'message'=>'Email sudah terdaftar.'],409);
    $stmt=$pdo->prepare('INSERT INTO users(full_name,email,student_class,password_hash,role) VALUES(?,?,?,?, "student")');
    $stmt->execute([$name,$email,$class,password_hash($password,PASSWORD_DEFAULT)]);
    session_regenerate_id(true);
    $id=(int)$pdo->lastInsertId();
    $_SESSION['user']=['id'=>$id,'full_name'=>$name,'email'=>$email,'student_class'=>$class,'role'=>'student'];
    json_response(['ok'=>true,'message'=>'Pendaftaran berhasil. Selamat belajar!','user'=>$_SESSION['user']]);
}
if ($action === 'login') {
    $email=strtolower(trim($input['email'] ?? ''));$password=$input['password'] ?? '';
    if (!filter_var($email,FILTER_VALIDATE_EMAIL) || $password==='') json_response(['ok'=>false,'message'=>'Masukkan email dan password yang valid.'],422);
    $stmt=$pdo->prepare('SELECT id,full_name,email,student_class,password_hash,role,is_active FROM users WHERE email=? LIMIT 1');
    $stmt->execute([$email]);$u=$stmt->fetch();
    if (!$u || !password_verify($password,$u['password_hash']) || !(int)$u['is_active']) json_response(['ok'=>false,'message'=>'Email atau password salah, atau akun tidak aktif.'],401);
    session_regenerate_id(true);
    $_SESSION['user']=['id'=>(int)$u['id'],'full_name'=>$u['full_name'],'email'=>$u['email'],'student_class'=>$u['student_class'],'role'=>$u['role']];
    json_response(['ok'=>true,'message'=>'Berhasil masuk.','user'=>$_SESSION['user']]);
}
if ($action === 'logout') {
    $_SESSION=[];
    if (ini_get('session.use_cookies')) {$p=session_get_cookie_params();setcookie(session_name(),'',(time()-42000),$p['path'],$p['domain'],$p['secure'],$p['httponly']);}
    session_destroy();
    json_response(['ok'=>true,'message'=>'Anda sudah keluar.']);
}
json_response(['ok'=>false,'message'=>'Aksi tidak dikenal.'],404);
