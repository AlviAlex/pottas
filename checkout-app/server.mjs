import http from 'node:http';
import {readFile,mkdir,writeFile,rename} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
const root=path.dirname(fileURLToPath(import.meta.url));
const orderFile=process.env.ORDERS_FILE||path.join(root,'data','orders.jsonl');
const productFile=process.env.PRODUCTS_FILE||path.join(path.dirname(orderFile),'products.json');
const categoryFile=process.env.CATEGORIES_FILE||path.join(path.dirname(productFile),'categories.json');
const redisUrl=process.env.UPSTASH_REDIS_REST_URL,redisToken=process.env.UPSTASH_REDIS_REST_TOKEN;
if(Boolean(redisUrl)!==Boolean(redisToken))throw new Error('Both Upstash Redis settings are required.');
async function redis(command){
  const response=await fetch(redisUrl,{method:'POST',headers:{Authorization:'Bearer '+redisToken,'Content-Type':'application/json'},body:JSON.stringify(command)});
  const data=await response.json();
  if(!response.ok||data.error)throw new Error('Storage is temporarily unavailable.');
  return data.result;
}
async function readRemote(key){
  const value=await redis(['GET','pottas:'+key]);
  return value==null?[]:JSON.parse(value);
}
async function saveRemote(key,value){await redis(['SET','pottas:'+key,JSON.stringify(value)])}
async function notifySellerOnTelegram(order){
  const {TELEGRAM_BOT_TOKEN:token,TELEGRAM_CHAT_ID:chatId}=process.env;
  if(!token||!chatId)return;
  try{
    const response=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({chat_id:chatId,text:'New order '+order.id.slice(0,8)+'. Open the seller workspace.'}),
      signal:AbortSignal.timeout(8000)
    });
    const result=await response.json();
    if(!response.ok||!result.ok)console.error('Seller Telegram alert failed. Provider status:',response.status);
  }catch{
    console.error('Seller Telegram alert failed. The order remains saved.');
  }
}
const files=new Map([
  ['/',['index.html','text/html; charset=utf-8']],
  ['/checkout',['checkout.html','text/html; charset=utf-8']],
  ['/shop.js',['shop.js','text/javascript; charset=utf-8']],
  ['/map.js',['map.js','text/javascript; charset=utf-8']],
  ['/i18n.js',['i18n.js','text/javascript; charset=utf-8']],
  ['/seller',['seller.html','text/html; charset=utf-8']],
  ['/style.css',['style.css','text/css; charset=utf-8']],
  ['/checkout.js',['checkout.js','text/javascript; charset=utf-8']],
  ['/seller.js',['seller.js','text/javascript; charset=utf-8']]
]);
function reply(res,status,body,type='application/json; charset=utf-8'){
  res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'});
  res.end(type.startsWith('application/json')?JSON.stringify(body):body);
}
function text(v,max,required=true){
  if(typeof v!=='string'||v.trim().length>max||(required&&!v.trim()))throw new Error('Complete the required fields.');
  return v.trim();
}
function indianPhone(value){
  let digits=text(value,40).replace(/[\s().-]/g,'');
  if(digits.startsWith('+91'))digits=digits.slice(3);
  else if(digits.startsWith('0091')&&digits.length===14)digits=digits.slice(4);
  else if(digits.startsWith('91')&&digits.length===12)digits=digits.slice(2);
  else if(digits.startsWith('0')&&digits.length===11)digits=digits.slice(1);
  if(!/^[1-9]\d{9}$/.test(digits))throw new Error('Enter a valid 10-digit Indian phone number.');
  return '+91'+digits;
}
function parseRequest(v){
  if(!v||!Array.isArray(v.items)||v.items.length<1||v.items.length>50)throw new Error('Add at least one item.');
  const items=v.items.map(i=>{
    if(!i||!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>999)throw new Error('Check item quantities.');
    return {name:text(i.name,150),quantity:i.quantity,rate:null,available:null};
  });
  const contact={name:text(v.contact?.name,150),email:text(v.contact?.email??'',254,false),phone:indianPhone(v.contact?.phone)};
  if(contact.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email))throw new Error('Enter a valid email address.');
  const a=v.address||{};
  const address={line1:text(a.line1,200),line2:text(a.line2??'',200,false),city:text(a.city,100),
    postalCode:text(a.postalCode??'',20,false),
    landmark:text(a.landmark??'',200,false),instructions:text(a.instructions??'',1000,false)};
  return {id:randomUUID(),createdAt:new Date().toISOString(),status:'requested',items,contact,address,total:null,currency:'INR'};
}
async function readOrders(){
  if(redisUrl)return readRemote('orders');
  try{return (await readFile(orderFile,'utf8')).split('\n').filter(Boolean).map(line=>JSON.parse(line))}
  catch(e){if(e.code==='ENOENT')return [];throw e}
}
async function saveOrders(orders){
  if(redisUrl)return saveRemote('orders',orders);
  await mkdir(path.dirname(orderFile),{recursive:true});
  const temp=orderFile+'.'+randomUUID()+'.tmp';
  await writeFile(temp,orders.map(o=>JSON.stringify(o)).join('\n')+'\n','utf8');
  await rename(temp,orderFile);
}
async function readProducts(){
  if(redisUrl)return readRemote('products');
  try{return JSON.parse(await readFile(productFile,'utf8'))}
  catch(e){if(e.code==='ENOENT')return [];throw e}
}
async function saveProducts(products){
  if(redisUrl)return saveRemote('products',products);
  await mkdir(path.dirname(productFile),{recursive:true});
  const temp=productFile+'.'+randomUUID()+'.tmp';
  await writeFile(temp,JSON.stringify(products,null,2),'utf8');await rename(temp,productFile);
}
async function readCategories(){
  if(redisUrl)return readRemote('categories');
  try{return JSON.parse(await readFile(categoryFile,'utf8'))}
  catch(e){if(e.code==='ENOENT')return [];throw e}
}
async function saveCategories(categories){
  if(redisUrl)return saveRemote('categories',categories);
  await mkdir(path.dirname(categoryFile),{recursive:true});
  const temp=categoryFile+'.'+randomUUID()+'.tmp';
  await writeFile(temp,JSON.stringify(categories,null,2),'utf8');await rename(temp,categoryFile);
}
function parseCategories(input){
  if(!Array.isArray(input)||input.length>200)throw new Error('Invalid categories.');
  const ids=new Set(),names=new Set();
  return input.map(c=>{
    if(!c||typeof c.id!=='string'||ids.has(c.id))throw new Error('Invalid category.');
    const name=text(c.name,100),nameMl=text(c.nameMl??'',100,false),image=text(c.image??'',1000,false);
    if(image&&!/^https?:\/\//i.test(image))throw new Error('Enter a valid image URL.');
    if(names.has(name.toLowerCase()))throw new Error('Category already exists.');
    ids.add(c.id);names.add(name.toLowerCase());return {id:c.id,name,nameMl,image};
  });
}
function parseProducts(input){
  if(!Array.isArray(input)||input.length>500)throw new Error('Invalid products.');
  const ids=new Set();
  return input.map(p=>{
    if(!p||typeof p.id!=='string'||ids.has(p.id)||typeof p.available!=='boolean'||
      !Number.isFinite(p.rate)||p.rate<0||p.rate>1000000)throw new Error('Check product details.');
    ids.add(p.id);
    const image=typeof p.image==='string'?p.image.trim():'';
    if(image&&(!/^https?:\/\//i.test(image)||image.length>1000))throw new Error('Enter a valid image URL.');
    const packetSize=p.packetSize??null,categoryId=p.categoryId||null;
    if(packetSize!==null&&(!Number.isInteger(packetSize)||packetSize<1||packetSize>1000000))throw new Error('Enter a valid number of items per packet.');
    if(categoryId!==null&&typeof categoryId!=='string')throw new Error('Invalid category.');
    return {id:p.id,name:text(p.name,150),nameMl:text(p.nameMl??'',150,false),image,packetSize,categoryId,rate:Math.round(p.rate*100)/100,available:p.available};
  });
}
function publicOrder(o){return {id:o.id,status:o.status,items:o.items,total:o.total,currency:o.currency,quotedAt:o.quotedAt}}
async function body(req){
  let result='';
  for await(const chunk of req){result+=chunk;if(Buffer.byteLength(result)>65536)throw new Error('Request too large.')}
  return JSON.parse(result);
}
export function createCheckoutServer(){
  let pending=Promise.resolve();
  const change=fn=>{
    const operation=pending.then(async()=>{
      if(redisUrl){
        for(let attempt=0;attempt<10;attempt++){
          const previous=await redis(['GET','pottas:orders']);
          const orders=previous==null?[]:JSON.parse(previous);
          const result=fn(orders);
          const script="local old=redis.call('GET',KEYS[1]); if (not old and ARGV[1]=='0') or old==ARGV[2] then redis.call('SET',KEYS[1],ARGV[3]); return 1 end return 0";
          const saved=await redis(['EVAL',script,'1','pottas:orders',previous==null?'0':'1',previous??'',JSON.stringify(orders)]);
          if(saved===1)return result;
        }
        throw new Error('Orders changed. Please try again.');
      }
      const orders=await readOrders();const result=fn(orders);await saveOrders(orders);return result;
    });
    pending=operation.catch(()=>{});return operation;
  };
  return http.createServer(async(req,res)=>{
    const url=new URL(req.url||'/','http://localhost');
    try{
      if(req.method==='GET'&&files.has(url.pathname)){
        const [file,type]=files.get(url.pathname);return reply(res,200,await readFile(path.join(root,'public',file)),type);
      }
      if(req.method==='GET'&&url.pathname==='/seller/orders')return reply(res,200,await readOrders());
      if(req.method==='GET'&&url.pathname==='/products')return reply(res,200,await readProducts());
      if(req.method==='GET'&&url.pathname==='/categories')return reply(res,200,await readCategories());
      if(req.method==='PUT'&&url.pathname==='/seller/categories'){
        try{
          const categories=parseCategories(await body(req));
          const products=await readProducts();
          if(products.some(p=>p.categoryId&&!categories.some(c=>c.id===p.categoryId)))throw new Error('Move products out of this category before removing it.');
          await saveCategories(categories);return reply(res,200,categories);
        }catch(e){return reply(res,400,{error:e.message})}
      }
      if(req.method==='PUT'&&url.pathname==='/seller/products'){
        let products;try{
          products=parseProducts(await body(req));
          const categories=await readCategories();
          if(products.some(p=>p.categoryId&&!categories.some(c=>c.id===p.categoryId)))throw new Error('Choose an existing category.');
        }catch(e){return reply(res,400,{error:e.message})}
        await saveProducts(products);return reply(res,200,products);
      }
      if(req.method==='POST'&&url.pathname==='/shop-orders'){
        let input,order;
        try{
          input=await body(req);
          const products=await readProducts();
          if(!Array.isArray(input.items)||!input.items.length||input.items.length>50)throw new Error('Your selection is empty.');
          const seen=new Set();
          const items=input.items.map(i=>{
            const p=products.find(p=>p.id===i.id);
            if(!p||!p.available||seen.has(p.id)||!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>999)
              throw new Error('An item is unavailable or has an invalid quantity.');
            seen.add(p.id);return {name:p.name,nameMl:p.nameMl||'',packetSize:p.packetSize??null,quantity:i.quantity,rate:p.rate,available:true};
          });
          order=parseRequest({...input,items:items.map(i=>({name:i.name,quantity:i.quantity}))});
          order.items=items;order.total=items.reduce((n,i)=>n+Math.round(i.rate*100)*i.quantity,0)/100;
          if(input.expectedTotal!==order.total)throw new Error('Prices changed. Review your selection before submitting.');
          order.status='new';order.paymentMethod='cash_on_delivery';order.paymentStatus='pending';
          const point=input.location;
          if(point!=null){
            if(!Number.isFinite(point.lat)||Math.abs(point.lat)>90||!Number.isFinite(point.lng)||Math.abs(point.lng)>180)throw new Error('Invalid location.');
            order.location={lat:point.lat,lng:point.lng};
          }
        }catch(e){return reply(res,400,{error:e.message})}
        await change(orders=>orders.unshift(order));await notifySellerOnTelegram(order);return reply(res,201,publicOrder(order));
      }
      if(req.method==='POST'&&url.pathname==='/orders'){
        let order;try{order=parseRequest(await body(req))}catch(e){return reply(res,400,{error:e.message})}
        await change(orders=>orders.unshift(order));await notifySellerOnTelegram(order);return reply(res,201,publicOrder(order));
      }
      const match=url.pathname.match(/^\/orders\/([a-f0-9-]+)(?:\/(quote|confirm))?$/);
      const accept=url.pathname.match(/^\/seller\/orders\/([a-f0-9-]+)\/accept$/);
      const lifecycle=url.pathname.match(/^\/seller\/orders\/([a-f0-9-]+)(?:\/(deliver))?$/);
      if(lifecycle&&((req.method==='POST'&&lifecycle[2]==='deliver')||(req.method==='DELETE'&&!lifecycle[2]))){
        try{
          const result=await change(orders=>{
            const index=orders.findIndex(o=>o.id===lifecycle[1]);
            if(index<0)throw new Error('Order not found.');
            const order=orders[index];
            if(lifecycle[2]==='deliver'){
              if(order.status!=='accepted')throw new Error('Only accepted orders can be marked delivered.');
              order.status='delivered';order.deliveredAt=new Date().toISOString();return publicOrder(order);
            }
            if(order.status!=='delivered')throw new Error('Only delivered orders can be deleted.');
            orders.splice(index,1);return {id:order.id,deleted:true};
          });
          return reply(res,200,result);
        }catch(e){return reply(res,400,{error:e.message})}
      }
      if(req.method==='POST'&&accept){
        try{
          const order=await change(orders=>{
            const o=orders.find(o=>o.id===accept[1]);if(!o||o.status!=='new')throw new Error('Order is unavailable.');
            o.status='accepted';return o;
          });
          return reply(res,200,publicOrder(order));
        }catch(e){return reply(res,400,{error:e.message})}
      }
      if(match){
        const [,id,action]=match;
        if(req.method==='GET'&&!action){
          const order=(await readOrders()).find(o=>o.id===id);
          return order?reply(res,200,publicOrder(order)):reply(res,404,{error:'Order not found.'});
        }
        if(req.method==='POST'&&action){
          let input={};try{input=await body(req)}catch{return reply(res,400,{error:'Invalid request.'})}
          try{
            const order=await change(orders=>{
              const o=orders.find(v=>v.id===id);if(!o)throw new Error('Order not found.');
              if(action==='quote'){
                if(!['requested','received','quoted'].includes(o.status))throw new Error('This order is closed.');
                if(!Array.isArray(input.items)||input.items.length!==o.items.length)throw new Error('Check the item rates.');
                const quoted=o.items.map((item,i)=>{
                  const q=input.items[i];
                  if(!q||typeof q.available!=='boolean'||!Number.isFinite(q.rate)||q.rate<0||q.rate>1000000)throw new Error('Check the item rates.');
                  return {...item,rate:Math.round(q.rate*100)/100,available:q.available};
                });
                o.items=quoted;o.total=quoted.reduce((n,i)=>n+Math.round(i.rate*100)*i.quantity,0)/100;
                o.status='quoted';o.quotedAt=new Date().toISOString();
              }else{
                if(o.status!=='quoted'||o.items.some(i=>!i.available)||input.quotedAt!==o.quotedAt)throw new Error('The quote changed or is unavailable. Refresh and review it again.');
                o.status='confirmed';o.confirmedAt=new Date().toISOString();
              }
              return o;
            });
            return reply(res,200,publicOrder(order));
          }catch(e){return reply(res,400,{error:e.message})}
        }
      }
      reply(res,404,{error:'Not found.'});
    }catch{reply(res,500,{error:'Could not complete the request.'})}
  });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||3001);
  createCheckoutServer().listen(port,process.env.HOST||'127.0.0.1',()=>console.log(`Checkout: http://localhost:${port} · Seller: http://localhost:${port}/seller`));
}
