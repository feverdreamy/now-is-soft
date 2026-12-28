// node build.js  ->  ../Now Is Soft.html (one file, works offline)
const fs=require('fs'),p=require('path'),r=f=>fs.readFileSync(p.join(__dirname,f),'utf8');
fs.writeFileSync(p.join(__dirname,'..','Now Is Soft.html'),r('page.html').replace('/*CODE*/',()=>['"use strict";',r('shaders.js'),r('world.js'),r('main.js')].join('\n')));
new (require('vm').Script)(['"use strict";',r('shaders.js'),r('world.js'),r('main.js')].join('\n'),{filename:'joined.js'}); console.log('built');
