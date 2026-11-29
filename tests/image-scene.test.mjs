import test from 'node:test';
import assert from 'node:assert/strict';
import {buildImageScene} from '../server/image-scene.mjs';
import {buildImagePlan} from '../server/image-prompt.mjs';

test('image planning requires an adult fictional test and a confirmed place',()=>{
 assert.throws(()=>buildImageScene({facts:{place:'A forest village'}}),/adult/i);
 assert.throws(()=>buildImageScene({adultRoleplay:true,facts:{}}),/setting/i);
});

test('auto camera selects sky view only from confirmed flying action',()=>{
 const ground=buildImageScene({adultRoleplay:true,facts:{place:'A forest village',problem:'A cooking fire'}});
 const sky=buildImageScene({adultRoleplay:true,trigger:'major-event',facts:{place:'A forest village',detail:'He flies above the village'}});
 assert.equal(ground.composition.camera_mode,'ground-view');
 assert.equal(sky.composition.camera_mode,'sky-view');
});

test('image plan uses confirmed facts, safe reference metadata, and no protagonist',()=>{
 const plan=buildImagePlan(buildImageScene({adultRoleplay:true,trigger:'major-event',facts:{place:'A small forest village',problem:'A cooking fire started',action:'The hero saves the villagers'}}));
 assert.match(plan.prompt,/A small forest village/);
 assert.match(plan.prompt,/A cooking fire started/);
 assert.match(plan.prompt,/do not render the protagonist/i);
 assert.equal(plan.references.length,2);
 assert.ok(plan.references.every(reference=>!('path' in reference)));
 assert.ok(plan.referenceFiles.every(path=>path.includes('/image-system/references/')));
});
