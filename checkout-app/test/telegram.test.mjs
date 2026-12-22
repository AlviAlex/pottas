import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

test('saved order sends a Telegram reference without customer details',async()=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),'shop-telegram-test-'));
  process.env.ORDERS_FILE=path.join(dir,'orders.jsonl');
  process.env.TELEGRAM_BOT_TOKEN='test-token';
  process.env.TELEGRAM_CHAT_ID='12345';
  const originalFetch=globalThis.fetch,messages=[];
  globalThis.fetch=async(url,options)=>{
    if(String(url).startsWith('https://api.telegram.org/')){
      messages.push(JSON.parse(options.body));
      return Response.json({ok:true,result:{}});
    }
    return originalFetch(url,options);
  };
  const {createCheckoutServer}=await import('../server.mjs');
  const server=createCheckoutServer();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    const response=await fetch('http://127.0.0.1:'+server.address().port+'/orders',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({items:[{name:'Test item',quantity:1}],contact:{name:'Test customer',phone:'1234567890'},address:{line1:'Test street',city:'Test city'}})
    });
    assert.equal(response.status,201);
    assert.equal(messages.length,1);
    assert.equal(messages[0].chat_id,'12345');
    assert.match(messages[0].text,/^New order [a-f0-9]{8}\. Open the seller workspace\.$/);
    assert.equal((await readFile(process.env.ORDERS_FILE,'utf8')).includes('Test customer'),true);
  }finally{
    globalThis.fetch=originalFetch;
    await new Promise(resolve=>server.close(resolve));
    await rm(dir,{recursive:true,force:true});
  }
});
