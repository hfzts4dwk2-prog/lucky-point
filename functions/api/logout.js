export async function onRequestPost() {
  return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","set-cookie":"lp_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"}});
}
