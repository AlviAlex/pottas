import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
test('request, seller quote and customer confirmation',async()=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),'checkout-test-'));
  process.env.ORDERS_FILE=path.join(dir,'orders.jsonl');
  const {createCheckoutServer}=await import('../server.mjs');
  const server=createCheckoutServer();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port;
  const post=(route,body)=>fetch(url+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  try{
    assert.equal((await fetch(url)).status,200);
    assert.equal((await fetch(url+'/seller')).status,200);
    const categories=[{id:'category-1',name:'Test category',nameMl:'',image:'https://example.com/category.png'}];
    const categorySave=await fetch(url+'/seller/categories',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(categories)});
    assert.equal(categorySave.status,200);
    assert.equal((await(await fetch(url+'/categories')).json())[0].image,categories[0].image);
    const products=[
      {id:'item-1',name:'Test item',image:'',rate:12.5,available:true,categoryId:'category-1',packetSize:6},
      {id:'item-2',name:'Second test item',image:'',rate:10,available:true,categoryId:'category-1',packetSize:null}
    ];
    const savedProducts=await fetch(url+'/seller/products',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(products)});
    assert.equal(savedProducts.status,200);
    const storedProducts=await(await fetch(url+'/products')).json();
    const storedProduct=storedProducts[0];assert.equal(storedProducts[1].packetSize,null);
    assert.equal(storedProduct.rate,12.5);assert.equal(storedProduct.packetSize,6);assert.equal(storedProduct.categoryId,'category-1');
    assert.equal((await post('/orders',{items:[]})).status,400);
    const response=await post('/orders',{items:[{name:'Test item',quantity:2}],
      contact:{name:'Test customer',email:'',phone:'1234567890'},
      address:{line1:'Test street',city:'Test city'}});
    assert.equal(response.status,201);
    const order=await response.json();assert.equal(order.status,'requested');assert.equal(order.total,null);
    const sellerOrders=await(await fetch(url+'/seller/orders')).json();assert.equal(sellerOrders.length,1);
    const quote=await(await post('/orders/'+order.id+'/quote',{items:[{rate:12.5,available:true}]})).json();
    assert.equal(quote.total,25);assert.equal(quote.status,'quoted');
    assert.equal((await post('/orders/'+order.id+'/confirm',{quotedAt:'old'})).status,400);
    const confirmed=await(await post('/orders/'+order.id+'/confirm',{quotedAt:quote.quotedAt})).json();
    assert.equal(confirmed.status,'confirmed');
    const saved=JSON.parse((await readFile(process.env.ORDERS_FILE,'utf8')).trim());
    assert.equal(saved.status,'confirmed');
    assert.equal(saved.contact.phone,'+911234567890');
    const placed=await post('/shop-orders',{items:[{id:'item-1',quantity:2}],expectedTotal:25,
      contact:{name:'Test customer',email:'',phone:'1234567890'},
      address:{line1:'Test street',line2:'',city:'Test city',postalCode:'',landmark:'',instructions:''},
      location:{lat:11,lng:76}});
    assert.equal(placed.status,201);
    const newOrder=await placed.json();assert.equal(newOrder.status,'new');assert.equal(newOrder.total,25);
    assert.equal(newOrder.items[0].packetSize,6);
    const accepted=await post('/seller/orders/'+newOrder.id+'/accept',{});
    assert.equal((await accepted.json()).status,'accepted');
    const storedOrders=(await readFile(process.env.ORDERS_FILE,'utf8')).trim().split('\n').map(JSON.parse);
    assert.equal(storedOrders.find(o=>o.id===newOrder.id).paymentMethod,'cash_on_delivery');
    const sellerOrderUrl=url+'/seller/orders/'+newOrder.id;
    assert.equal((await fetch(sellerOrderUrl,{method:'DELETE'})).status,400);
    const delivered=await post('/seller/orders/'+newOrder.id+'/deliver',{});
    assert.equal(delivered.status,200);
    assert.equal((await delivered.json()).status,'delivered');
    const deleted=await fetch(sellerOrderUrl,{method:'DELETE'});
    assert.equal(deleted.status,200);
    assert.equal((await deleted.json()).deleted,true);
    assert.equal((await(await fetch(url+'/seller/orders')).json()).some(o=>o.id===newOrder.id),false);
  }finally{
    await new Promise(resolve=>server.close(resolve));
    await rm(dir,{recursive:true,force:true});
  }
});
