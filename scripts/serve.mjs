import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist',import.meta.url));
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.pdf':'application/pdf'};
const server = http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let file = resolve(root,'.' + decodeURIComponent(url.pathname));
    if (file!==root && !file.startsWith(root + sep)) throw Error();
    if ((await stat(file)).isDirectory()) file = resolve(file,'index.html');
    const bytes = await readFile(file);
    res.writeHead(200,{'Content-Type': mime[extname(file)] || 'application/octet-stream'});
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end('Page not found');
  }
});
server.listen(Number(process.env.PORT || 4173),'127.0.0.1',() => console.log('http://127.0.0.1:' + server.address().port));
