import { mkdir,copyFile,readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const root=resolve('node_modules/@huggingface/transformers');
const pkg=JSON.parse(await readFile(resolve(root,'package.json'),'utf8'));
if(pkg.version!=='3.8.1')throw Error('Unexpected Transformers.js runtime version');
const out=resolve('public/gemat-runtime');await mkdir(out,{recursive:true});
for(const name of ['transformers.web.min.js','ort-wasm-simd-threaded.jsep.mjs','ort-wasm-simd-threaded.jsep.wasm']){
 await copyFile(resolve(root,'dist',name),resolve(out,name));
}
await copyFile(resolve(root,'LICENSE'),resolve(out,'LICENSE.txt'));
console.log('Prepared pinned local browser inference runtime without fetching model weights.');
