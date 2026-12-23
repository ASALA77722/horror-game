import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { brotliDecompressSync } from 'node:zlib';
import { chromium } from '@playwright/test';
import chromiumBinary from '@sparticuz/chromium';

export async function launchBrowser() {
  if (!fs.existsSync('/tmp/al2023/lib/libnspr4.so')) {
    fs.mkdirSync('/tmp/al2023',{recursive:true});
    fs.writeFileSync('/tmp/al2023.tar',brotliDecompressSync(fs.readFileSync('node_modules/@sparticuz/chromium/bin/al2023.tar.br')));
    execFileSync('tar',['-xf','/tmp/al2023.tar','-C','/tmp/al2023']);
  }
  process.env.LD_LIBRARY_PATH='/tmp/al2023/lib'+(process.env.LD_LIBRARY_PATH?':'+process.env.LD_LIBRARY_PATH:'');
  return chromium.launch({executablePath:await chromiumBinary.executablePath(),args:chromiumBinary.args,headless:true});
}
