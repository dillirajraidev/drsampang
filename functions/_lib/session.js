// Verify the Firebase ID token with Google's own accounts:lookup service.
// This module never stores passwords, email addresses, or refresh tokens.
import { firebaseConfig } from '../../firebase-config.js';
export const COOKIE = '__Host-ds_session';
export const privateHeaders = {'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'};
export function extractToken(request) {
  return (request.headers.get('Cookie') || '').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1) || '';
}
export async function verifyToken(token) {
  if (!token || token.length > 3800 || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) return null;
  try {
    const p=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
    const claims=JSON.parse(atob(p.padEnd(Math.ceil(p.length/4)*4,'=')));
    const now=Math.floor(Date.now()/1000), project=firebaseConfig.projectId;
    if (claims.aud!==project || claims.iss!==`https://securetoken.google.com/${project}` || !claims.sub || !Number.isFinite(claims.exp) || claims.exp<=now || !Number.isFinite(claims.auth_time) || claims.auth_time>now+60) return null;
    const response=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token}),redirect:'error'});
    if (!response.ok) return null;
    const user=(await response.json()).users?.[0];
    if (!user || user.localId!==claims.sub || user.disabled || !user.emailVerified || claims.email_verified!==true || (user.validSince && claims.auth_time<Number(user.validSince))) return null;
    return {maxAge:Math.min(3600,claims.exp-now)};
  } catch { return null; }
}
export function sameOrigin(req) { return req.headers.get('Origin')===new URL(req.url).origin; }
export function cookie(token='',age=0) { return `${COOKIE}=${token}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Lax`; }
export function json(data,status=200,headers={}) { return new Response(JSON.stringify(data),{status,headers:{...privateHeaders,'Content-Type':'application/json; charset=utf-8',...headers}}); }
