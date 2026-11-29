let segmenterPromise;
export function releaseSegmenter(){const pending=segmenterPromise;segmenterPromise=null;pending?.then(segmenter=>segmenter.close()).catch(()=>{});}
export async function makeSegmenter() {
  if (!segmenterPromise) segmenterPromise = (async () => {
    const { FilesetResolver, InteractiveSegmenter } = await import('./vendor/mediapipe/vision_bundle.mjs');
    const files = await FilesetResolver.forVisionTasks(new URL('./vendor/mediapipe/wasm', import.meta.url).href);
    const manifestResponse = await fetch(new URL('./models/manifest.json', import.meta.url));
    if (!manifestResponse.ok) throw new Error('The cutout model could not be loaded.');
    const manifest = await manifestResponse.json();
    const pieces = await Promise.all(manifest.parts.map(async path => {
      const response = await fetch(new URL('./models/' + path, import.meta.url));
      if (!response.ok) throw new Error('A cutout model part could not be loaded.');
      return new Uint8Array(await response.arrayBuffer());
    }));
    const model = new Uint8Array(pieces.reduce((size, piece) => size + piece.length, 0));
    let offset = 0; for (const piece of pieces) { model.set(piece, offset); offset += piece.length; }
    return InteractiveSegmenter.createFromModelBuffer(files, model);
  })().catch(error => { segmenterPromise = null; throw error; });
  return segmenterPromise;
}
export async function segmentObject(image, strokes) {
  const segmenter = await makeSegmenter();
  segmenter.setImage(image);
  const mask = segmenter.segment(strokes);
  try {
    const probabilities = mask.getAsFloat32Array();
    const canvas = document.createElement('canvas'); canvas.width = mask.width; canvas.height = mask.height;
    const ctx = canvas.getContext('2d'); const pixels = ctx.createImageData(mask.width, mask.height);
    for (let i = 0; i < probabilities.length; i++) {
      const v = Math.max(0, Math.min(1, (probabilities[i] - .18) / .64));
      pixels.data[i * 4] = pixels.data[i * 4 + 1] = pixels.data[i * 4 + 2] = 255;
      pixels.data[i * 4 + 3] = Math.round(v * v * (3 - 2 * v) * 255);
    }
    ctx.putImageData(pixels, 0, 0);
    const full = document.createElement('canvas'); full.width = image.width; full.height = image.height;
    full.getContext('2d').drawImage(canvas, 0, 0, full.width, full.height);
    return full;
  } finally { mask.close(); }
}
function maskInfo(mask){const {width,height}=mask,data=mask.getContext('2d').getImageData(0,0,width,height).data;let left=width,top=height,right=-1,bottom=-1,visible=0;for(let y=0;y<height;y+=2)for(let x=0;x<width;x+=2)if(data[(y*width+x)*4+3]>100){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);visible++;}if(right<0)return null;const area=Math.max(1,(right-left)*(bottom-top)),coverage=visible*4/(width*height),cx=(left+right)/(2*width),cy=(top+bottom)/(2*height),edge=left<width*.025||top<height*.025||right>width*.975||bottom>height*.975;return {left,top,right,bottom,width:right-left,height:bottom-top,coverage,cx,cy,edge,area};}
function overlap(a,b){const left=Math.max(a.left,b.left),top=Math.max(a.top,b.top),right=Math.min(a.right,b.right),bottom=Math.min(a.bottom,b.bottom),intersection=Math.max(0,right-left)*Math.max(0,bottom-top);return intersection/Math.max(1,Math.min(a.area,b.area));}
export async function findObjectCandidates(image,{limit=3}={}){
 const points=[[.5,.5],[.28,.52],[.72,.52],[.5,.28],[.5,.74],[.18,.35],[.82,.35]],found=[];
 for(const [x,y] of points){
  const mask=await segmentObject(image,[{brushMode:1,point:[{x,y}],isCompleted:true}]),bounds=maskInfo(mask);
  if(!bounds||bounds.coverage<.015||bounds.coverage>.72||found.some(item=>overlap(item.bounds,bounds)>.58))continue;
  const centerDistance=Math.hypot(bounds.cx-.5,bounds.cy-.5),sizeFit=1-Math.min(1,Math.abs(bounds.coverage-.2)/.35),score=sizeFit*.55+(1-Math.min(1,centerDistance/.7))*.3+(bounds.edge?0:.15);
  found.push({mask,bounds,point:{x,y},score});
 }
 return found.sort((a,b)=>b.score-a.score).slice(0,limit);
}
export function composite(source, mask) {
  const out = document.createElement('canvas'); out.width = source.width; out.height = source.height;
  const ctx = out.getContext('2d'); ctx.drawImage(source, 0, 0);
  ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(mask, 0, 0); ctx.globalCompositeOperation = 'source-over';
  return out;
}
export function trimmed(canvas) {
  const { width: w, height: h } = canvas; const ctx = canvas.getContext('2d'); const pixels = ctx.getImageData(0, 0, w, h).data;
  let left = w, top = h, right = -1, bottom = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (pixels[(y * w + x) * 4 + 3] > 20) { left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y); }
  if (right < 0) throw new Error('There is no character left. Restore a little of your object or reset the cutout.');
  left = Math.max(0, left - 12); top = Math.max(0, top - 12); right = Math.min(w - 1, right + 12); bottom = Math.min(h - 1, bottom + 12);
  const out = document.createElement('canvas'); out.width = right - left + 1; out.height = bottom - top + 1;
  out.getContext('2d').drawImage(canvas, left, top, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}
