const fs=require('node:fs'),assert=require('node:assert/strict')
const scenes=JSON.parse(fs.readFileSync('scenes.js','utf8').split(' = ')[1].trim().slice(0,-1))
const compare=require('./phonemes.js'),dict=require('./phones.json')
const items=new Set()
for(const scene of scenes){
 assert.equal(scene.steps.length,5)
 assert(scene.tip&&scene.pattern)
 for(const {en,meaning} of scene.steps){
  assert.notEqual(en[1],en[2])
  for(const n of [1,2]){
   const s=en[0]+en[n]+en[3]
   assert(meaning[n]&&s.trim())
   const words=s.toLowerCase().match(/[a-z']+/g)
   const result=compare(s,words.flatMap(w=>dict[w][0].split(' ')),dict)
   assert.equal(result.score,100)
   items.add(s)
  }
 }
}
console.log(items.size,'distinct spoken examples')
