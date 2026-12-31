import fs from 'node:fs'
import {dictionary} from 'cmu-pronouncing-dictionary'
const pack=JSON.parse(fs.readFileSync('lessons.js','utf8').split(' = ')[1].trim().slice(0,-1))
const words=new Set(Object.values(pack).flatMap(v=>v.word.flatMap(row=>row[4].toLowerCase().match(/[a-z']+/g))))
const scenes=JSON.parse(fs.readFileSync('scenes.js','utf8').split(' = ')[1].trim().slice(0,-1))
for(const scene of scenes)for(const {en:[before,a,b,after]} of scene.steps){
  for(const middle of [a,b])for(const word of (before+middle+after).toLowerCase().match(/[a-z']+/g))words.add(word)
}
const phones={}
for(const word of words){
 const variants=[word,word+'(2)',word+'(3)',word+'(4)'].map(w=>dictionary[w]).filter(Boolean)
 if(!variants.length)throw Error('Missing pronunciation: '+word)
 phones[word]=[...new Set(variants.map(v=>v.replace(/[012]/g,'')))]
}
console.log(words.size,'words in pronunciation dictionary')
fs.writeFileSync('phones.json',JSON.stringify(phones))
