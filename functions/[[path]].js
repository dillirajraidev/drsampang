import {extractToken,verifyToken,privateHeaders,cookie} from './_lib/session.js';
import {profile, members} from './_lib/pages.js';
export async function onRequest({request,next}) {
  const url=new URL(request.url);
  const path=url.pathname.toLowerCase().replace(/\/+$/,'').replace(/\.html$/,'');
  if(path.startsWith('/functions/') || path==='/functions') return new Response('Not found',{status:404,headers:privateHeaders});
  const page=path==='/profile' ? profile : path==='/members' ? members : null;
  // Files and notebooks in the learning library require the same verified session.
  const asset=/^\/members\/(?:media\/[a-z0-9-]+\.(?:mp4|jpg)|notebooks\/[a-z0-9-]+\.md)$/.test(path);
  if(!page && !asset) return next();
  if(request.method!=='GET' && request.method!=='HEAD') return new Response('Method not allowed',{status:405,headers:privateHeaders});
  const session=await verifyToken(extractToken(request));
  if(!session) {
    if(asset) return new Response('Sign in to access this member resource.',{status:401,headers:{...privateHeaders,'Set-Cookie':cookie()}});
    return new Response(null,{status:303,headers:{...privateHeaders,Location:'/login/?next='+encodeURIComponent(path),'Set-Cookie':cookie()}});
  }
  if(asset){
    const response=await next();
    const headers=new Headers(response.headers);
    for(const [key,value] of Object.entries(privateHeaders)) headers.set(key,value);
    headers.set('X-Content-Type-Options','nosniff');
    if(path.endsWith('.md')){
      headers.set('Content-Type','text/markdown; charset=utf-8');
      headers.set('Content-Disposition','attachment; filename="'+path.split('/').pop()+'"');
    }
    return new Response(response.body,{status:response.status,headers});
  }
  return new Response(request.method==='HEAD'?null:page,{headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff'}});
}
