import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sceneFor, pageRoute, sceneDrawing} from '../src/pageMotion.js'
import {poseAt} from '../src/walk.js'
import {morphDrawing, inkFor} from '../src/poses.js'
import {characterLines, invitation} from '../src/copy.js'

test('Home keeps original English copy',()=>{
  assert.equal(invitation,'you scroll, I jump')
  assert.equal(characterLines(0)[0],'I’m stretching. Obviously.')
  assert.equal(characterLines(0.5)[0],'You scroll. I do the cardio.')
})
test('Each other page has a different animation and Chinese remarks',()=>{
  const pages=['issues','issue/1','new','edit/1','mine','about','login','signup','profile']
  assert.equal(new Set(pages.map(p=>JSON.stringify(sceneFor(p).points))).size,pages.length)
  for(const page of pages){
    assert.equal(sceneFor(page).lines.length,3)
    assert.ok(sceneFor(page).lines.every(l=>/[\u3400-\u9fff]/.test(l)))
    for(const compact of [true,false]){
      const size=compact?52:70,width=compact?250:40,height=600
      const route=pageRoute(page,{size,width,height,duration:1000,compact})
      for(let scroll=0;scroll<=1000;scroll+=5){
        const pose=poseAt(route,scroll)
        assert.ok(pose.x>=0 && pose.x<=width)
        assert.ok(pose.y>=0 && pose.y<=height+16)
        const {from,to,k}=sceneDrawing(page,pose.t)
        assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(inkFor(morphDrawing(from,to,k)))))
        assert.deepEqual(poseAt(route,scroll,true),poseAt(route,0))
      }
      const last=sceneDrawing(page,1)
      assert.equal(last.to,'nap')
      assert.equal(last.k,1)
    }
  }
})
