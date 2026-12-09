export async function onRequestGet({env}) {
  const {results}=await env.DB.prepare("SELECT id,name,description,price_per_hour,image FROM products WHERE active=1 ORDER BY name").all();
  return Response.json({products:results});
}
