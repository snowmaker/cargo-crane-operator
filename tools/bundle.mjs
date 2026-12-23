// Bundle the playable site in src/ into a single file for both HTTP
// and file://. Keep art, shaders, CSS, fonts and licences in that file.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {readFileSync,writeFileSync,existsSync,readdirSync,statSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {resources} from '../src/resources.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const src=join(root,'src'),web=join(root,'web');
const out=join(web,'index.html');
mkdirSync(web,{recursive:true});
const read=name=>readFileSync(join(src,name),'utf8');
const binary=process.env.ESBUILD||[
  join(root,'node_modules/.bin/esbuild')
].find(existsSync)||'esbuild';
const js=execFileSync(binary,[
  'src/main.js','--bundle','--format=iife','--target=es2022','--minify','--legal-comments=none',
  '--charset=utf8','--log-level=warning','--define:CRANE_PACKED=true'
],{encoding:'utf8',maxBuffer:12_000_000,cwd:root});
const css=read('style.css').replace(/url\("\.\/(vendor\/lato-\w+\.woff2)"\)/g,(_,path)=>
  'url("data:font/woff2;base64,'+readFileSync(join(src,path)).toString('base64')+'")');
const notices=['THREE','LATO'].map(name=>read('vendor/'+name+'-LICENSE.txt')).join('\n\n');
const escapeEnd=text=>text.replace(/<\/script/gi,'<\\/script');
const plate=ext=>'data:image/'+(ext==='jpg'?'jpeg':ext)+';base64,'+
  readFileSync(join(src,'dawn.'+ext)).toString('base64');
// Put the executable touch portion before the large, desktop-only maps.
// This remains an ordinary single HTML file, including on file://.
const {takes,bakes,...desktop}=resources;
const near={},voices={};desktop.bakes={};desktop.cabLines={};
for(const [id,group] of Object.entries(takes)){
  const later=/^(daily|shift|sail|side|toward.*|away.*|holdIt|down.*|easyDown|stopNow|on|again)$/.test(id);
  (later?desktop.cabLines:voices)[id]=group;
}
for(const [part,bake] of Object.entries(bakes)){
  const needed=/^(sts-(portal|backreach|boom|apex)|spreader|trolley|cab-shell|cab-seat|crew-[01]|flipper|yard-|deck-|hatch-|launch-|yacht-)/.test(part);
  (needed?near:desktop.bakes)[part]=bake;
}
const script=code=>'<script>\n'+escapeEnd(code)+'\n</script>\n';
const progress=n=>`document.getElementById('touchLoad').style.setProperty('--loaded','${n}');`;
const table=script('window.__berthAssets={bakes:'+JSON.stringify(near)+'};'+progress(.28))+
  script('window.__berthAssets.takes='+JSON.stringify(voices)+';'+progress(.57));
const last=script('if(!document.documentElement.classList.contains("touch")){'+
  'const {bakes,cabLines,...maps}='+JSON.stringify(desktop)+';Object.assign(window.__berthAssets.bakes,bakes);'+
  'Object.assign(window.__berthAssets.takes,cabLines);Object.assign(window.__berthAssets,maps)}delete window.__berthAssets;');
const source=read('index.html');
const plateHTML=source.match(/<template id="desktopPlate">[\s\S]*?<\/template>/)[0];
const html=source.replace(plateHTML,'')
  .replace('<script type="module" src="./main.js"></script>',()=>
    '<script type="text/plain" id="third-party-notices">\n'+escapeEnd(notices)+'\n</script>\n'+
    table+script(js)+'<!-- touch ready -->\n'+last+plateHTML)
  .replace('./touch-dawn.webp',()=>'data:image/webp;base64,'+readFileSync(join(src,'touch-dawn.webp')).toString('base64'))
  .replace('<link rel="stylesheet" href="./touch.css">',()=>'<style>\n'+read('touch.css')+'\n</style>')
  .replace('./dawn.avif',()=>plate('avif'))
  .replace('./dawn.jpg',()=>plate('jpg'))
  .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>\n'+css+'\n</style>');
const early=Buffer.byteLength(html.split('<!-- touch ready -->')[0]);
assert.ok(early<4000000,'Desktop assets in the phone bootstrap');
console.log('First touch runtime',early,'bytes');
function bytes(dir){
  return readdirSync(dir).reduce((n,filename)=>{
    const file=join(dir,filename),info=statSync(file);
    return n+(info.isDirectory()?bytes(file):info.size);
  },0);
}
assert.ok(!html.includes('src="./main.js"')&&!html.includes('href="./style.css"'));
assert.equal((css.match(/data:font\/woff2;base64,/g)||[]).length,3);
assert.ok(html.includes('window.__game')&&html.includes('third-party-notices'));
const total=bytes(web)-(existsSync(out)?statSync(out).size:0)+Buffer.byteLength(html);
assert.ok(total<=10_000_000,'web/ exceeds 10 MB');
writeFileSync(out,html);
console.log('web/index.html',Buffer.byteLength(html),'bytes');
console.log('Entire runtime',total,'bytes');
