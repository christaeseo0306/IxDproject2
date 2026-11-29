import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const extFor=format=>format==='png'?'png':format==='jpeg'?'jpg':'webp';
const typeFor=ext=>ext==='png'?'image/png':ext==='jpg'?'image/jpeg':'image/webp';
export class LocalImageAssets{
 constructor(root){this.root=resolve(root);this.index=new Map();}
 async init(){await mkdir(this.root,{recursive:true,mode:0o700});}
 async put(bytes,format='webp'){const id=crypto.randomUUID(),ext=extFor(format),path=resolve(this.root,id+'.'+ext);await writeFile(path,bytes,{mode:0o600});this.index.set(id,{path,type:typeFor(ext)});return {id};}
 async get(id){const item=this.index.get(id);if(!item)return null;try{return {bytes:await readFile(item.path),type:item.type};}catch{return null;}}
}
