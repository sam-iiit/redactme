import { modules } from './curriculum.mjs';
import { createEvaluationSession } from './evaluation-session.mjs';

export function createCourseSupport({ shell, e, icon, notify, goTo, rubricMarkup }) {
  const evaluation = createEvaluationSession();
  let step = 0;
  let orientationSeen = false;
  function orientation() {
    const example = modules[0].worked;
    const stages = [{ title: 'Start with the recipient', explanation: example.context, after: example.before }, ...example.steps];
    const current = stages[step];
    shell(`<div class="lab-home-heading"><div><button class="text-button subpage-back" id="orientation-return">Resources</button><h1>Worked example</h1></div></div>
    <section class="mentor-studio"><nav class="mentor-steps" aria-label="Worked example steps">${stages.map((s,i)=>`<button data-mentor-step="${i}" class="${step===i?'selected':''}" ${step===i?'aria-current="step"':''}><span>${i+1}</span>${e(s.title)}</button>`).join('')}</nav><div class="mentor-decision" aria-live="polite"><div class="eyebrow">DECISION ${step+1} OF ${stages.length}</div><h2>${e(current.title)}</h2><p>${e(current.explanation)}</p></div><div class="mentor-panes"><div><h3>Original evidence</h3><pre>${e(example.before)}</pre></div><div><h3>${step?'After this decision':'Before making any edits'}</h3><pre>${e(current.after)}</pre></div></div><div class="mentor-controls"><button class="button secondary" id="mentor-back" ${step===0?'disabled':''}>← Previous decision</button><span>${step+1} / ${stages.length}</span><button class="button primary" id="mentor-next">${step===stages.length-1?'Open learning path':'Next decision'}</button></div></section>`);
    document.querySelectorAll('[data-mentor-step]').forEach(b=>b.addEventListener('click',()=>{step=Number(b.dataset.mentorStep);orientation();}));
    document.querySelector('#mentor-back').addEventListener('click',()=>{step--;orientation();});
    document.querySelector('#mentor-next').addEventListener('click',()=>{if(step===stages.length-1){orientationSeen=true;goTo('roadmap');}else{step++;orientation();}});
    document.querySelector('#orientation-return').addEventListener('click',()=>goTo('resources'));
  }
  function download() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(evaluation.export(),null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='privacy-lab-before-after.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    notify('Responses exported. Share them only if you choose to.');
  }
  function assessment() {
    const s=evaluation.snapshot();
    const started=!!Object.keys(s.drafts).length;
    if(s.active) return attempt(s);
    shell(`<div class="lab-home-heading"><div><button class="text-button subpage-back" id="assessment-back">Resources</button><h1>Before and after assessment</h1></div><button class="button secondary" id="export-assessment" ${!Object.keys(s.submissions).length?'disabled':''}>${icon('download')} Export responses</button></div>
    <section class="orientation-intro"><h2>Set up the assessment</h2><p>Work without hints or outside help.</p>
    <label class="assessment-order">Task order<select id="assessment-order" ${started?'disabled':''}><option value="AB" ${s.order==='AB'?'selected':''}>Form A before → Form B after</option><option value="BA" ${s.order==='BA'?'selected':''}>Form B before → Form A after</option></select></label><label class="consent-choice"><input id="assessment-consent" type="checkbox" ${s.consent?'checked':''} ${started?'disabled':''}><span>I am okay keeping my fictional-task answers in this tab. Exporting or sharing them is my choice. I will keep names and real work information out of my explanation.</span></label></section>
    <div class="assessment-stage-grid">${['before','after'].map((stage,i)=>`<section class="assessment-stage"><h2>${stage==='before'?'Before the course':'After the course'}</h2><p>One log and one JSON artifact. Edit each for the stated recipient and explain your choices.</p><p>${s.submissions[stage]?'Responses saved. This submitted attempt cannot be edited.':stage==='after'?(s.submissions.before?'Start this after working through the rooms.':'Save the before tasks to unlock this set.'):'Start this before viewing examples or practicing.'}</p><button class="button ${i?'secondary':'primary'}" data-start-assessment="${stage}" ${s.submissions[stage] || (stage==='after'&&!s.submissions.before)?'disabled':''}>${s.submissions[stage]?'Saved':s.drafts[stage]?'Resume attempt':`Start ${stage} tasks`} ${icon('arrow')}</button></section>`).join('')}</div>
    <details class="notebook-rubric"><summary>What a person will review</summary>${rubricMarkup()}<p>Two artifacts make each before/after set out of 24. These scores are assigned by a person, not the lab checks.</p></details>`);
    document.querySelector('#assessment-back').addEventListener('click',()=>goTo('resources'));
    document.querySelector('#export-assessment').addEventListener('click',download);
    document.querySelectorAll('[data-start-assessment]').forEach(b=>b.addEventListener('click',()=>{
      try {if(!started)evaluation.configure(document.querySelector('#assessment-order').value,document.querySelector('#assessment-consent').checked);evaluation.start(b.dataset.startAssessment);assessment();}
      catch(error){notify(error.message);}
    }));
  }
  function attempt(s) {
    const tasks=evaluation.tasks(s.active), responses=s.drafts[s.active];
    shell(`<div class="lab-home-heading"><div><div class="eyebrow">${s.active==='before'?'BEFORE':'AFTER'} · FORM ${s.active==='before'?s.order[0]:s.order[1]}</div><h1>Review these two files.</h1><p>Work without hints or outside help. Explain your edits and what you kept.</p></div></div><p class="assessment-notice" role="status">Pause to come back to this draft. Saving submits both responses and locks them for review.</p>
    ${tasks.map((task,i)=>`<section class="assessment-task"><div class="eyebrow">TASK ${i+1} OF 2</div><h2>${e(task.title)}</h2><dl class="assessment-context"><dt>Recipient</dt><dd>${e(task.recipient)}</dd><dt>Purpose</dt><dd>${e(task.purpose)}</dd></dl><div class="assessment-editors"><div><h3>Original · read only</h3><pre>${e(task.text)}</pre></div><label>Working copy<textarea data-assessment-index="${i}" data-assessment-field="draft" spellcheck="false" autocomplete="off" maxlength="50000">${e(responses[i].draft)}</textarea></label></div><label class="assessment-explanation">Your explanation<textarea data-assessment-index="${i}" data-assessment-field="explanation" rows="4" placeholder="What did you notice, change, and keep? Why do those choices fit this recipient?">${e(responses[i].explanation)}</textarea></label></section>`).join('')}
    <div class="mentor-controls"><button class="button secondary" id="pause-assessment">Pause assessment</button><button class="button primary" id="save-assessment">Save both responses ${icon('check')}</button></div>`);
    document.querySelectorAll('[data-assessment-field]').forEach(input=>input.addEventListener('input',()=>evaluation.update(Number(input.dataset.assessmentIndex),input.dataset.assessmentField,input.value)));
    document.querySelector('#pause-assessment').addEventListener('click',()=>{evaluation.pause();assessment();});
    document.querySelector('#save-assessment').addEventListener('click',()=>{try{evaluation.submit();assessment();notify('Attempt saved. A person can review these responses using the rubric.');}catch(error){notify(error.message);}});
  }
  return { orientation, assessment, hasSeenOrientation:()=>orientationSeen, isAssessmentActive:()=>!!evaluation.snapshot().active, reset(){step=0;orientationSeen=false;evaluation.reset();} };
}
