import {createServer} from 'node:http';
createServer((req,res)=>{
 if(req.url==='/widget.v1.js') return res.end('window.ChatWidget = {};');
 if(req.url!=='/v1/messages'||req.method!=='POST'){res.writeHead(404);return res.end();}
 let body='';
 req.on('data',b=>body+=b);
 req.on('end',()=>{
  if(Buffer.byteLength(body)>4096||!req.headers['idempotency-key']){res.writeHead(400);return res.end();}
  let msg;
  try{msg=JSON.parse(body)}catch{res.writeHead(400);return res.end()}
  if(msg.text==='ما سياسة الشحن؟'){
   res.setHeader('Content-Type','application/json');
   return res.end(JSON.stringify({source:'faq',answer:'رد تجريبي'}));
  }
  res.setHeader('Content-Type','text/event-stream');
  setTimeout(()=>res.write('data: hello\n\n'),200);
  setTimeout(()=>res.end('event: done\ndata: {}\n\n'),1000);
 });
}).listen(18723,'127.0.0.1',()=>console.log('Local mock ready'));
