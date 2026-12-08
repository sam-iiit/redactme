import { analyze, applyDecisions } from './engine.mjs';
import { applyRegulationPresets } from './regulation-presets.mjs';
const MAX=50000;
const clone=value=>structuredClone(value);
export function createSandboxSession() {
  let source='',analysis=null,decisions={},manual=null,preset=null,confirmed=false,context={recipient:'Public issue tracker',purpose:''},history=[];
  function checkpoint(){history.push(clone({decisions,manual,preset,confirmed}));if(history.length>30)history.shift();}
  function mutable(){if(!analysis)throw new Error('Scan the original first.');if(manual!==null)throw new Error('Return to review controls before changing a finding.');}
  const groups=()=>{
    const grouped=new Map();
    for(const f of analysis?.findings||[]){const key=f.type+'\0'+(f.decodedValue??f.value);if(!grouped.has(key))grouped.set(key,{...f,members:[]});grouped.get(key).members.push(f);}
    return [...grouped.values()];
  };
  function view(){
    const result=analysis?applyDecisions(source,analysis.findings,decisions):{text:'',errors:[],appliedCount:0};
    const output=manual===null?result.text:manual;
    if(manual!==null && analysis?.format==='json'){try{JSON.parse(output);}catch{result.errors.push('The manually edited copy is not valid JSON. Fix the syntax or return to review controls.');}}
    if(manual!==null && analysis?.format==='ndjson'){try{const lines=output.split(/\r?\n/).filter(t=>t.trim());if(!lines.length)throw new Error();for(const line of lines)JSON.parse(line);}catch{result.errors.push('Each line of the manually edited copy must contain valid JSON.');}}
    const pending=(analysis?.findings||[]).filter(f=>!decisions[f.id]).length;
    return clone({source,analysis,decisions,manual:manual!==null,preset,output,errors:result.errors,confirmed,context,groups:groups(),pending,canUndo:!!history.length,
      canExport:!!analysis&&!!output.trim()&&!result.errors.length&&confirmed&&(manual!==null||pending===0)});
  }
  return {
    view,
    setSource(text){if(typeof text!=='string'||text.length>MAX)throw new Error('Use a text file of at most 50,000 characters.');source=text;analysis=null;decisions={};manual=null;preset=null;confirmed=false;history=[];},
    scan(){analysis=analyze(source);decisions={};manual=null;preset=null;confirmed=false;history=[];return view();},
    setContext(recipient,purpose){context={recipient:String(recipient).slice(0,100),purpose:String(purpose).slice(0,500)};confirmed=false;},
    decide(id,action,replacement=''){
      mutable();const group=groups().find(g=>g.id===id);if(!group)throw new Error('That finding no longer exists. Scan again.');
      if(action&&!['keep','remove','replace','generalize'].includes(action))throw new Error('Unknown review action.');
      checkpoint();for(const f of group.members){if(action)decisions[f.id]={action,replacement};else delete decisions[f.id];}confirmed=false;
    },
    applyToPending(type,action){mutable();if(!['remove','replace'].includes(action))throw new Error('Choose replace or remove.');checkpoint();for(const f of analysis.findings)if((!type||(Array.isArray(type)?type.includes(f.type):f.type===type))&&!decisions[f.id])decisions[f.id]={action};confirmed=false;},
    mark(start,end){
      if(!analysis)analysis=analyze(source);
      mutable();if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>source.length||start>=end)throw new Error('Select text in the original, then mark it.');
      if(analysis.findings.some(f=>start<f.end&&end>f.start))throw new Error('That overlaps a finding. Inspect its existing review card.');
      const f={id:`manual-${start}-${end}`,start,end,value:source.slice(start,end),type:'manual',label:'Your contextual selection',reason:'You marked a detail the pattern scanner did not identify. Explain the decision using recipient and purpose.',line:source.slice(0,start).split('\n').length};
      const check=applyDecisions(source,[f],{[f.id]:{action:'remove'}});if(check.errors.length)throw new Error(check.errors[0]);
      analysis.findings.push(f);analysis.findings.sort((a,b)=>a.start-b.start);confirmed=false;
    },
    applyPresets(ids){
      const { text, ...summary } = applyRegulationPresets(source, ids);
      if (text.length > MAX) throw new Error('Keep the output below 50,000 characters.');
      const originalAnalysis = analysis ?? analyze(source);
      checkpoint();
      analysis = originalAnalysis;
      manual = text;
      preset = summary;
      confirmed = false;
    },
    editOutput(text){if(!analysis)throw new Error('Scan the original first.');if(text.length>MAX)throw new Error('Keep the output below 50,000 characters.');if(manual===null)checkpoint();manual=text;preset=null;confirmed=false;},
    useGenerated(){checkpoint();manual=null;preset=null;confirmed=false;},
    confirm(value){confirmed=value===true;},
    undo(){const prev=history.pop();if(prev){({decisions,manual,preset}=prev);confirmed=false;}return view();},
    report(){const v=view();if(!v.canExport)throw new Error('Finish the decisions and review the output before exporting.');return {title:'Privacy Lab review record',version:1,context:clone(context),format:analysis.format,manualOutput:v.manual,regulationPresets:v.preset?.names??[],notice:'A human-reviewed preparation, not a privacy or compliance certificate. Source values are omitted from this record.',decisions:groups().map(g=>({type:g.type,label:g.label,occurrences:g.members.length,lines:g.members.map(f=>f.line),paths:g.members.map(f=>f.path).filter(Boolean),action:decisions[g.id]?.action||'edited manually'}))};},
    reset(){source='';analysis=null;decisions={};manual=null;preset=null;confirmed=false;history=[];context={recipient:'Public issue tracker',purpose:''};}
  };
}
