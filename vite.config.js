import {defineConfig} from 'vite';
import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const pkg=JSON.parse(readFileSync('package.json','utf8')),id=`${pkg.version}-${(process.env.GITHUB_SHA||Date.now().toString(36)).slice(0,8)}`;
// version.json tells running copies of the game that a newer one is out, what is new in it and which files it is made of
const release={name:'release',apply:'build',closeBundle(){const dir='dist/assets',files=readdirSync(dir).filter(f=>!/^admin/.test(f)).map(f=>['assets/'+f,statSync(join(dir,f)).size]);let news={};try{news=JSON.parse(readFileSync('public/news.json','utf8'))}catch{}
  writeFileSync('dist/version.json',JSON.stringify({id,v:pkg.version,news:news[pkg.version]||[],size:files.reduce((s,f)=>s+f[1],0),files}))}};
// what seldom changes gets a file of its own (the 3D library, the map, the drawn models), so an update fetches only the game's own code again
const part=id=>/node_modules\/three\//.test(id)?'three':/src\/(mawaleh|fences|apart)\.js$/.test(id)?'map':/src\/models\.js$/.test(id)?'models':undefined;
export default defineConfig({
  base:'/Muscat-life-oman/',plugins:[release],define:{__BUILD__:JSON.stringify(id)},
  build:{target:'es2020',sourcemap:false,assetsInlineLimit:0,rollupOptions:{input:{main:'index.html',admin:'admin.html'},output:{manualChunks:part}}},
});
