import { createPrivacyPath } from './path.mjs';
import { createSandbox } from './sandbox.mjs';
import { createCourseSupport } from './course-support.mjs';
import { rubric } from './learning.mjs';

const root = document.querySelector('#app');
const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const icons = {
 shield: '<path d="M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/><path d="M8 12l3 3 5-6"/>',
 review: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h5M8 16h3"/>',
 book: '<path d="M12 5v15M12 5C8 2 3 4 3 4v15s5-2 9 1c4-3 9-1 9-1V4s-5-2-9 1z"/>',
 check: '<path d="M5 12l4 4L19 6"/>',
 arrow: '<path d="M4 12h16m-6-6l6 6-6 6"/>',
 copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
 download: '<path d="M12 3v12m-5-5l5 5 5-5M4 16v5h16v-5"/>',
 info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
 reset: '<path d="M4 10a8 8 0 1 1 1 8M4 3v7h7"/>',
 file: '<path d="M14 3H5v18h14V8zM14 3v5h5M8 12h8M8 16h6"/>',
 spark: '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>'
};
const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.file}</svg>`;
const state = { mode: 'landing' };
let toastTimer;
let navigated = false;
function notify(message) {
 const toast = document.querySelector('#toast'); toast.textContent = message; toast.classList.add('show');
 clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 4500);
}
function nav(mode, label) {
 const active = state.mode === mode ||
   (mode === 'roadmap' && ['path-room','path-track','path-badge'].includes(state.mode)) ||
   (mode === 'resources' && ['lab-orientation','lab-assessment'].includes(state.mode));
 return `<button ${support?.isAssessmentActive() && mode !== 'lab-assessment' ? 'disabled' : ''} class="nav-button ${active ? 'active' : ''}" data-mode="${mode}" ${active ? 'aria-current="page"' : ''}>${label}</button>`;
}
function shell(content) {
 const hadContent = root.childElementCount > 0;
 root.innerHTML = `<header class="app-header">
  <a class="brand" href="#home" data-mode="landing"><img class="redact-mark" src="./favicon.svg?v=redactme-2" alt="" width="30" height="30"><span>RedactMe</span></a>
  <nav aria-label="Main navigation">${nav('roadmap','Learning path')}${nav('workspace','Sandbox')}${nav('path-notebook','Notebook')}${nav('resources','Resources')}</nav>
 </header><div class="main-shell"><main id="main" class="view-${state.mode}" tabindex="-1">${content}</main></div>`;
 root.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', ev => { ev.preventDefault(); if(support?.isAssessmentActive() && button.dataset.mode !== 'lab-assessment'){notify('Leave or save the current tasks before opening learning support.');return;} navigate(button.dataset.mode,button.dataset.workflow); }));
 if (hadContent && navigated) { document.querySelector('#main').focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'auto' }); }
}
function navigate(mode, workflow) {
 if (mode==='workspace' && workflow) sandbox.setWorkflow(workflow);
 state.mode = mode;
 navigated = true;
 try { render(); } finally { navigated = false; }
}
function rubricMarkup() {
 return `<div class="rubric-grid">${rubric.map(d => `<article class="rubric-card"><h3>${e(d.title)}</h3><ol start="0">${d.levels.map((level, index) => `<li><span>${index}</span>${e((typeof level === 'string' ? level : level.description).replace(/^\d+\s*[—-]\s*/, ''))}</li>`).join('')}</ol></article>`).join('')}</div><p class="fineprint">Four dimensions × 0–3 points = 12 possible points per artifact. The current final lab contains one artifact. Interpretation is limited to these kinds of review tasks. A person applies the full rubric; the app does not invent a reasoning score.</p>`;
}
let support;
const sandbox = createSandbox({shell,e,icon,notify,goTo: navigate});
const path = createPrivacyPath({shell,e,icon,notify,rubricMarkup,goTo: navigate});
support = createCourseSupport({ shell, e, icon, notify, rubricMarkup, goTo: navigate });
function landing() {
 shell(`<div class="release-landing">
  <section class="landing-hero" aria-labelledby="landing-title">
   <div class="landing-copy">
    <h1 id="landing-title">Review data<br class="hero-break"> before sharing.</h1>
    <p>Practice removing sensitive details from logs and JSON while keeping what someone needs to fix the bug.</p>
    <div class="landing-actions"><button class="button primary" data-mode="roadmap">${path.progress().completed ? 'Continue learning' : 'Start learning'}</button><button class="button secondary" data-mode="workspace" data-workflow="auto">Auto-fix JSON</button></div>
   </div>
   <figure class="landing-example" aria-label="Example showing an email removed while an error code is preserved">
    <figcaption>Example review <span>Fictional log</span></figcaption>
    <div class="example-pane"><span>Original</span><pre><code>service=export-worker
