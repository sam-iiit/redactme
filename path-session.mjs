import { pathRooms,checkPathTask,trackForRoom,learningTracks,entryRoomId,expertRoomId } from './path-content.mjs';
const clone=v=>structuredClone(v);
export function createPathSession(){
 let records={};
 const room=id=>{const r=pathRooms.find(r=>r.id===id);if(!r)throw new Error('Unknown room.');return r;};
 const rec=id=>records[id]||={lessonRead:false,draft:room(id).mission.source,note:'',attempts:[],hintCount:0,completed:false,result:null,lastChecked:null};
 const recommended=id=>{
  if(rec(id).completed)return false;
  if(id===entryRoomId)return true;
  if(id===expertRoomId)return rec(entryRoomId).completed&&learningTracks.every(track=>track.roomIds.every(roomId=>rec(roomId).completed));
  const track=trackForRoom(id);
  if(!track)return false;
  const index=track.roomIds.indexOf(id);
  return rec(entryRoomId).completed&&track.roomIds.slice(0,index).every(roomId=>rec(roomId).completed);
 };
 return {
  snapshot(){return clone({records,completed:pathRooms.filter(r=>rec(r.id).completed).length,total:pathRooms.length});},
  record(id){return clone(rec(id));},isRecommended:recommended,
  read(id){rec(id).lessonRead=true;},
  draft(id,text){const r=rec(id);if(typeof text!=='string'||text.length>50000)throw new Error('Keep the task below 50,000 characters.');r.draft=text;},
  note(id,text){if(typeof text!=='string')throw new TypeError('Enter your explanation as text.');rec(id).note=text;},
  check(id){const r=rec(id);if(!r.lessonRead)throw new Error('Open the lab before running task checks.');if((id==='independent'||id===expertRoomId)&&!r.attempts.length&&r.draft.trim()===room(id).mission.source.trim())throw new Error('Make your first edit before checking this report.');r.result=checkPathTask(id,r.draft);r.lastChecked=r.draft;r.attempts.push({draft:r.draft,note:r.note,result:clone(r.result),hintsRequested:r.hintCount});return clone(r.result);},
  hint(id){const r=rec(id);if((id==='independent'||id===expertRoomId)&&!r.attempts.length)throw new Error('Check your first draft before requesting a hint.');const hints=room(id).mission.hints;r.hintCount++;return hints[Math.min(r.hintCount-1,hints.length-1)];},
  submit(id){const r=rec(id);if(!r.lessonRead||!r.result?.allPassed||r.lastChecked!==r.draft)throw new Error('Run task checks on the current copy and address the feedback first.');if(!r.note.trim())throw new Error('Explain an edit and a useful detail you kept.');r.completed=true;r.submission=clone({draft:r.draft,note:r.note,checks:r.result,attempts:r.attempts.length});},
  export(){return clone({title:'Developer privacy learning record',version:1,notice:'Lesson completion and authored task checks record supported practice. Explanations require human review. No learning gains or certification are established.',rooms:pathRooms.map(r=>({id:r.id,title:r.title,recipient:r.mission.recipient,purpose:r.mission.purpose})),records});},
  reset(){records={};}
 };
}
