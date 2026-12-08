import { pathRooms, learningTracks, trackForRoom, expertiseLevels, entryRoomId, expertRoomId } from './path-content.mjs';
import { createPathSession } from './path-session.mjs';
import { createSandbox } from './sandbox.mjs';
export function createPrivacyPath({shell,e,icon,notify,goTo,rubricMarkup}){
 const session=createPathSession(),labs=new Map();let selected=entryRoomId,selectedTrack='beginner',view='lesson',hintText='';
 const manualReview = room => ['usefulness','context','independent','aggregate','scoped-tokens',expertRoomId].includes(room.id);
 const current=()=>pathRooms.find(r=>r.id===selected);
 function open(id,mode='lesson'){selected=id;selectedTrack=trackForRoom(id)?.id??selectedTrack;view=mode;hintText='';goTo('path-room');}
 function roomStatus(id){
  if(session.record(id).completed)return {tone:'complete',label:'Completed'};
  if(session.isRecommended(id))return {tone:'current',label:'Up next'};
  return {tone:'later',label:'Do later'};
 }
 function outline(){const track=trackForRoom(selected);if(!track)return `<nav class="room-outline" aria-label="Shared course rooms"><p>Developer privacy</p><button class="selected" data-path-room="${selected}" aria-current="step"><div>${e(current().title)}</div></button></nav>`;return `<nav class="room-outline" aria-label="Learning path rooms"><p>${e(trackForRoom(selected).title)} path</p>${roomsFor(trackForRoom(selected)).map((r,i)=>{const status=roomStatus(r.id);return `<button data-path-room="${r.id}" class="${r.id===selected?'selected':''} ${status.tone}" ${r.id===selected?'aria-current="step"':''}><span>${status.tone==='complete'?'✓':i+1}</span><div>${e(r.title)}<small>${status.label}</small></div></button>`;}).join('')}</nav>`;}
 const roomsFor = track => track.roomIds.map(id => pathRooms.find(room => room.id === id));
 const trackCompleted = track => track.roomIds.filter(id => session.record(id).completed).length;
 const nextRoom = room => {
  const track=trackForRoom(room.id);
  return track?.roomIds[track.roomIds.indexOf(room.id)+1];
 };
 function sharedNode(id, level) {
  const room=pathRooms.find(item=>item.id===id), status=roomStatus(id);
  return `<div class="shared-map-node"><button class="map-room ${status.tone}" data-map-room="${id}">
   <span class="map-level">${level}</span><strong>${e(room.title)}</strong><span class="shared-room-description">${e(room.subtitle)}</span><span class="map-room-status">${status.label}</span>
  </button></div>`;
 }
 function home() {
  const {completed,total}=session.snapshot();
  shell(`<section class="course-overview" aria-labelledby="course-title">
   <div class="course-overview-copy"><h1 id="course-title">Developer privacy</h1></div>
   <div class="course-progress-panel"><label for="roadmap-progress">Overall progress</label><strong>${completed}<span> / ${total} rooms complete</span></strong><progress id="roadmap-progress" class="sr-only" value="${completed}" max="${total}"></progress></div>
  </section>
  <section class="skill-map" aria-labelledby="skill-map-title">
   <header class="map-intro"><h2 id="skill-map-title">Privacy skill map</h2><p>Start with the entry room, then take the branches in any order.</p><ul class="map-key" aria-label="Room status"><li class="current">Up next</li><li class="complete">Completed</li><li class="later">Do later</li></ul></header>
   <div class="map-stem" aria-hidden="true"></div>${sharedNode(entryRoomId,'Entry room')}
   <div class="map-fork" aria-hidden="true"></div>
   <div class="skill-map-branches">${learningTracks.map(track=>{
    const done=trackCompleted(track), rooms=roomsFor(track);
    return `<section class="map-branch map-${track.id}">
     <header><h3>${e(track.title)}</h3><p>${e(track.description)}</p><span>${done} / ${rooms.length} complete</span></header>
     <ol>${rooms.map((room,index)=>{
      const status=roomStatus(room.id);
      return `<li><button class="map-room ${status.tone}" data-map-room="${room.id}">
       <span class="map-level">${expertiseLevels[index]}</span><strong>${e(room.title)}</strong><span class="map-room-status">${status.label}</span>
      </button></li>`;
     }).join('')}</ol>
     <button class="map-track-link" data-learning-track="${track.id}">View ${e(track.title.toLowerCase())} path</button>
    </section>`;
   }).join('')}</div>
   <div class="map-fork map-join" aria-hidden="true"></div>
   ${sharedNode(expertRoomId,'Expert')}<div class="map-stem" aria-hidden="true"></div>
   <section class="map-award"><div><h3>Developer Privacy badge</h3><p>${completed===total?'You completed the entry room, all three branches, and the Expert capstone.':'Finish the entry room, all three branches, and the Expert capstone to earn the badge.'}</p></div>
    ${completed===total?'<button class="button primary" id="open-completion-badge">View badge</button>':''}</section>
  </section>`);
  document.querySelectorAll('[data-learning-track]').forEach(button=>button.addEventListener('click',()=>{
   selectedTrack=button.dataset.learningTrack;goTo('path-track');
  }));
  document.querySelectorAll('[data-map-room]').forEach(button=>button.addEventListener('click',()=>{
   const id=button.dataset.mapRoom;
   open(id,session.record(id).lessonRead?'lab':'lesson');
  }));
  document.querySelector('#open-completion-badge')?.addEventListener('click',()=>goTo('path-badge'));

 }
 function trackPage() {
  const track=learningTracks.find(item=>item.id===selectedTrack);
  const rooms=roomsFor(track);
  const progress={completed:trackCompleted(track),total:rooms.length};
  const next=rooms.find(room=>!session.record(room.id).completed);
  const entryComplete=session.record(entryRoomId).completed;
  const finished=!next;
  const resume = room => open(room.id, session.record(room.id).lessonRead ? 'lab' : 'lesson');
  const roomRow = room => {
   const record = session.record(room.id);
   const status = roomStatus(room.id);
   return `<li class="roadmap-room ${status.tone}">
     <span class="room-position" aria-hidden="true">${record.completed ? '✓' : String(rooms.indexOf(room) + 1).padStart(2, '0')}</span>
     <div class="roadmap-room-copy"><h3>${e(room.title)}</h3><p>${e(room.subtitle)}</p><span class="roadmap-status">${expertiseLevels[rooms.indexOf(room)]} · ${status.label}</span></div>
     <button class="button ${status.tone === 'current' ? 'primary' : 'secondary'}" data-path-room="${room.id}">${record.completed ? 'Revisit' : record.lessonRead ? 'Resume lab' : 'Open room'}</button>
    </li>`;
  };
  shell(`<button class="text-button subpage-back" id="all-learning-paths">All learning paths</button><section class="course-overview" data-track-theme="${track.id}" aria-labelledby="course-title">
    <div class="course-overview-copy"><h1 id="course-title">${e(track.title)} path</h1><button class="button primary" id="path-continue">${finished ? 'Open notebook' : entryComplete ? 'Continue learning' : 'Open entry room'}</button></div>
    <div class="course-progress-panel"><label for="roadmap-progress">Path progress</label><strong>${progress.completed}<span> / ${progress.total} rooms complete</span></strong>
     <progress id="roadmap-progress" class="sr-only" value="${progress.completed}" max="${progress.total}"></progress><ol class="progress-rooms track-segments" aria-hidden="true">${rooms.map(room => `<li class="${session.record(room.id).completed ? 'done' : session.isRecommended(room.id) ? 'next' : ''}"><span>${e(room.title)}</span></li>`).join('')}</ol></div>
   </section>
   <div class="course-path-grid" data-track-theme="${track.id}">
    <section class="roadmap-steps" aria-label="Privacy learning roadmap"><h2>Your roadmap</h2>
     <div class="roadmap-phase"><ol>${rooms.map(roomRow).join('')}</ol></div>
    </section>
    <aside class="course-next"><section class="course-next-panel">${finished ? '' : '<p class="course-next-label">Up next</p>'}
     <h2>${finished ? 'Path complete' : entryComplete ? e(next.title) : 'Shared entry room'}</h2>
     ${finished ? '' : `<p>${entryComplete ? e(next.goal) : 'Practice deciding what a recipient needs.'}</p>`}

    </section><button class="text-button" id="path-free-sandbox">Open free sandbox</button></aside>
   </div>`);
  document.querySelectorAll('[data-path-room]').forEach(button => button.addEventListener('click', () => {
   const room = pathRooms.find(item => item.id === button.dataset.pathRoom);
   if (room) resume(room);
  }));
  document.querySelector('#all-learning-paths').addEventListener('click',()=>goTo('roadmap'));
  document.querySelector('#path-continue').addEventListener('click', () => finished ? goTo('path-notebook') : entryComplete ? resume(next) : open(entryRoomId));
  document.querySelector('#path-free-sandbox').addEventListener('click', () => goTo('workspace'));
 }
 function roomHeader(r){const track=trackForRoom(r.id),i=track?.roomIds.indexOf(r.id),rec=session.record(r.id);return `<div class="room-page-heading" data-track-theme="${track?.id??r.id}"><div><button class="text-button" id="room-back">${track?e(track.title)+' path':'All learning paths'}</button><p class="path-breadcrumb">${track?`${expertiseLevels[i]} · Room ${i+1} of ${track.roomIds.length}`:r.id===entryRoomId?'Entry room':'Expert'} · ${rec.completed?'Completed':'In progress'}</p><h1>${e(r.title)}</h1><p>${e(r.goal)}</p></div><div class="room-view-tabs" role="group" aria-label="Room view"><button id="room-lesson-tab" aria-pressed="${view==='lesson'}">Lesson</button><button id="room-lab-tab" aria-pressed="${view==='lab'}">${rec.completed?'✓ ':''}Lab</button></div></div>`;}
 function lesson(){const r=current(),rec=session.record(r.id);
  shell(`${roomHeader(r)}<div class="room-reading-layout">${outline()}<article class="room-reading">${r.reading.map(p=>`<section><h2>${e(p.title)}</h2><p>${e(p.text)}</p></section>`).join('')}${r.worked?`<details class="room-worked" open><summary>Worked example</summary><div class="room-worked-panes"><div><h3>Before</h3><pre>${e(r.worked.before)}</pre></div><div><h3>After</h3><pre>${e(r.worked.after)}</pre></div></div><p>${e(r.worked.why)}</p></details>`:''}<div class="room-remember"><strong>Keep in mind</strong><p>${e(r.remember)}</p></div><section class="room-task-preview"><p class="path-side-label">Your lab</p><h2>${e(r.mission.filename)}</h2><dl><dt>Recipient</dt><dd>${e(r.mission.recipient)}</dd><dt>Purpose</dt><dd>${e(r.mission.purpose)}</dd></dl><ul>${r.mission.objectives.map(o=>`<li>${e(o)}</li>`).join('')}</ul><button class="button primary" id="room-start-lab">${rec.lessonRead?'Return to lab':'Open lab'}</button></section></article></div>`);
  bindRoomHeader();bindRooms();document.querySelector('#room-start-lab').addEventListener('click',()=>{session.read(r.id);view='lab';goTo('path-room');});
 }
 function taskHeader(r){return `${roomHeader(r)}<section class="room-lab-brief"><div><strong>Your task</strong>${manualReview(r)?'<p class="room-edit-instruction">Edit the prepared copy directly, then choose Check task.</p>':''}<ul>${r.mission.objectives.map(objective => `<li>${e(objective)}</li>`).join('')}</ul></div></section>`;}
 function taskFooter(r){const rec=session.record(r.id),fresh=rec.lastChecked===rec.draft;return `<section class="room-task-review" aria-label="Task feedback and explanation"><div class="room-feedback-heading"><h2 id="room-feedback-title" tabindex="-1">Task feedback</h2><span id="room-check-status" role="status">${rec.result?(fresh?`${rec.result.passed}/${rec.result.total} requirements addressed`:'Draft changed · run task checks again'):'Check your prepared copy when you are ready.'}</span></div>${hintText?`<p class="room-hint" role="status">${e(hintText)}</p>`:''}${rec.result?`<details class="room-check-details" ${!rec.result.allPassed?'open':''}><summary>${rec.result.allPassed?'View passing requirements':'Read what needs revision'}</summary><div>${rec.result.checks.map(c=>`<article class="room-check-item ${c.pass?'passed':'revise'}"><span>${c.pass?'Pass':'Revise'}</span><div><strong>${e(c.label)}</strong><p>${e(c.detail)}</p></div></article>`).join('')}</div></details>`:''}<label for="room-review-note"><strong>Explain your review</strong><span>${e(r.reflection)}</span><textarea id="room-review-note" rows="3" placeholder="Explain an edit, a detail you kept, and why both fit the recipient.">${e(rec.note)}</textarea></label><div class="room-save-actions"><button class="text-button" id="room-revise">Back to prepared copy</button><button class="button primary" id="room-submit">${rec.completed?'Update saved review':'Save review & complete room'}</button></div>${rec.completed?`<div class="room-completion" role="status"><div><strong>Room completed.</strong><p>Your reviewed file and explanation are saved in the notebook.</p></div><button class="button primary" id="room-next">${r.id===entryRoomId?'Choose a branch':r.id===expertRoomId?(allRoomsComplete()?'View completion badge':'Back to skill map'):nextRoom(r)?'Continue to next room':'View all branches'}</button></div>`:''}</section>`;}
 function getLab(r){if(!labs.has(r.id))labs.set(r.id,createSandbox({shell,e,icon,notify,goTo,training:{mission:r.mission,manualReview:manualReview(r),header:()=>taskHeader(r),editorActions:'<div class="room-check-actions"><button class="button secondary" id="room-hint">Request hint</button><button class="button primary" id="room-check">Check task</button></div>',footer:()=>taskFooter(r),onDraft:text=>{session.draft(r.id,text);const rec=session.record(r.id);if(rec.result&&rec.lastChecked!==text){const status=document.querySelector('#room-check-status');if(status)status.textContent='Draft changed · run task checks again.';}},bind:()=>bindTask(r)}}));return labs.get(r.id);}
 function bindRoomHeader(){document.querySelector('#room-back').addEventListener('click',()=>goTo(trackForRoom(selected)?'path-track':'roadmap'));document.querySelector('#room-lesson-tab').addEventListener('click',()=>{view='lesson';goTo('path-room');});document.querySelector('#room-lab-tab').addEventListener('click',()=>{session.read(selected);view='lab';goTo('path-room');});}
 function bindTask(r){bindRoomHeader();document.querySelector('#room-review-note').addEventListener('input',ev=>session.note(r.id,ev.target.value));document.querySelector('#room-check').addEventListener('click',()=>attempt(()=>{session.check(r.id);getLab(r).render();document.querySelector('#room-feedback-title').focus({preventScroll:true});document.querySelector('.room-task-review')?.scrollIntoView({block:'start'});}));document.querySelector('#room-revise').addEventListener('click',()=>{document.querySelector('#sandbox-prepared-tab').click();document.querySelector('#sandbox-output').focus();});document.querySelector('#room-hint').addEventListener('click',()=>attempt(()=>{hintText=session.hint(r.id);getLab(r).render();document.querySelector('.room-task-review')?.scrollIntoView({block:'nearest',behavior:'smooth'});}));document.querySelector('#room-submit').addEventListener('click',()=>attempt(()=>{session.submit(r.id);getLab(r).render();notify('Room completed. Your file and explanation are saved in the notebook.');}));document.querySelector('#room-next')?.addEventListener('click',()=>{const next=nextRoom(r);if(next)open(next);else goTo(r.id===expertRoomId&&allRoomsComplete()?'path-badge':'roadmap');});}
 function attempt(fn){try{fn();}catch(error){notify(error.message);}}
 function bindRooms(){document.querySelectorAll('[data-path-room]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.pathRoom)));}
 function room(){if(view==='lab'&&session.record(selected).lessonRead)getLab(current()).render();else lesson();}
 function downloadRecord(){const url=URL.createObjectURL(new Blob([JSON.stringify(session.export(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='privacy-learning-notebook.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function notebook(){const s=session.snapshot();
 if(!Object.values(s.records).some(record=>record.attempts.length||record.submission)){
  shell(`<div class="path-page-heading"><div><h1>Notebook</h1></div></div><section class="resource-panel notebook-empty"><h2>No reviews yet</h2><p>Check a draft in any room to start your notebook.</p><button class="button primary" id="notebook-start">Open learning path</button></section>`);
  document.querySelector('#notebook-start').addEventListener('click',()=>goTo('roadmap'));return;
 }
 shell(`<div class="path-page-heading"><div><h1>Notebook</h1><p>${s.completed} of ${s.total} rooms completed.</p></div><button class="button secondary" id="path-export">Export notebook</button>${s.completed===s.total?'<button class="button primary" id="notebook-badge">View completion badge</button>':''}</div><div class="path-notebook-list">${pathRooms.map(r=>{const rec=session.record(r.id);if(!rec.attempts.length&&!rec.submission)return '';return `<article><div class="path-notebook-head"><span>${e(trackForRoom(r.id)?.title??(r.id===entryRoomId?'Entry room':'Expert capstone'))} · ${rec.completed?'Completed':rec.attempts.length?'In progress':'Not started'}</span><button class="text-button" data-path-room="${r.id}">Open room</button></div><h2>${e(r.title)}</h2>${rec.submission?`<p class="saved-explanation">${e(rec.submission.note)}</p><details><summary>Saved reviewed file</summary><pre>${e(rec.submission.draft)}</pre></details>`:'<p>No saved review yet.</p>'}${rec.attempts.length?`<details><summary>${rec.attempts.length} checked attempt${rec.attempts.length===1?'':'s'} · ${rec.hintCount} hints requested</summary>${rec.attempts.map((a,j)=>`<section class="path-attempt"><h3>${j===0?'First checked copy':`Attempt ${j+1}`} · ${a.result.passed}/${a.result.total} checks</h3><pre>${e(a.draft)}</pre><p>${e(a.note||'No explanation at this check.')}</p><ul>${a.result.checks.filter(c=>!c.pass).map(c=>`<li>${e(c.detail)}</li>`).join('')||'<li>Authored requirements addressed.</li>'}</ul></section>`).join('')}</details>`:''}</article>`;}).join('')}</div><details class="path-human-rubric"><summary>How a person reviews your reasoning</summary>${rubricMarkup()}</details>`);bindRooms();document.querySelector('#path-export').addEventListener('click',downloadRecord);document.querySelector('#notebook-badge')?.addEventListener('click',()=>goTo('path-badge'));}
 function allRoomsComplete(){const {completed,total}=session.snapshot();return completed===total;}
 function badge(){
  const {completed,total}=session.snapshot();
  if(completed!==total){home();return;}
  shell(`<div class="badge-tools"><button class="text-button subpage-back" id="badge-back">All learning paths</button><button class="button primary" id="badge-print">Print or save as PDF</button></div>
   <article class="completion-badge" aria-labelledby="badge-title">
    <p class="completion-type">Course completion badge</p><span class="completion-symbol" aria-hidden="true">✓</span>
    <h1 id="badge-title">Developer Privacy</h1><p>Completed all ${total} room reviews</p>
    <ul>${learningTracks.map(track=>`<li>${e(track.title)}</li>`).join('')}</ul>
    <p class="completion-note">Issued by RedactMe</p>
   </article>`);
  document.querySelector('#badge-back').addEventListener('click',()=>goTo('roadmap'));
  document.querySelector('#badge-print').addEventListener('click',()=>window.print());
 }
 return {home,trackPage,room,notebook,badge,progress:()=>{const s=session.snapshot();return {completed:s.completed,total:s.total};},reset(){session.reset();labs.clear();selected=entryRoomId;selectedTrack='beginner';view='lesson';hintText='';}};
}
