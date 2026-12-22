import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

test('remote storage retains categories and products across app instances',async()=>{
  const values=new Map();
  const redis=http.createServer(async(req,res)=>{
    let body='';for await(const chunk of req)body+=chunk;
    const [command,key,value,...rest]=JSON.parse(body);
    let result='OK';
    if(command==='SET')values.set(key,value);
    if(command==='GET')result=values.get(key)??null;
    if(command==='EVAL'){
      const [orderKey,flag,previous,next]=rest;
      const current=values.get(orderKey)??null;
      result=(flag==='0'?current===null:current===previous)?1:0;
      if(result)values.set(orderKey,next);
    }
    res.setHeader('Content-Type','application/json');
    res.end(JSON.stringify({result}));
  });
  await new Promise(resolve=>redis.listen(0,'127.0.0.1',resolve));
  process.env.UPSTASH_REDIS_REST_URL='http://127.0.0.1:'+redis.address().port;
  process.env.UPSTASH_REDIS_REST_TOKEN='test';
  const {createCheckoutServer}=await import('../server.mjs');
  const app=createCheckoutServer();
  await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+app.address().port;
  const put=(route,value)=>fetch(url+route,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});
  try{
    assert.equal((await put('/seller/categories',[{id:'c',name:'Category'}])).status,200);
    assert.equal((await put('/seller/products',[{id:'p',name:'Item',categoryId:'c',rate:10,available:true}])).status,200);
    assert.equal(JSON.parse(values.get('pottas:products'))[0].name,'Item');
    const {default:netlify}=await import('../netlify/functions/app.mjs');
    const placed=await netlify(new Request('https://example.com/shop-orders',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({items:[{id:'p',quantity:1}],expectedTotal:10,
        contact:{name:'Test',phone:'1234567890'},address:{line1:'Street',city:'City'}})
    }));
    assert.equal(placed.status,201);
    assert.equal(JSON.parse(values.get('pottas:orders')).length,1);
    const second=createCheckoutServer();
    await new Promise(resolve=>second.listen(0,'127.0.0.1',resolve));
    try{
      const result=await fetch('http://127.0.0.1:'+second.address().port+'/products');
      assert.equal((await result.json())[0].name,'Item');
    }finally{await new Promise(resolve=>second.close(resolve))}
  }finally{
    await new Promise(resolve=>app.close(resolve));
    await new Promise(resolve=>redis.close(resolve));
  }
});
