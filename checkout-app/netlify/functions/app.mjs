import {Readable} from 'node:stream';
import {createCheckoutServer} from '../../server.mjs';

const app=createCheckoutServer();

export default async function handler(request){
  const url=new URL(request.url);
  const bytes=['GET','HEAD'].includes(request.method)?null:Buffer.from(await request.arrayBuffer());
  const incoming=Readable.from(bytes?[bytes]:[]);
  incoming.method=request.method;
  incoming.url=url.pathname+url.search;
  return new Promise(resolve=>{
    let status=200,headers={};
    const outgoing={
      writeHead(code,values){status=code;headers=values||{}},
      end(body){resolve(new Response(body??null,{status,headers}))}
    };
    app.emit('request',incoming,outgoing);
  });
}

export const config={
  path:['/products','/categories','/shop-orders','/orders','/orders/*','/seller/*']
};
