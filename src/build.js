const fs=require('fs'),B=require('@babel/standalone');
const app=B.transform(fs.readFileSync('app.jsx','utf8'),{presets:[['env',{targets:'defaults'}],'react'],comments:false,compact:true}).code;
let s=fs.readFileSync('shell.html','utf8');
s=s.replace('/*DATA*/',()=>fs.readFileSync('data.js','utf8')).replace('/*APP*/',()=>app);
fs.writeFileSync('index.html',s);console.log('ok',s.length);
