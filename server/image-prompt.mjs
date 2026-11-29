import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {AiError} from './story-ai.mjs';

const root=resolve(import.meta.dirname,'../image-system');
const [basePrompt,cameraPresets]=await Promise.all([
 readFile(resolve(root,'base-prompt.txt'),'utf8'),
 readFile(resolve(root,'camera-presets.json'),'utf8').then(JSON.parse),
]);

const referenceCatalog={
 master:{id:'master-style',role:'medium-style',path:resolve(root,'references/master-style.jpg')},
 'ground-view':{id:'jungle-ground',role:'camera-layout',path:resolve(root,'references/jungle-ground.png')},
 'sky-view':{id:'jungle-sky',role:'camera-layout',path:resolve(root,'references/jungle-sky.png')},
};

const lines=(label,values)=>values.length?`${label}: ${values.join(' | ')}`:`${label}: none confirmed`;
export function buildImagePlan(scene){
 const camera=cameraPresets[scene.composition.camera_mode];
 if(!camera)throw new AiError('The image camera preset is missing.',500);
 const c=scene.confirmed_story,continuity=scene.continuity;
 const dynamic=[
  'DYNAMIC SCENE — CHILD-CONFIRMED FACTS ONLY',
  `Location: ${c.location}`,
  lines('Confirmed visible events',c.confirmed_events),
  lines('Confirmed objects',c.confirmed_objects),
  `Time of day: ${c.time_of_day||'unspecified; do not dramatize'}`,
  `Weather: ${c.weather||'unspecified; use a quiet neutral default'}`,
  '',
  `CAMERA PRESET — ${scene.composition.camera_mode}`,
  camera,
  'Keep the central character zone clear: x .2–.8 and y .2–.8. Keep the upper fifth quiet. Do not render the protagonist or interface.',
  '',
  'CONTINUITY',
  lines('Preserve',continuity.preserve_environment_features),
  lines('Allowed changes',continuity.allowed_changes),
  '',
  'SCENE-SPECIFIC EXCLUSIONS',
  'No unconfirmed people, animals, villains, monsters, danger, damage, smoke, footprints, clues, magical objects, emotions, solutions, rewards, endings, text, interface, or protagonist.',
  'Reference images define medium or layout only. Do not copy their birds, flowers, jungle plants, stones, weather, objects, characters, or events unless confirmed above.',
 ].join('\n');
 const references=[referenceCatalog.master,referenceCatalog[scene.composition.camera_mode]];
 return {
  version:'soft-pastel-storyworld-v1',
  model:'gpt-image-2.6-sunburst',
  endpoint:'/v1/images/edits',
  parameters:{size:'1536x864',quality:'medium',complexity:'medium',output_format:'webp',background:'opaque',moderation:'auto',n:1},
  scene,
  references:references.map(({path,...safe})=>safe),
  referenceFiles:references.map(r=>r.path),
  prompt:`${basePrompt.trim()}\n\n${dynamic}`,
 };
}
