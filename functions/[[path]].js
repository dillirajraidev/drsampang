import {extractToken,verifyToken,privateHeaders,cookie} from './_lib/session.js';
import {profile, members} from './_lib/pages.js';
export async function onRequest({request,next}) {
  const url=new URL(request.url);
  const path=url.pathname.toLowerCase().replace(/\/+$/,'').replace(/\.html$/,'');
  if(path.startsWith('/functions/') || path==='/functions') return new Response('Not found',{status:404,headers:privateHeaders});
  const page=path==='/profile' ? profile : path==='/members' ? members : null;
  if(!page) return next();
  if(request.method!=='GET' && request.method!=='HEAD') return new Response('Method not allowed',{status:405,headers:privateHeaders});
  const session=await verifyToken(extractToken(request));
  if(!session) return new Response(null,{status:303,headers:{...privateHeaders,Location:'/login/?next='+encodeURIComponent(path),'Set-Cookie':cookie()}});
  return new Response(request.method==='HEAD'?null:page,{headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff'}});
}
