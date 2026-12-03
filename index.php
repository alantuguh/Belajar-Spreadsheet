<?php
require_once __DIR__ . '/config/app.php';
$csrf=csrf_token();
?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#172554"><meta name="description" content="E-Modul interaktif KKA Kelas VIII untuk belajar mengolah dan menyajikan data menggunakan spreadsheet.">
<title>Belajar Spreadsheet Itu Seru!</title>
<link rel="manifest" href="manifest.webmanifest"><link rel="stylesheet" href="css/style.css?v=stitch-game-20261203-01">
</head>
<body data-csrf="<?= e($csrf) ?>">
<header class="topbar">
<a class="brand" href="#beranda"><span class="brand-mark" aria-hidden="true">X</span><span><strong>Belajar Spreadsheet</strong><small>Itu Seru!</small></span></a>
<button class="menu-toggle" id="menuToggle" aria-label="Buka menu">☰</button>
<nav class="main-nav" id="mainNav">
<a href="#beranda">Beranda</a><a href="#tujuan">Tujuan</a><a href="#materi">Materi</a><a href="#latihan">Latihan & Kuis</a><a href="#game">Game</a><a href="#hasil">Hasil</a><a href="#bantuan">Bantuan</a><a href="#akun" class="nav-account">Login</a>
</nav></header>
<main id="app" class="page-shell"></main>
<nav class="stitch-mobile-nav" aria-label="Navigasi cepat">
<a href="#beranda"><span>⌂</span>Beranda</a>
<a href="#materi"><span>▤</span>Materi</a>
<a href="#latihan"><span>✓</span>Kuis</a>
<a href="#game"><span>🎮</span>Game</a>
<a href="#hasil"><span>▥</span>Hasil</a>
<a href="#bantuan"><span>?</span>Bantuan</a>
<a href="#akun"><span>●</span>Login</a>
</nav>
<footer class="footer"><p>© 2026 Belajar Spreadsheet Itu Seru! · E-Modul KKA Kelas VIII</p><p>Belajar, praktik, evaluasi, dan refleksi.</p></footer>
<script src="js/app.js?v=stitch-game-20261203-01"></script><script>if("serviceWorker" in navigator){navigator.serviceWorker.register("service-worker.js?v=stitch-game-20261203-01",{updateViaCache:"none"}).then(reg=>reg.update()).catch(()=>{});}</script>
</body></html>
