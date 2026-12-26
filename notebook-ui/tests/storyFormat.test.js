import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readStory,saveStory} from '../src/storyFormat.js'

test('formatted text reopens without markup in visible text',()=>{
  const doc=readStory('## Story\n\n**Hello** 世界\n\n- one\n- two')
  assert.equal(doc.textContent,'StoryHello 世界onetwo')
  assert.ok(readStory(saveStory(doc)).eq(doc))
})
test('preserve literal stars, code and soft breaks',()=>{
  const doc=readStory('A * B\nC\n\n~~~python\nx = 2 * 3\n~~~')
  assert.ok(readStory(saveStory(doc)).eq(doc))
  assert.equal(saveStory(readStory('   ')), '')
})
