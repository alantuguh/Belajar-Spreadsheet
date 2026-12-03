const bcrypt=require('bcryptjs');
const {supabase,send,getSession,setSession,clearSession,csrfOK,userView}=require('./lib/common');
module.exports=async function(req,res){
 const action=req.query.action||'';
 if(req.method==='GET'&&action==='session'){const s=getSession(req);const csrf=s?s.csrf:setSession(res,null);return send(res,200,{ok:true,user:s?.user||null,csrf});}
 if(req.method!=='POST')return send(res,405,{ok:false,message:'Metode tidak diizinkan.'});
 const s=getSession(req);if(!csrfOK(req,s))return send(res,419,{ok:false,message:'Sesi keamanan tidak valid. Muat ulang halaman.'});
 const b=req.body||{};
 if(action==='register'){
  const name=String(b.full_name||'').trim(),email=String(b.email||'').trim().toLowerCase(),student_class=String(b.student_class||'').trim(),password=String(b.password||'');
  if(name.length<2||name.length>100||!/^\S+@\S+\.\S+$/.test(email)||student_class.length<1||student_class.length>30||password.length<8)return send(res,422,{ok:false,message:'Periksa nama, email, kelas, dan password (minimal 8 karakter).'});
  const {data:exists}=await supabase.from('users').select('id').eq('email',email).maybeSingle();if(exists)return send(res,409,{ok:false,message:'Email sudah terdaftar.'});
  const {data:u,error}=await supabase.from('users').insert({full_name:name,email,student_class,password_hash:await bcrypt.hash(password,12),role:'student'}).select().single();if(error)return send(res,500,{ok:false,message:'Pendaftaran gagal. Coba lagi.'});
  const user=userView(u),csrf=setSession(res,user);return send(res,200,{ok:true,message:'Pendaftaran berhasil. Selamat belajar!',user,csrf});
 }
 if(action==='login'){
  const email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');const {data:u}=await supabase.from('users').select('*').eq('email',email).maybeSingle();
  if(!u||!u.is_active||!(await bcrypt.compare(password,u.password_hash)))return send(res,401,{ok:false,message:'Email atau password salah, atau akun tidak aktif.'});
  const user=userView(u),csrf=setSession(res,user);return send(res,200,{ok:true,message:'Berhasil masuk.',user,csrf});
 }
 if(action==='logout'){clearSession(res);const csrf=setSession(res,null);return send(res,200,{ok:true,message:'Anda sudah keluar.',csrf});}
 return send(res,404,{ok:false,message:'Aksi tidak dikenal.'});
};
