const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const PORT = Number(process.env.PORT || 3000);
const PUBLIC = path.join(__dirname, 'public');
const data = require('./data.json');
const MIME = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.ico':'image/x-icon' };
function sendJSON(res, status, payload){ res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}); res.end(JSON.stringify(payload)); }
function serveFile(res, pathname){
  const target = path.resolve(PUBLIC, '.' + pathname);
  if(target !== PUBLIC && !target.startsWith(PUBLIC + path.sep)) return sendJSON(res,403,{error:'Access denied'});
  const file = pathname === '/' ? path.join(PUBLIC,'index.html') : target;
  fs.readFile(file,(err,buf)=>{ if(err) return sendJSON(res,404,{error:'File not found'}); res.writeHead(200,{'Content-Type':MIME[path.extname(file)] || 'application/octet-stream'});res.end(buf); });
}
function apiHandler(req,res,url){ if(url.pathname === '/api/metrics') return sendJSON(res,200,{items:data.items,period:'2026',units:{visits:'посещения',applications:'заявки'}}); return sendJSON(res,404,{error:'Unknown API endpoint'}); }
const server=http.createServer((req,res)=>{
  const url = new URL(req.url,'http://localhost');
  if(url.pathname.startsWith('/api/')){
    if(req.method !== 'GET') return sendJSON(res,405,{error:'Only GET is supported'});
    return apiHandler(req,res,url);
  }
  if(req.method !== 'GET') return sendJSON(res,405,{error:'Method not allowed'});
  return serveFile(res,url.pathname);
});
server.listen(PORT,()=>console.log(`Учебный сервер: http://localhost:${PORT}`));