function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json"}});}
function b64(bytes){let s="";new Uint8Array(bytes).forEach(b=>s+=String.fromCharCode(b));return btoa(s);}
async function currentUser(request,env){
 const token=(request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("lp_session="))?.slice(11);
 if(!token)return null;
 const d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
 return await env.DB.prepare("SELECT users.id FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.expires_at>?").bind(b64(d),new Date().toISOString()).first();
}
export async function onRequestGet({request,env}){
 const user=await currentUser(request,env); if(!user)return json({error:"Нужно войти в аккаунт."},401);
 const {results}=await env.DB.prepare("SELECT orders.id,products.name AS product,orders.station,orders.hours,orders.total_price,orders.status,orders.created_at FROM orders JOIN products ON products.id=orders.product_id WHERE user_id=? ORDER BY created_at DESC").bind(user.id).all();
 return json({orders:results});
}
export async function onRequestPost({request,env}){
 const user=await currentUser(request,env); if(!user)return json({error:"Нужно войти в аккаунт."},401);
 const {product_id,station,hours}=await request.json();
 const allowed=["Василеостровская","Петроградская"];
 const h=Number(hours);
 if(!allowed.includes(station)||!Number.isInteger(h)||h<1||h>24)return json({error:"Проверьте станцию и срок аренды."},400);
 const product=await env.DB.prepare("SELECT id,price_per_hour FROM products WHERE id=? AND active=1").bind(product_id).first();
 if(!product)return json({error:"Товар не найден."},404);
 const id=crypto.randomUUID(), total=product.price_per_hour*h;
 await env.DB.prepare("INSERT INTO orders (id,user_id,product_id,station,hours,total_price) VALUES (?,?,?,?,?,?)").bind(id,user.id,product.id,station,h,total).run();
 return json({ok:true,order:{id,total_price:total,status:"created"},message:"Заявка на аренду создана. Оплата и выдача пока не подключены."},201);
}
