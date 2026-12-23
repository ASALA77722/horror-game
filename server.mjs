import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { attachMultiplayer } from './server/multiplayer.js';

const root=path.resolve('dist'),port=Number(process.env.PORT)||5173;const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff':'font/woff','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{let file;try{file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));}catch{res.writeHead(400);res.end();return;}if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return;}if(!fs.existsSync(file)||fs.statSync(file).isDirectory())file=path.join(root,'index.html');if(!fs.existsSync(file)){res.writeHead(404);res.end('Build missing. Run npm run build.');return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});attachMultiplayer(server);server.listen(port,'0.0.0.0',()=>console.log(`CINQ: http://0.0.0.0:${port}`));
