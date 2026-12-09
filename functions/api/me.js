function b64(bytes) { let s=""; new Uint8Array(bytes).forEach(b=>s+=String.fromCharCode(b)); return btoa(s); }
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json"}});}
export async function onRequestGet({request,env}) {
  const token=(request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("lp_session="))?.slice(11);
  if(!token) return json({user:null});
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
  const hash=b64(digest);
  const row=await env.DB.prepare("SELECT users.id,users.name,users.email FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.expires_at>?").bind(hash,new Date().toISOString()).first();
  return json({user:row||null});
}
