// Production assets only. Never expose a Vite dev server to the phones.
import {build, preview} from 'vite';
import react from '@vitejs/plugin-react';
import {parse} from 'dotenv';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {networkInterfaces} from 'node:os';

const [host,token,portText='4192'] = process.argv.slice(2);
const port = Number(portText);
if (!/^[a-f0-9]{32}$/.test(token) || !Number.isInteger(port) || port<1024 || port>65535 ||
    !/^(127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(host) ||
    !Object.values(networkInterfaces()).flat().some(n=>n.address===host)) {
  throw Error('Expected a local IPv4 address, 32 hex room ID and optional port');
}
const env=parse(readFileSync('.env.local'));
if (!env.VITE_FIREBASE_API_KEY || !env.VITE_FIREBASE_PROJECT_ID ||
    env.VITE_FIREBASE_EMULATORS==='1' || env.VITE_REQUIRE_MEMBERSHIP==='1') {
  throw Error('Trial requires live Firebase configuration and compatible room access');
}
const dir=resolve('node_modules/.sob-phone-'+token);
const sdk=resolve('scripts/playtestFirestore.mjs').replaceAll('\\','/');
const base={configFile:false,envFile:false,envPrefix:'SOB_UNUSED_',logLevel:'error',build:{outDir:dir,emptyOutDir:false}};
const config=Object.fromEntries(Object.entries(env).filter(([k])=>/^VITE_FIREBASE_(API_KEY|PROJECT_ID|APP_ID|AUTH_DOMAIN)$/.test(k)));
await build({...base,plugins:[react(),{
  name:'isolated-live-trial',enforce:'pre',
  resolveId(id,importer){
    if(id==='firebase/firestore' && importer!==sdk) return '\\0trial-firebase';
  },
  load(id){
    if(id==='\\0trial-firebase') return `
      import {scopedRefs} from '${sdk}';
      export * from '${sdk}';
      export const {doc,collection}=scopedRefs('${token}');
    `;
  },
  transform(code,id){
    if(id.endsWith('/firebase/firebaseConfig.js')) return code.replace('import.meta.env',JSON.stringify(config));
    if(id.endsWith('/src/main.jsx')) return code.split("if ('serviceWorker' in navigator)")[0];
  },
  transformIndexHtml:{order:'pre',handler(html){
    return html.replace('src="/src/main.jsx"', 'src="/scripts/phoneEntry.mjs"');
  }}
}],define:{__PLAYTEST_ROOM__:JSON.stringify(token)}});
const index=readFileSync(resolve(dir,'index.html'),'utf8');
const entry=index.match(/src="\/(assets\/index-[\w-]+\.js)"/)?.[1];
// The SDK path guard can be split into a statically imported shared chunk.
// Inspect only this entry and the JS modules it actually imports.
const main=entry && readFileSync(resolve(dir,entry),'utf8');
const imports=main && [...main.matchAll(/(?:from\s*|import\s*)["']\.\/([\w-]+\.js)["']/g)];
const bundle=main && [main,...imports.map(([,file])=>readFileSync(resolve(dir,'assets',file),'utf8'))].join('\n');
if(!bundle || !['Trial isolation failed','Unexpected playtest path','sob:trialRoom',token].every(v=>bundle.includes(v))) {
  throw Error('Missing room guard. Refusing to serve this build.');
}
if (process.argv.includes('--build-only')) process.exit(0);
const server=await preview({...base,preview:{host,port,strictPort:true,headers:{'Cache-Control':'no-store'}}});
server.printUrls();
console.log('Playtest '+token.slice(0,6)+' · use /?role=DM and /?role=Player');