error=EXPORT-504
<mark>email=avery@example.com</mark></code></pre></div>
    <div class="example-pane example-reviewed"><span>Prepared copy</span><pre><code>service=export-worker
error=EXPORT-504
<mark>email=[REMOVED]</mark></code></pre></div>
    <p>The error stays so a maintainer can investigate the failure.</p>
   </figure>
  </section>
  <section class="landing-options" aria-label="Course pages">
   <div class="landing-option-grid">
    <article><h3>Learning path</h3><p>Practice data handling, de-identification, and tokenization.</p><button class="text-button" data-mode="roadmap">View the roadmap</button></article>
    <article><h3>Sandbox</h3><p>Clean JSON with regulation presets or review findings by hand.</p><button class="text-button" data-mode="workspace">Open the sandbox</button></article>
    <article><h3>Notebook</h3><p>Revisit your saved explanations and compare your first attempt with later revisions.</p><button class="text-button" data-mode="path-notebook">Open the notebook</button></article>
   </div>
  </section>
 </div>`);
}
function resources() {
 shell(`<div class="path-page-heading"><div><h1>Resources</h1></div></div>
 <div class="resource-grid">
  <article class="resource-panel">
   <h2>Worked example</h2>
   <button class="button secondary" data-mode="lab-orientation">Open worked example</button>
  </article>
  <article class="resource-panel">
   <h2>Before and after assessment</h2>
   <p>Optional. Review one set of files before the course and another afterward.</p>
   <button class="button secondary" data-mode="lab-assessment">Open assessment</button>
  </article>
 </div>
 <section class="resource-panel privacy-guide" aria-labelledby="privacy-basics-title">
  <h2 id="privacy-basics-title">Privacy basics</h2>
  <dl class="privacy-terms">
   <div>
    <dt><a href="https://www.nist.gov/privacy-framework/getting-started-0" target="_blank" rel="noopener noreferrer">Data privacy</a></dt>
    <dd class="privacy-term-art"><div class="privacy-visual privacy-flow" role="img" aria-label="Collect, use, share, and decide how long to keep the data."><span>Collect</span><span>Use</span><span>Share</span><span>Keep</span></div></dd>
    <dd>How information about people is collected, used, shared, and kept. A privacy review asks who needs the data, why they need it, and what it could reveal about someone.</dd>
   </div>
   <div>
    <dt><a href="https://csrc.nist.gov/glossary/term/personally_identifiable_information" target="_blank" rel="noopener noreferrer">PII</a> <span>Personally identifiable information</span></dt>
    <dd class="privacy-term-art"><div class="privacy-visual privacy-match" role="img" aria-label="A personal email can identify someone directly. An account ID can identify someone when combined with a lookup table."><span><small>Direct</small><code>email</code></span><span><small>By linking</small><code>account ID + lookup</code></span></div></dd>
    <dd>Information that can identify a person by itself or when linked with other data. A personal email can identify someone directly. An account ID can do so when the recipient has the lookup table.</dd>
   </div>
   <div>
    <dt><a href="https://cppa.ca.gov/pdf/20260101_ccpa_statute.pdf#page=29" target="_blank" rel="noopener noreferrer">SPI</a> <span>Sensitive personal information</span></dt>
    <dd class="privacy-term-art"><div class="privacy-visual privacy-fields" role="img" aria-label="California examples include Social Security numbers, precise location, and account access credentials."><span><code>ssn</code><i></i></span><span><code>precise_gps</code><i></i></span><span><code>account_access</code><i></i></span></div></dd>
    <dd>A category whose definition depends on the law. California’s CCPA includes examples like Social Security numbers, precise GPS location, and account login details combined with credentials that allow access.</dd>
   </div>
   <div>
    <dt><a href="https://www.hhs.gov/hipaa/for-professionals/privacy/laws-regulations/index.html" target="_blank" rel="noopener noreferrer">PHI</a> <span>Protected health information</span></dt>
    <dd class="privacy-term-art"><div class="privacy-visual privacy-record" role="img" aria-label="An example from a covered clinic: a patient ID linked to a diagnosis."><span class="privacy-record-title">Clinic record</span><span><code>patient_id</code><b>+</b><code>diagnosis</code></span></div></dd>
    <dd>Under HIPAA, this generally means identifiable health, care, or payment information held or transmitted by a covered entity or its business associate. A clinic log linking a patient ID to a diagnosis is one example.</dd>
   </div>
  </dl>
 </section>
 <section class="resource-panel privacy-guide" aria-labelledby="privacy-laws-title">
  <h2 id="privacy-laws-title">How the rules differ</h2>
  <div class="privacy-law-grid">
   <article>
    <h3><a href="https://www.hhs.gov/hipaa/for-professionals/privacy/laws-regulations/index.html" target="_blank" rel="noopener noreferrer">HIPAA</a> <span>U.S. health care</span></h3>
    <div class="privacy-visual privacy-rule hipaa" role="img" aria-label="HIPAA regulates protected health information held by covered entities and their business associates."><span>Covered organization</span><b>→</b><span>PHI</span></div>
    <p>The Health Insurance Portability and Accountability Act covers health plans, clearinghouses, certain providers, and their business associates. Its Privacy Rule limits uses and disclosures of PHI and generally requires using the minimum necessary, with exceptions such as provider disclosures for treatment.</p>
   </article>
   <article>
    <h3><a href="https://cppa.ca.gov/faq.html" target="_blank" rel="noopener noreferrer">CCPA</a> <span>California</span></h3>
    <div class="privacy-visual privacy-rule ccpa" role="img" aria-label="A California resident can ask a covered business to limit certain uses of sensitive personal information."><span>California resident</span><b>→</b><span>Limit certain SPI uses</span></div>
    <p>The California Consumer Privacy Act gives California residents rights over data handled by covered businesses, including rights to delete certain data and limit certain uses or disclosures of sensitive personal information.</p>
   </article>
   <article>
    <h3><a href="https://eur-lex.europa.eu/eli/reg/2016/679/eng" target="_blank" rel="noopener noreferrer">GDPR</a> <span>European Union</span></h3>
    <div class="privacy-visual privacy-rule gdpr" role="img" aria-label="In-scope processing needs a lawful basis. Special categories also need an applicable Article 9 condition."><span>Lawful basis</span><b>+</b><span>Article 9 condition for special categories</span></div>
    <p>The General Data Protection Regulation covers personal data in scope, including some processing by organizations outside the EU. It requires a lawful basis and adds conditions for special categories such as health data or biometrics used to uniquely identify someone.</p>
   </article>
  </div>
  <p class="privacy-in-practice"><strong>In a lab:</strong> Precise GPS coordinates can be sensitive under the CCPA and personal data under the GDPR when linked to a person. Before sharing a log, check who holds it, what each field reveals, and what the recipient actually needs.</p>
 </section>
 <section class="resource-panel reference-panel" aria-labelledby="reference-title">
  <h2 id="reference-title">Quick reference</h2>
  <dl>
   <dt>Recipient and purpose</dt><dd>Start with who will see the file and what they need to do. Keep the facts that help them do it.</dd>
   <dt>Direct and indirect identifiers</dt><dd>An email can point to someone directly. A role, place, and personal detail can identify them together.</dd>
   <dt>Credentials</dt><dd>Remove the full secret value. Changing the shared copy does not revoke an exposed credential.</dd>
   <dt>Consistent replacements</dt><dd>Use the same alias for linked records and different aliases for distinct records.</dd>
   <dt>Debugging evidence</dt><dd>Keep the error, inputs, event order, and JSON types the recipient needs.</dd>
  </dl>
 </section>`);
}
function render() {
 switch (state.mode) {
  case 'landing': return landing();
  case 'roadmap': return path.home();
  case 'path-badge': return path.badge();
  case 'path-track': return path.trackPage();
  case 'path-room': return path.room();
  case 'path-notebook': return path.notebook();
  case 'resources': return resources();
  case 'lab-orientation': return support.orientation();
  case 'lab-assessment': return support.assessment();
  case 'workspace': return sandbox.render();
 }
}
render();
