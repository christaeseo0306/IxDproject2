import {AiError,FACT_KEYS} from './story-ai.mjs';

export const IMAGE_FACT_KEYS=['place','problem','action','detail','reason','consequence','ending'];
const text=value=>typeof value==='string'?value.trim().slice(0,600):'';
const skyWords=/\b(fly|flies|flying|flew|sky|cloud|air|above|upward)\b/i;

export function buildImageScene(body={}){
 if(body.adultRoleplay!==true)throw new AiError('Image planning is for an adult using fictional story details.',403);
 const facts=Object.fromEntries(FACT_KEYS.map(key=>[key,text(body.facts?.[key])]));
 if(!facts.place)throw new AiError('Confirm the story setting before preparing a background.');
 const requested=body.cameraMode||'auto';
 if(!['auto','ground-view','sky-view'].includes(requested))throw new AiError('Choose Ground View, Sky View, or Auto.');
 const visibleAction=[facts.action,facts.detail,facts.consequence,facts.ending].filter(Boolean).join(' ');
 const cameraMode=requested==='auto'&&skyWords.test(visibleAction)?'sky-view':requested==='auto'?'ground-view':requested;
 const trigger=['setting-confirmed','major-event','ending','correction'].includes(body.trigger)?body.trigger:'setting-confirmed';
 const confirmedStory={
  location:facts.place,
  time_of_day:null,
  weather:null,
  environment_description:[],
  confirmed_characters:[],
  confirmed_objects:[],
  confirmed_events:trigger==='setting-confirmed'?[]:[facts.problem,facts.action,facts.detail,facts.consequence,facts.ending].filter(Boolean),
  explicit_exclusions:[],
 };
 return {
  style_id:'soft-pastel-storyworld-v1',
  world_id:text(body.worldId)||null,
  scene_id:text(body.sceneId)||crypto.randomUUID(),
  trigger,
  confirmed_story:confirmedStory,
  visual_interpretation:{neutral_environment_details:[],palette:[],lighting:'soft natural light',mood:'neutral'},
  composition:{aspect_ratio:'16:9',camera_mode:cameraMode,character_zone:{x_min:.2,x_max:.8,y_min:.2,y_max:.8},character_contact_point:{x:.5,y:.8},upper_quiet_zone:.2,render_main_character:false,render_interface:false},
  continuity:{reference_scene_id:text(body.referenceSceneId)||null,preserve_environment_features:Array.isArray(body.preserveEnvironmentFeatures)?body.preserveEnvironmentFeatures.map(text).filter(Boolean).slice(0,12):[],allowed_changes:Array.isArray(body.allowedChanges)?body.allowedChanges.map(text).filter(Boolean).slice(0,12):[]},
  source_facts:Object.fromEntries(IMAGE_FACT_KEYS.map(key=>[key,facts[key]])),
 };
}
