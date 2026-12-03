<?php
require_once __DIR__ . '/../config/app.php';
require_once __DIR__ . '/../config/database.php';
$user=require_student();
$action=$_GET['action']??'';
$input=json_decode(file_get_contents('php://input'),true)??[];
if($_SERVER['REQUEST_METHOD']==='POST') verify_csrf();

$answerKeys=[
  1=>[1,2,1,2,0],
  2=>[1,2,0,1,2],
  3=>[0,1,1,2,3]
];
$feedback=[
  1=>[
    'Sel adalah pertemuan antara satu baris dan satu kolom.',
    'Alamat sel ditulis dengan huruf kolom lalu nomor baris.',
    'Rentang adalah kumpulan sel, misalnya A1:C5.',
    'Baris ditandai nomor, sedangkan kolom ditandai huruf.',
    'A sampai B adalah dua kolom, baris 1 sampai 3 adalah tiga baris.'
  ],
  2=>[
    'Rumus spreadsheet diawali tanda sama dengan (=).',
    'SUM digunakan untuk menjumlahkan nilai dalam rentang.',
    'AVERAGE menghitung nilai rata-rata.',
    'MAX mengembalikan nilai terbesar.',
    'IF menghasilkan nilai berdasarkan kondisi benar atau salah.'
  ],
  3=>[
    'Grafik kolom atau batang memudahkan perbandingan antarkategori.',
    'Grafik garis membantu melihat perubahan atau tren dari waktu ke waktu.',
    'Pilih data beserta labelnya sebelum menyisipkan grafik.',
    'Judul harus menggambarkan data yang ditampilkan.',
    'Nilai terbesar adalah 25 pada bulan Mei.'
  ]
];
if($action==='quiz-submit'){
  $chapter=(int)($input['chapter']??0);$answers=$input['answers']??[];
  if(!isset($answerKeys[$chapter])||!is_array($answers))json_response(['ok'=>false,'message'=>'Data kuis tidak valid.'],422);
  $correct=0;$details=[];
  foreach($answerKeys[$chapter] as $i=>$key){
    $selected=isset($answers[$i])?(int)$answers[$i]:-1;
    $isCorrect=$selected===$key;
    if($isCorrect)$correct++;
    $details[]=['question'=>$i+1,'correct'=>$isCorrect,'correct_answer'=>$key,'explanation'=>$feedback[$chapter][$i]];
  }
  $score=$correct*20;
  $stmt=$pdo->prepare('INSERT INTO quiz_attempts(user_id,chapter,score,correct_count,answers_json) VALUES(?,?,?,?,?)');
  $stmt->execute([$user['id'],$chapter,$score,$correct,json_encode($answers)]);
  json_response(['ok'=>true,'score'=>$score,'correct_count'=>$correct,'passed'=>$score>=70,'details'=>$details,'message'=>$score>=70?'Bab tuntas. Kamu dapat melanjutkan.':'Skor belum mencapai 70. Pelajari kembali materi yang disarankan.']);
}
if($action==='reflection'){
  $chapter=(int)($input['chapter']??0);$response=trim($input['response']??'');
  if($chapter<1||$chapter>3||$response==='')json_response(['ok'=>false,'message'=>'Bab dan refleksi wajib diisi.'],422);
  $stmt=$pdo->prepare('INSERT INTO reflections(user_id,chapter,response) VALUES(?,?,?)');$stmt->execute([$user['id'],$chapter,$response]);
  json_response(['ok'=>true,'message'=>'Refleksi berhasil disimpan.']);
}
if($action==='question'){
  $chapter=(int)($input['chapter']??0);$question=trim($input['question']??'');
  if($chapter<1||$chapter>3||mb_strlen($question)<5||mb_strlen($question)>2000)json_response(['ok'=>false,'message'=>'Pertanyaan harus 5–2.000 karakter.'],422);
  $stmt=$pdo->prepare('INSERT INTO teacher_questions(user_id,chapter,question) VALUES(?,?,?)');$stmt->execute([$user['id'],$chapter,$question]);
  json_response(['ok'=>true,'message'=>'Pertanyaan berhasil dikirim kepada guru.']);
}
if($action==='my-results'){
  $stmt=$pdo->prepare('SELECT chapter,score,correct_count,completed_at FROM quiz_attempts WHERE user_id=? ORDER BY completed_at DESC');$stmt->execute([$user['id']]);
  json_response(['ok'=>true,'data'=>$stmt->fetchAll()]);
}
if($action==='my-questions'){
  $stmt=$pdo->prepare('SELECT chapter,question,answer,status,created_at,answered_at FROM teacher_questions WHERE user_id=? ORDER BY created_at DESC');$stmt->execute([$user['id']]);
  json_response(['ok'=>true,'data'=>$stmt->fetchAll()]);
}
json_response(['ok'=>false,'message'=>'Aksi tidak dikenal.'],404);
