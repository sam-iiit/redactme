import { assessmentForms } from './learning.mjs';

// The two forms are intentionally separate from the practice checker.
// A human scores the saved artifact and explanation, never a detector count.
export function createEvaluationSession() {
  let order = 'AB';
  let active = null;
  let consent = false;
  let drafts = {};
  let submissions = {};
  const formFor = stage => stage === 'before' ? order[0] : order[1];
  const tasks = stage => assessmentForms[formFor(stage)];
  const copy = value => structuredClone(value);
  return {
    configure(nextOrder, allowed) {
      if (active || Object.keys(drafts).length || Object.keys(submissions).length) throw new Error('Form order is fixed once an attempt begins.');
      if (!['AB', 'BA'].includes(nextOrder)) throw new Error('Choose A then B, or B then A.');
      order = nextOrder; consent = allowed === true;
    },
    start(stage) {
      if (!['before', 'after'].includes(stage)) throw new Error('Unknown assessment stage.');
      if (!consent) throw new Error('Agree to keep these fictional-task answers for this session first.');
      if (active && active !== stage) throw new Error('Finish or leave the current attempt first.');
      if (submissions[stage]) throw new Error('This submitted attempt is already saved.');
      if (stage === 'after' && !submissions.before) throw new Error('Save the before attempt first.');
      active = stage;
      drafts[stage] ||= tasks(stage).map(t => ({ id: t.id, draft: t.text, explanation: '' }));
    },
    update(index, field, value) {
      if (!active || !drafts[active][index] || !['draft', 'explanation'].includes(field)) throw new Error('No editable task at this position.');
      if (typeof value !== 'string') throw new TypeError('Enter your response as text.');
      if (field === 'draft' && value.length > 50000) throw new Error('Response is too long.');
      drafts[active][index][field] = value;
    },
    submit() {
      if (!active) throw new Error('Start an attempt first.');
      if (drafts[active].some(t => !t.draft.trim() || !t.explanation.trim())) throw new Error('Keep an edited artifact and write an explanation for both tasks.');
      submissions[active] = { form: formFor(active), responses: copy(drafts[active]) };
      active = null;
    },
    pause() { active = null; },
    snapshot() { return copy({ order, consent, active, drafts, submissions }); },
    tasks(stage) { return copy(tasks(stage)); },
    export() {
      return copy({ title: 'Privacy Lab before and after responses', version: 1, order,
        notice: 'Fictional tasks, locally saved responses, no automatic scores. A person applies four rubric dimensions, 0–3 each; 12 per artifact and 24 per two-artifact form. The interface does not establish unaided conditions or measured learning gains.',
        consentToLocalSession: consent,
        forms: { before: tasks('before'), after: tasks('after') }, submissions,
        scoring: { dimensions: ['Identification', 'Edits for recipient and purpose', 'Diagnostic usefulness', 'Explanation'], perDimension: 3, perArtifact: 12, perForm: 24 }
      });
    },
    reset() { order = 'AB'; active = null; consent = false; drafts = {}; submissions = {}; }
  };
}
