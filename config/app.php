<?php
declare(strict_types=1);
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_name('bss_session');
    session_start();
}
header_remove('X-Powered-By');

function json_response(array $data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function current_user(): ?array {
    return $_SESSION['user'] ?? null;
}
function require_login(): array {
    $user = current_user();
    if (!$user) json_response(['ok'=>false,'message'=>'Silakan masuk terlebih dahulu.'], 401);
    return $user;
}
function require_teacher(): array {
    $user = require_login();
    if (($user['role'] ?? '') !== 'teacher') json_response(['ok'=>false,'message'=>'Akses khusus guru.'], 403);
    return $user;
}
function require_student(): array {
    $user = require_login();
    if (($user['role'] ?? '') !== 'student') json_response(['ok'=>false,'message'=>'Kuis hanya dapat dikerjakan menggunakan akun siswa.'], 403);
    return $user;
}
function csrf_token(): string {
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    return $_SESSION['csrf'];
}
function verify_csrf(): void {
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($_POST['csrf'] ?? '');
    if (!$token || !hash_equals(csrf_token(), $token)) {
        json_response(['ok'=>false,'message'=>'Sesi keamanan tidak valid. Muat ulang halaman.'], 419);
    }
}
function e(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
