const { createClient } = require('@supabase/supabase-js');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth:{persistSession:false,autoRefreshToken:false}});
const COOKIE = 'bss_session';
function send(res,status,data){res.status(status).setHeader('Content-Type','application/json; charset=utf-8').json(data)}
function parseCookies(req){return Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.indexOf('=');return [x.slice(0,i),decodeURIComponent(x.slice(i+1))]}))}
function getSession(req){try{return jwt.verify(parseCookies(req)[COOKIE],process.env.JWT_SECRET)}catch{return null}}
function setSession(res,user){const csrf=crypto.randomBytes(24).toString('hex');const token=jwt.sign({user,csrf},process.env.JWT_SECRET,{expiresIn:'7d'});const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1' ? '; Secure' : '';
  res.setHeader('Set-Cookie',`${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly${secure}; SameSite=Lax; Max-Age=604800`);return csrf}
function clearSession(res){const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1' ? '; Secure' : '';res.setHeader('Set-Cookie',`${COOKIE}=; Path=/; HttpOnly${secure}; SameSite=Lax; Max-Age=0`)}
function csrfOK(req,s){return !!s && req.headers['x-csrf-token']===s.csrf}
function userView(u){return {id:u.id,full_name:u.full_name,email:u.email,student_class:u.student_class,role:u.role}}
function requireUser(req,res,role){const s=getSession(req);if(!s||!s.user){send(res,401,{ok:false,message:'Silakan masuk terlebih dahulu.'});return null}if(role&&s.user.role!==role){send(res,403,{ok:false,message:role==='teacher'?'Akses khusus guru.':'Fitur ini hanya untuk akun siswa.'});return null}return s}
module.exports={supabase,send,getSession,setSession,clearSession,csrfOK,userView,requireUser};
