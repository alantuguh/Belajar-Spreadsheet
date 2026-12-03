<?php
require_once __DIR__ . '/../config/app.php';
require_once __DIR__ . '/../config/database.php';
$teacher=require_teacher();
$action=$_GET['action']??'';
if($_SERVER['REQUEST_METHOD']==='GET' && $action==='dashboard'){
  $students=$pdo->query("SELECT id,full_name,email,student_class,created_at FROM users WHERE role='student' ORDER BY student_class,full_name")->fetchAll();
  $attempts=$pdo->query("SELECT q.id,q.chapter,q.score,q.correct_count,q.completed_at,u.full_name,u.student_class FROM quiz_attempts q JOIN users u ON u.id=q.user_id ORDER BY q.completed_at DESC")->fetchAll();
  $questions=$pdo->query("SELECT q.id,q.chapter,q.question,q.answer,q.status,q.created_at,u.full_name,u.student_class FROM teacher_questions q JOIN users u ON u.id=q.user_id ORDER BY FIELD(q.status,'new','answered'),q.created_at DESC")->fetchAll();
  $reflections=$pdo->query("SELECT r.chapter,r.response,r.created_at,u.full_name,u.student_class FROM reflections r JOIN users u ON u.id=r.user_id ORDER BY r.created_at DESC")->fetchAll();
  json_response(['ok'=>true,'students'=>$students,'attempts'=>$attempts,'questions'=>$questions,'reflections'=>$reflections]);
}
if($_SERVER['REQUEST_METHOD']==='POST' && $action==='answer'){
  verify_csrf();$input=json_decode(file_get_contents('php://input'),true)??[];
  $id=(int)($input['id']??0);$answer=trim($input['answer']??'');
  if($id<1||mb_strlen($answer)<2||mb_strlen($answer)>3000)json_response(['ok'=>false,'message'=>'Jawaban minimal 2 karakter dan maksimal 3.000 karakter.'],422);
  $stmt=$pdo->prepare("UPDATE teacher_questions SET answer=?,status='answered',answered_by=?,answered_at=NOW() WHERE id=?");
  $stmt->execute([$answer,$teacher['id'],$id]);
  if(!$stmt->rowCount())json_response(['ok'=>false,'message'=>'Pertanyaan tidak ditemukan atau tidak berubah.'],404);
  json_response(['ok'=>true,'message'=>'Jawaban berhasil dikirim.']);
}
json_response(['ok'=>false,'message'=>'Aksi tidak dikenal.'],404);
