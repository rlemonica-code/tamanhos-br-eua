// Gera ../index.html a partir de shell.html + data.js + app.jsx (JSX compilado, sem Babel no navegador)
const fs=require('fs'),path=require('path'),B=require('@babel/standalone');
const d=p=>path.join(__dirname,p);
const app=B.transform(fs.readFileSync(d('app.jsx'),'utf8'),{presets:[['env',{targets:'defaults'}],'react'],comments:false,compact:true}).code;
let s=fs.readFileSync(d('shell.html'),'utf8');
s=s.replace('/*DATA*/',()=>fs.readFileSync(d('data.js'),'utf8')).replace('/*APP*/',()=>app);
fs.writeFileSync(d('../index.html'),s);console.log('ok',s.length);
