// Run from the project root with node tools/bake.mjs. Offline and single-core.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {makeStructure} from '../src/gantry.js';
import {headblock,carriage,suspension,flipper} from '../src/lifting.js';
import {recorded} from '../src/fabric.js';
mkdirSync('work',{recursive:true});
execFileSync('g++',['-std=c++17','-O3','tools/occlusion.cpp','-o','work/occlusion']);
for(const f of [...Object.values(makeStructure(true)),headblock(),carriage(),suspension(),flipper()])f.geometry();
for(const name of ['decks','terminal','trucks','cab','operator','floor','cargo','hatch','yacht','crossings','headlands','crew']){
  if(existsSync('src/'+name+'.js')){
    const module=await import('../src/'+name+'.js');
    module.bakeParts?.();
  }
}
const bakes={};
function bin(array){return Buffer.from(array.buffer,array.byteOffset,array.byteLength)}
for(const [name,g] of recorded){
  const v=g.attributes.position.count,n=g.index.count;
  const data=Buffer.concat(['position','normal','color'].map(k=>bin(g.attributes[k].array)).concat(bin(Uint32Array.from(g.index.array))));
  const range=g.userData.range??(name.startsWith('sts-')?3.2:name.startsWith('cab-')?.61:1.3);
  const rays=v>12000?32:56;
  const out=execFileSync('work/occlusion',[v,n,rays,range,Number(!!g.userData.curved)],{input:data,maxBuffer:12000000});
  if(out.length!==3*v)throw Error(name+' failed to bake');
  bakes[name]={n:v,blob:out.toString('base64')};
  console.log(name,v,'vertices',rays,'samples, mean visibility',Math.round(out.reduce((a,b)=>a+b,0)/out.length/2.55)+'%');
}
writeFileSync('src/bake-data.js','// Generated offline with node tools/bake.mjs\nexport const bakes='+JSON.stringify(bakes)+';\n');
