const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const protobuf = require('protobufjs');
const xml = require('xml-js');
const type = protobuf.loadSync(path.join(__dirname,'employee.proto')).lookupType('Employees');
const data = { employees: [
  {id:1,name:'Amal',position:'Developer',salary:12000},
  {id:2,name:'Ali',position:'Analyst',salary:10500}
]};
const options={compact:true,spaces:2};
function measure(label,fn){
  const start=performance.now();
  const result=fn();
  console.log(label, (performance.now()-start).toFixed(3),'ms');
  return result;
}
const json=measure('JSON encode',()=>JSON.stringify(data,null,2));
measure('JSON decode',()=>JSON.parse(json));
const xmlData=measure('XML encode',()=>xml.js2xml({root:{employees:{employee:data.employees.map(e=>Object.fromEntries(Object.entries(e).map(([k,v])=>[k,{_text:String(v)}])))}}},options));
measure('XML decode',()=>xml.xml2js(xmlData,options));
const error=type.verify(data);
if(error) throw Error(error);
const binary=measure('Protobuf encode',()=>type.encode(type.create(data)).finish());
measure('Protobuf decode',()=>type.decode(binary));
for(const [name,content] of [['data.json',json],['data.xml',xmlData],['data.proto',binary]]){
 const file=path.join(__dirname,name);
 fs.writeFileSync(file,content);
 console.log(name,fs.statSync(file).size,'bytes');
}

