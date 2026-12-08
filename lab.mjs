import { missions, checkMission } from './lab-engine.mjs';
import { modules } from './curriculum.mjs';

export function createLab({ shell, icon, e, notify, goTo, rubricMarkup, hasSeenOrientation }) {
  let selected = 0;
  let records = {};
  const record = m => records[m.id] ||= { draft:m.source, rationale:'', attempts:[], terminal:[], tab:'terminal', file:'draft', compare:true, hintCount:0, completed:false, lastCheckedText:null, result:null, firstAttempt:null };
  const current = () => missions[selected];
  const count = () => missions.filter(m => record(m).completed).length;
  const nextIndex = () => { const index=missions.findIndex(m=>!record(m).completed); return index < 0 ? 0 : index; };
  const go = (index) => { selected=index; goTo('lab'); };
  const labels = ['Notice the exposure','Keep the evidence useful','Read beyond the patterns','Put the process together'];
  const tag = m => `LAB ${String(missions.indexOf(m)+1).padStart(2,'0')}`;
  const fileName = m => m.filename || (m.format === 'json' ? 'incident.json' : 'incident.log');
  const draftName = m => `reviewed-${fileName(m)}`;
  const lineMarkup = text => text.split('\n').map((_,i)=>i+1).join('\n');
  function note(r, text, style='output') { r.terminal.push({text,style}); if(r.terminal.length>100)r.terminal.splice(0,r.terminal.length-100); }
  function warmup(m,r) {
    if(r.terminal.length)return;
    note(r,`privacy-lab / ${m.id}\nA browser learning environment. Commands operate on this case’s text files.`, 'muted');
    note(r,`Open ${draftName(m)}, edit the evidence, then run check. Type help for commands.`, 'output');
  }
  function home() {
    const completed=count(), next=missions[nextIndex()];
    shell(`<div class="lab-home-heading"><div><div class="eyebrow">EXERCISES</div><h1>Practice cases</h1><p>Review fictional logs and JSON for different recipients. Explain what you change and what you keep.</p></div><div class="session-chip">${icon('shield')} A private learning session</div></div>
    <section class="course-intro"><div><h2>Start with a worked review</h2><p>Follow one example, then prepare a different file yourself. Each case includes a recipient, purpose, feedback and a place to explain your edits.</p></div><button class="button primary" id="start-lab">${completed ? 'Continue exercises' : hasSeenOrientation() ? 'Open first exercise' : 'View worked example'} →</button></section>
    <div class="learning-entry"><div><strong>New to privacy review?</strong><p>See how one review is done before working on a different file.</p></div><button class="button secondary" id="open-orientation">Watch a worked example</button><button class="text-button" id="open-before-after">Trying this with a friend? Start the before tasks ↗</button></div><section class="path-heading"><div><div class="eyebrow">YOUR LEARNING PATH</div><h2>Four cases. Increasing independence.</h2></div><div class="course-progress"><span>${completed} of 4 labs completed</span><progress value="${completed}" max="4" aria-label="Completed incident labs"></progress></div></section>
    <div class="mission-map">${missions.map((m,i)=>{const r=record(m);return `<article class="mission-card ${r.completed?'finished':''}"><div class="mission-number">${r.completed?icon('check'):String(i+1).padStart(2,'0')}</div><div class="mission-card-body"><div class="mission-card-top"><span>${tag(m)} · ${e(m.level || labels[i])}</span><span>${e(m.minutes || '10–15')} min</span></div><h3>${e(m.title)}</h3><p>${e(m.description)}</p><div class="mission-skills">${(m.objectives||[]).slice(0,2).map(s=>`<span>${e(s)}</span>`).join('')}</div></div><button class="button ${i===nextIndex()?'primary':'secondary'}" data-open-lab="${i}" aria-label="${r.completed?'Revisit':'Open'} ${e(m.title)}">${r.completed?'Revisit lab':r.attempts.length?'Resume lab':'Start lab'} ${icon('arrow')}</button></article>`;}).join('')}</div>
    <section class="learn-loop"><div><span>01</span><h3>Investigate</h3><p>Read the incident, recipient, and evidence before editing.</p></div><div><span>02</span><h3>Make the fix</h3><p>Change the actual file. Keep the technical story intact.</p></div><div><span>03</span><h3>Run & revise</h3><p>Use specific feedback to understand what your edits missed.</p></div><div><span>04</span><h3>Explain the decision</h3><p>Save a reasoned review and carry the habit into the next case.</p></div></section>
    <div class="home-footnote">Progress and notes stay in this tab. Export your notebook before closing. Completing labs records activity, not a privacy certification.</div>`);
    document.querySelector('#start-lab').addEventListener('click',()=>{if(hasSeenOrientation() || completed)go(nextIndex());else goTo('lab-orientation');}); bindOpenButtons();
    document.querySelector('#open-orientation').addEventListener('click',()=>goTo('lab-orientation'));
    document.querySelector('#open-before-after').addEventListener('click',()=>goTo('lab-assessment'));
  }
  function bindOpenButtons(){ document.querySelectorAll('[data-open-lab]').forEach(b=>b.addEventListener('click',()=>go(Number(b.dataset.openLab)))); }
  function workspace() {
    const m=current(), r=record(m);warmup(m,r);
    const checked=r.lastCheckedText===r.draft;
    const status=r.completed?'Review submitted':r.result&&checked?`${r.result.passed}/${r.result.total} case checks passed`:r.result?'Edited · run checks again':'Ready for your first review';
    shell(`<div class="lab-workspace-header"><div><button class="back-to-path text-button" id="back-to-path">← Learning path</button><div class="eyebrow">${tag(m)} · ${e(m.level||'PRACTICE CASE')}</div><h1>${e(m.title)}</h1></div><div class="lab-header-actions"><button class="button secondary" id="lab-download">${icon('download')} Download draft</button><button class="button secondary" id="lab-run">${icon('review')} Run checks <kbd>Ctrl ↵</kbd></button><button class="button primary" id="lab-submit">${r.completed?'Update review':'Submit review'} ${icon('arrow')}</button></div></div>
    ${r.completed?`<section class="review-saved" role="status"><div><div class="eyebrow">REVIEW SAVED · ${r.attempts.length} CHECKED ATTEMPT${r.attempts.length===1?'':'S'}</div><h2>You kept the case useful and explained the edits.</h2><p>The first checked copy and later attempts are in your notebook. Passing authored checks is practice evidence; a person still reviews your reasoning.</p></div><div><button class="button secondary" id="review-notebook">View the attempts</button>${selected<missions.length-1?'<button class="button primary" id="review-next">Try the next case →</button>':'<button class="button primary" id="review-next">Return to learning path →</button>'}</div></section>`:''}
    <div class="lab-studio"><aside class="incident-brief"><div class="brief-top"><span>CASE BRIEF</span><span class="case-status ${r.completed?'done':''}">${r.completed?'Completed':'In progress'}</span></div><h2>Your assignment</h2><p>${e(m.description)}</p><dl class="brief-context"><dt>WHO WILL SEE IT</dt><dd>${e(m.recipient)}</dd><dt>WHAT THEY NEED</dt><dd>${e(m.purpose)}</dd></dl><h3>Review requirements</h3><ul class="brief-objectives">${(m.objectives||[]).map(s=>`<li>${icon('check')}<span>${e(s)}</span></li>`).join('')}</ul><div class="files-heading">CASE FILES</div><button class="file-button ${r.file==='draft'?'selected':''}" data-case-file="draft">${icon('file')}<span>${e(draftName(m))}<small>Your editable copy</small></span></button><button class="file-button ${r.file==='original'?'selected':''}" data-case-file="original">${icon('file')}<span>${e(fileName(m))}<small>Original · read only</small></span></button><div class="brief-mentor"><span class="mentor-avatar">${icon('book')}</span><div><strong>Need a starting point?</strong><p>Read the field notes or ask the terminal for a hint. Each hint gives a little more support.</p><button class="text-button" id="lab-field-notes">Open field notes ${icon('arrow')}</button></div></div><label class="review-rationale" for="lab-rationale">Your review note<textarea id="lab-rationale" rows="4" placeholder="Explain an edit you made, a detail you kept, and why they fit this recipient.">${e(r.rationale)}</textarea></label><p class="brief-small">Submit after the case checks pass and you’ve explained your decisions. Notes are reviewed for reasoning by a person.</p></aside>
    <section class="lab-environment" aria-label="Editable evidence and lab terminal"><div class="editor-window"><div class="lab-file-tabs"><button data-case-file="draft" class="${r.file==='draft'?'selected':''}">${icon('file')} ${e(draftName(m))}<span class="file-dot">●</span></button><button data-case-file="original" class="${r.file==='original'?'selected':''}">${e(fileName(m))}<span class="readonly-label">READ ONLY</span></button></div><div class="editor-info"><button class="text-button" id="lab-compare" aria-pressed="${r.compare}">${r.compare?'Hide original':'Compare original'}</button><span>${r.file==='original'?'Original evidence · inspect before editing':'Working copy · edit the file below'}</span><span id="lab-edit-status">${e(status)}</span></div><label for="lab-editor" class="sr-only">${r.file==='original'?'Original evidence':'Working copy'}</label><div class="lab-evidence-panes ${r.compare?'is-split':''}">${r.compare?`<section class="original-evidence" aria-label="Original evidence for comparison"><div>ORIGINAL · READ ONLY</div><pre>${e(m.source)}</pre></section>`:''}<div class="lab-code-area"><pre class="line-gutter" id="line-gutter" aria-hidden="true">${lineMarkup(r.file==='original'?m.source:r.draft)}</pre><textarea id="lab-editor" class="lab-code-editor" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="50000" ${r.file==='original'?'readonly':''}>${e(r.file==='original'?m.source:r.draft)}</textarea></div></div><div class="lab-editor-status"><span>${m.format==='json'?'JSON':'LOG'} · UTF-8 · <span id="lab-line-count">${(r.file==='original'?m.source:r.draft).split('\n').length}</span> lines</span><span>Edits stay in this browser tab</span></div></div>
    <div class="terminal-window"><div class="terminal-tabs"><div role="group" aria-label="Lab output"><button id="terminal-tab" aria-pressed="${r.tab==='terminal'}" data-output-tab="terminal">Terminal</button><button id="checks-tab" aria-pressed="${r.tab==='checks'}" data-output-tab="checks">Checks ${r.result?`<span>${checked?r.result.passed+'/'+r.result.total:'Edited'}</span>`:''}</button><button id="changes-tab" aria-pressed="${r.tab==='changes'}" data-output-tab="changes">Changes</button></div><button class="text-button terminal-hint" id="lab-hint">Request a hint</button><span class="terminal-runtime">BROWSER LAB</span></div>${terminalPanel(m,r)}<div class="lab-command-line"><label for="lab-command-input"><span>learner</span>@privacy-lab<span>:~$</span></label><form id="lab-command-form"><input id="lab-command-input" aria-label="Lab terminal command" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200" placeholder="Type help, check, diff, or hint…"><button type="submit" aria-label="Run terminal command">↵</button></form></div></div></section></div>
    <div id="field-notes-slot">${r.showNotes?fieldNotes(m):''}</div><div class="lab-bottom-note">${icon('info')} Checks cover this authored incident’s requirements. They support revision; they do not establish anonymity or automatically judge your explanation.</div>`);
    bindWorkspace(m,r);
  }
  function terminalPanel(m,r){
    if(r.tab==='checks')return `<div class="check-results output-panel" role="region" aria-labelledby="checks-tab">${!r.result?'<div class="terminal-empty">Run <code>check</code> after your first edit. Feedback will appear here.</div>':`<div class="checks-summary ${r.result.allPassed?'pass':'needs-work'}"><strong>${r.result.passed} of ${r.result.total} case checks passed</strong><span>${r.lastCheckedText!==r.draft?'These results describe an earlier draft. Run checks again.':r.result.allPassed?'Now explain the tradeoffs in your review note.':'Read the specific feedback, make a revision, and check again.'}</span></div>${r.result.checks.map(c=>`<article class="lab-check ${c.pass?'pass':'fail'}"><span>${c.pass?'✓':'↗'}</span><div><span class="check-group">${e(c.group==='utility'?'DIAGNOSTIC VALUE':c.id==='credential'?'ACCESS CREDENTIALS':'PERSONAL INFORMATION & CONTEXT')}</span><strong>${e(c.label)}</strong><p>${e(c.detail)}</p>${c.line?`<button class="text-button" data-focus-line="${Number(c.line)}">Inspect line ${Number(c.line)} ↗</button>`:''}</div></article>`).join('')}`}</div>`;
    if(r.tab==='changes')return `<div class="changes-panel output-panel" role="region" aria-labelledby="changes-tab"><div class="changes-key"><span>− Original lines</span><span>+ Your edits</span></div>${diffMarkup(m.source,r.draft)}</div>`;
    return `<div class="terminal-transcript output-panel" id="terminal-transcript" role="region" aria-labelledby="terminal-tab" aria-live="polite" aria-relevant="additions">${r.terminal.map(entry=>`<pre class="terminal-entry ${e(entry.style)}">${e(entry.text)}</pre>`).join('')}</div>`;
  }
  function diffMarkup(original,draft){
    const a=original.split('\n'),b=draft.split('\n');let html='';
    for(let i=0;i<Math.max(a.length,b.length);i++){if(a[i]===b[i])html+=`<div class="diff-line unchanged"><span>${i+1}</span> ${e(a[i]||'')}</div>`;else{if(i<a.length)html+=`<div class="diff-line removed"><span>− ${i+1}</span> ${e(a[i])}</div>`;if(i<b.length)html+=`<div class="diff-line added"><span>+ ${i+1}</span> ${e(b[i])}</div>`;}}
    return html||'<p>No lines to compare.</p>';
  }
  function fieldNotes(m){
    const lesson=modules[[0,2,1,3][selected]];
    return `<section class="lab-field-notes" aria-label="Field notes"><div class="field-notes-heading"><div><div class="eyebrow">SUPPORT FOR THIS CASE</div><h2>${e(lesson.title)}</h2></div><button class="text-button" id="close-field-notes">Close notes ×</button></div><div class="field-notes-grid">${lesson.lesson.map(p=>`<article><h3>${e(p.title)}</h3><p>${e(p.body)}</p></article>`).join('')}</div><details><summary>Follow a mentor’s review of another example</summary><p>${e(lesson.worked.context)}</p><pre class="mentor-code">${e(lesson.worked.before)}</pre>${lesson.worked.steps.map(s=>`<h3>${e(s.title)}</h3><p>${e(s.explanation)}</p><pre class="mentor-code">${e(s.after)}</pre>`).join('')}</details></section>`;
  }
  function bindWorkspace(m,r){
    document.querySelector('#review-notebook')?.addEventListener('click',()=>goTo('lab-notebook'));
    document.querySelector('#review-next')?.addEventListener('click',()=>{if(selected<missions.length-1)go(selected+1);else goTo('lab-home');});
    document.querySelector('#back-to-path').addEventListener('click',()=>goTo('lab-home'));
    document.querySelectorAll('[data-case-file]').forEach(button=>button.addEventListener('click',()=>{r.file=button.dataset.caseFile;workspace();document.querySelector('#lab-editor').focus();}));
    const editor=document.querySelector('#lab-editor');
    editor.addEventListener('input',()=>{if(r.file==='original')return;r.draft=editor.value;markDirty(r);document.querySelector('#line-gutter').textContent=lineMarkup(r.draft);document.querySelector('#lab-line-count').textContent=r.draft.split('\n').length;document.querySelector('#lab-edit-status').textContent='Edited · run checks again';});
    editor.addEventListener('scroll',()=>{document.querySelector('#line-gutter').scrollTop=editor.scrollTop;});
    editor.addEventListener('keydown',event=>{
      if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();runChecks(m,r);return;}

    });
    document.querySelector('#lab-rationale').addEventListener('input',ev=>{r.rationale=ev.target.value;markDirty(r);});
    document.querySelector('#lab-compare').addEventListener('click',()=>{r.compare=!r.compare;r.file='draft';workspace();document.querySelector('#lab-compare').focus();});
    document.querySelector('#lab-download').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([r.draft],{type:m.format==='json'?'application/json':'text/plain'}));const a=document.createElement('a');a.href=url;a.download=draftName(m);a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Draft downloaded. Check the recipient, evidence, and remaining disclosures before sharing.');});
    document.querySelector('#lab-hint').addEventListener('click',()=>command(m,r,'hint'));
    document.querySelector('#lab-run').addEventListener('click',()=>runChecks(m,r));
    document.querySelector('#lab-submit').addEventListener('click',()=>submit(m,r));
    document.querySelectorAll('[data-output-tab]').forEach(button=>button.addEventListener('click',()=>{r.tab=button.dataset.outputTab;workspace();document.querySelector(`[data-output-tab="${r.tab}"]`).focus();}));
    document.querySelector('#lab-command-form').addEventListener('submit',ev=>{ev.preventDefault();command(m,r,document.querySelector('#lab-command-input').value);});
    document.querySelector('#lab-field-notes').addEventListener('click',()=>{r.showNotes=!r.showNotes;workspace();if(r.showNotes)document.querySelector('.lab-field-notes').scrollIntoView({behavior:'smooth',block:'start'});});
    document.querySelector('#close-field-notes')?.addEventListener('click',()=>{r.showNotes=false;workspace();document.querySelector('#lab-field-notes').focus();});
    document.querySelectorAll('[data-focus-line]').forEach(button=>button.addEventListener('click',()=>focusLine(r,Number(button.dataset.focusLine))));
    document.querySelector('#terminal-transcript')?.scrollTo({top:100000});
  }
  function markDirty(r) { r.completed=false; const editStatus=document.querySelector('#lab-edit-status');if(editStatus)editStatus.textContent=r.lastCheckedText===r.draft?'Review note changed · resubmit':'Edited · run checks again'; const badge=document.querySelector('.case-status'); if(badge){badge.textContent='In progress';badge.classList.remove('done');}const submitButton=document.querySelector('#lab-submit');if(submitButton)submitButton.innerHTML='Submit review '+icon('arrow'); }
  function focusLine(r,line){r.file='draft';workspace();const editor=document.querySelector('#lab-editor');const lines=r.draft.split('\n');const start=lines.slice(0,line-1).reduce((n,s)=>n+s.length+1,0);editor.focus();editor.setSelectionRange(start,start+(lines[line-1]?.length||0));editor.scrollTop=Math.max(0,(line-3)*24);}
  function runChecks(m,r){
    const result=checkMission(m.id,r.draft);
    r.result=result;r.lastCheckedText=r.draft;
    const attempt={draft:r.draft,rationale:r.rationale,checks:result.checks,passed:result.passed,total:result.total,hintsRequested:r.hintCount};
    if(!r.firstAttempt)r.firstAttempt=structuredClone(attempt);
    r.attempts.push(attempt);
    note(r,'learner@privacy-lab:~$ check','command');
    note(r,`${result.passed}/${result.total} case checks passed`,result.allPassed?'success':'warning');
    for(const c of result.checks)note(r,`${c.pass?'PASS':'REVISE'}  ${c.label}\n        ${c.detail}`,c.pass?'success':'warning');
    note(r,result.allPassed?'Next: explain your choices in the review note, then submit.':'Next: revise your working copy. Use diff to inspect your changes or hint for support.','muted');
    r.tab='terminal';workspace();document.querySelector('#lab-command-input').focus({preventScroll:true});document.querySelector('.terminal-window').scrollIntoView({block:'nearest'});
    notify(`${result.passed} of ${result.total} checks passed. Feedback is in the terminal and Checks tab.`);
  }
  function submit(m,r){
    if(r.lastCheckedText!==r.draft){note(r,'Run check on this draft before submitting. The file changed since the last results.','warning');r.tab='terminal';workspace();notify('Run checks on your current draft first.');return;}
    if(!r.result?.allPassed){note(r,'Some case requirements still need attention. Review the failed checks and revise the artifact.','warning');r.tab='checks';workspace();notify('Address the failed case checks before submitting.');return;}
    if(!r.rationale.trim()){notify('Add a review note explaining your decisions.');document.querySelector('#lab-rationale').focus();return;}
    r.completed=true;r.submission={draft:r.draft,rationale:r.rationale,attempts:r.attempts.length,hintsRequested:r.hintCount};
    note(r,'REVIEW SUBMITTED\nThe authored case checks pass and your explanation is saved in this tab. A human reviewer can assess the reasoning in your notebook.','success');
    if(selected<missions.length-1)note(r,`Next case: ${missions[selected+1].title}. Return to Learning path when ready.`,'muted');
    else note(r,'You have reached the final case. Export your notebook to keep your first drafts, revisions, feedback, and explanations.','muted');
    r.tab='terminal';workspace();notify('Review saved. Export your notebook before leaving.');
  }
  function command(m,r,raw){
    const input=String(raw||'').trim();if(!input)return;
    const [cmd,...args]=input.split(/\s+/);
    if(cmd==='check'){runChecks(m,r);return;}
    if(cmd==='submit'){submit(m,r);return;}
    if(cmd==='clear'){r.terminal=[];r.tab='terminal';workspace();document.querySelector('#lab-command-input').focus();return;}
    note(r,`learner@privacy-lab:~$ ${input}`,'command');
    if(cmd==='help')note(r,`help               Show available lab commands\nls                 List case files\ncat <filename>     Read an original or edited file\ncheck              Test the current draft against case requirements\ndiff               Compare original and working copy\nhint               Request the next learning hint\nsubmit             Save a passing draft and your review note\nreset              Restore this case’s original working copy\nclear              Clear the terminal transcript\n\nThis terminal supports the lab commands above; it does not run operating-system commands.`);
    else if(cmd==='ls')note(r,`${fileName(m)}    [original]\n${draftName(m)}    [editable]\nREADME.md    [case briefing]`);
    else if(cmd==='cat'){
      const name=args.join(' ');
      if(name===fileName(m)||name===`./${fileName(m)}`)note(r,m.source);
      else if(name===draftName(m)||name===`./${draftName(m)}`)note(r,r.draft);
      else if(name==='README.md')note(r,`${m.title}\n\n${m.description}\nRecipient: ${m.recipient}\nPurpose: ${m.purpose}\n\n${(m.objectives||[]).map(s=>'• '+s).join('\n')}`);
      else note(r,`File not found: ${name||'(no filename)'}\nRun ls to see this case’s files.`,'warning');
    }else if(cmd==='hint'){
      if(selected===missions.length-1&&!r.firstAttempt)note(r,'Make your first review and run check before requesting a hint. Your first checked draft is saved separately for reflection.','warning');
      else{const hints=m.hints||['Read the recipient and purpose. Inspect identifiers, credentials, and free-text context. Preserve useful technical facts.'];note(r,`HINT ${Math.min(r.hintCount+1,hints.length)}\n${hints[Math.min(r.hintCount,hints.length-1)]}`,'hint');r.hintCount++;}
    }else if(cmd==='diff'){r.tab='changes';workspace();document.querySelector('[data-output-tab="changes"]').focus();return;}
    else if(cmd==='reset'){r.draft=m.source;r.rationale='';r.completed=false;r.result=null;r.lastCheckedText=null;r.file='draft';note(r,'Working copy restored. Previous attempts stay in your notebook.','muted');}
    else note(r,`Unknown command: ${cmd}\nType help for the commands available in this case.`,'warning');
    r.tab='terminal';workspace();document.querySelector('#lab-command-input').focus({preventScroll:true});document.querySelector('.terminal-window').scrollIntoView({block:'nearest'});
  }
  function notebook(){
    const completed=count(), attempts=Object.values(records).reduce((n,r)=>n+r.attempts.length,0);
    shell(`<div class="lab-home-heading"><div><div class="eyebrow">YOUR EVIDENCE OF LEARNING</div><h1>The work behind the progress.</h1><p>Your drafts, feedback, and explanations. Saved in this tab until you clear or close it.</p></div><button class="button primary" id="export-lab-notebook">${icon('download')} Export notebook</button></div><div class="notebook-stats"><div><strong>${completed}/4</strong><span>labs completed</span></div><div><strong>${attempts}</strong><span>checks run</span></div><div><strong>${Object.values(records).filter(r=>r.rationale.trim()).length}</strong><span>review notes written</span></div></div><div class="notebook-cases">${missions.map((m,i)=>{const r=record(m);return `<article class="notebook-case"><div class="notebook-case-header"><span class="eyebrow">${tag(m)} · ${r.completed?'COMPLETED':r.attempts.length?'IN PROGRESS':'NOT STARTED'}</span><button class="text-button" data-open-lab="${i}">${r.completed?'Revisit':'Open'} lab ↗</button></div><h2>${e(m.title)}</h2>${r.attempts.length?`<p>${r.attempts.length} check run${r.attempts.length===1?'':'s'} · latest: ${r.result?r.result.passed+'/'+r.result.total:'not checked'} · ${r.hintCount} hint request${r.hintCount===1?'':'s'}</p><details><summary>First checked draft and subsequent feedback</summary><pre class="notebook-code">${e(r.firstAttempt?.draft)}</pre>${r.attempts.map((a,index)=>`<div class="attempt-summary"><strong>Attempt ${index+1} · ${a.passed}/${a.total} case checks</strong><details><summary>View this attempt and explanation</summary><pre class="notebook-code">${e(a.draft)}</pre><p>${e(a.rationale||'No explanation at the time of this check.')}</p><p>${a.hintsRequested} hints requested before this check</p></details><ul>${a.checks.filter(c=>!c.pass).map(c=>`<li>${e(c.label)}: ${e(c.detail)}</li>`).join('')||'<li>All authored case checks addressed.</li>'}</ul></div>`).join('')}</details>`:'<p>Your first checked draft and revisions will appear here when you work on this case.</p>'}<div class="saved-review-note"><strong>Your review note</strong><p>${r.rationale?e(r.rationale):'No note yet. Explain one privacy decision and one diagnostic detail you preserved.'}</p></div></article>`;}).join('')}</div><details class="notebook-rubric"><summary>How a reviewer evaluates the reasoning</summary>${rubricMarkup()}</details><p class="home-footnote">Check counts describe authored software requirements, not a validated measure of privacy expertise. First attempts and later revisions are recorded separately.</p>`);
    document.querySelector('#export-lab-notebook').addEventListener('click',exportNotebook);bindOpenButtons();
  }
  function exportNotebook(){
    const payload={title:'Privacy Lab learning notebook',version:3,notice:'Authored case checks support revision. Explanations require human review. No learning gains are claimed.',cases:missions.map(m=>({id:m.id,title:m.title,recipient:m.recipient,purpose:m.purpose,original:m.source})),records};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='privacy-lab-notebook.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Notebook exported. Keep it before closing this tab.');
  }
  function guide(){
    shell(`<div class="lab-home-heading"><div><div class="eyebrow">LEARNING SUPPORT, WHEN YOU NEED IT</div><h1>Your field guide.</h1><p>Use these ideas while investigating a case. Then return to the evidence and try them.</p></div></div><div class="field-guide-list">${modules.map((unit,i)=>`<article class="guide-unit"><div class="guide-unit-heading"><span>${String(i+1).padStart(2,'0')}</span><div><h2>${e(unit.title)}</h2><p>${e(unit.description)}</p></div><button class="button secondary" data-open-lab="${[0,2,1,3][i]}">Open related lab ↗</button></div>${unit.lesson.map(p=>`<details><summary>${e(p.title)}</summary><p>${e(p.body)}</p></details>`).join('')}<details class="mentor-walkthrough"><summary>Worked example: ${e(unit.worked.title)}</summary><p>${e(unit.worked.context)}</p><pre class="mentor-code">${e(unit.worked.before)}</pre>${unit.worked.steps.map(s=>`<h3>${e(s.title)}</h3><p>${e(s.explanation)}</p><pre class="mentor-code">${e(s.after)}</pre>`).join('')}</details></article>`).join('')}</div>`);bindOpenButtons();
  }
  return {home,workspace,notebook,guide,progress:()=>({completed:count(),total:missions.length}),reset(){selected=0;records={};}};
}



