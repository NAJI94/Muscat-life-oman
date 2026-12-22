import {defineConfig} from 'vite';
import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const pkg=JSON.parse(readFileSync('package.json','utf8')),id=`${pkg.version}-${(process.env.GITHUB_SHA||Date.now().toString(36)).slice(0,8)}`;
// version.json tells running copies of the game that a newer one is out, what is new in it and which files it is made of
const release={name:'release',apply:'build',closeBundle(){const dir='dist/assets',files=readdirSync(dir).filter(f=>!/^(admin|classic)/.test(f)).map(f=>['assets/'+f,statSync(join(dir,f)).size]);let news={};try{news=JSON.parse(readFileSync('public/news.json','utf8'))}catch{}
  writeFileSync('dist/version.json',JSON.stringify({id,v:pkg.version,news:news[pkg.version]||[],size:files.reduce((s,f)=>s+f[1],0),files}))}};
export default defineConfig({
  base:'/Muscat-life-oman/',plugins:[release],define:{__BUILD__:JSON.stringify(id)},
  build:{target:'es2020',sourcemap:false,assetsInlineLimit:0,rollupOptions:{input:{main:'index.html',classic:'classic.html',admin:'admin.html'}}},
});
