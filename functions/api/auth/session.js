import {verifyToken,sameOrigin,cookie,json} from '../../_lib/session.js';
export async function onRequestPost({request}) {
  if (!sameOrigin(request)) return json({error:'Invalid origin'},403);
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json({error:'Invalid request'},415);
  let token;
  try {const b=await request.text(); if(b.length>4200) return json({error:'Invalid request'},400); token=JSON.parse(b).idToken;} catch {return json({error:'Invalid request'},400);}
  if(typeof token!=='string') return json({error:'Invalid token'},400);
  const account=await verifyToken(token);
  if(!account) return json({error:'Sign in with a verified email first.'},401);
  return json({ok:true},200,{'Set-Cookie':cookie(token,account.maxAge)});
}
export async function onRequestDelete({request}) {
  if (!sameOrigin(request)) return json({error:'Invalid origin'},403);
  return json({ok:true},200,{'Set-Cookie':cookie()});
}
