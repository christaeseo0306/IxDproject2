import {readFileSync,writeFileSync,mkdirSync,unlinkSync} from 'node:fs';
import {createHash} from 'node:crypto';
const path='dist/interactive_segmentation.task';
const data=readFileSync(path);const parts=[];mkdirSync('dist/models',{recursive:true});
for(let offset=0,n=0;offset<data.length;offset+=8*1024*1024,n++){
 const name=`magic-touch-${n}.bin`;writeFileSync(`dist/models/${name}`,data.subarray(offset,offset+8*1024*1024));parts.push(name);
}
const reconstructed=Buffer.concat(parts.map(name=>readFileSync(`dist/models/${name}`)));
if(!reconstructed.equals(data))throw new Error('Model packaging mismatch');
writeFileSync('dist/models/manifest.json',JSON.stringify({parts,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')},null,2)+'\n');
unlinkSync(path);console.log('Packaged the local model into '+parts.length+' verified parts.');
