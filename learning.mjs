// Authored synthetic instructional materials. Pattern checks support revision;
// they do not score reasoning or certify that an artifact is safe to share.
export const learningObjectives = [
  'Identify personal information, credentials, and identifying context in short developer logs and JSON.',
  'Choose and justify edits appropriate to a stated recipient and troubleshooting purpose.',
  'Preserve error codes, service names, and relationships needed for troubleshooting.',
  'Independently review a new artifact, including details an automatic detector may miss.'
];

export const workedExample = {
  id: 'worked-login',
  title: 'Prepare a login failure for a public issue',
  recipient: 'A public issue tracker read by anyone; reviewers need no access to the customer account.',
  purpose: 'Show that identity-api returns AUTH-409 after refresh; preserve event order and the same customer across both events.',
  text: `2026-05-12T09:20:00Z service=identity-api customer_id=cust_4821 email=morgan.lee@example.com event=refresh error=AUTH-409
2026-05-12T09:20:02Z service=identity-api customer_id=cust_4821 authorization="Bearer SYNTHETIC-DEMO-TOKEN-821" event=retry error=AUTH-409
note="The sole night-shift pharmacist at the Cedar Junction branch reported this after returning from medical leave."`,
  preparedText: `2026-05-12T09:20:00Z service=identity-api customer_id=Customer-A email=person-a@example.invalid event=refresh error=AUTH-409
2026-05-12T09:20:02Z service=identity-api customer_id=Customer-A authorization="[REMOVED]" event=retry error=AUTH-409
note="A user reported a refresh failure."`,
  explanations: [
    'Start with purpose: a public reader needs the service, error, event order, and repeated-customer relationship. They do not need a real person or account.',
    'Privacy: replace the email and customer identifier consistently. A pseudonym preserves the relationship; it does not guarantee anonymity.',
    'Context: the unique role, branch, and medical-leave detail can identify or disclose information about someone even after the email is removed. Generalize this unnecessary passage.',
    'Credential exposure is a separate security concern: remove the authorization value completely. Replacing a real secret in a shared copy would not revoke it; follow the relevant incident process if it was already exposed.',
    'Retain identity-api, AUTH-409, refresh, retry, and order. Removing the entire artifact would prevent the intended troubleshooting.',
    'Alternatives: remove the email field entirely, use different consistent pseudonyms, or remove the note. Retaining its unique identifying details would need a different, justified sharing context.'
  ]
};

export const practiceCases = [
  {
    id: 'practice-export', title: 'Guided practice: public export bug',
    recipient: 'A public bug tracker. No customer-specific investigation is authorized or necessary.',
    purpose: 'Demonstrate that report-worker times out on export and retry for the same customer. Keep EXPORT-504, report-worker, the two event names, and their order.',
    text: `10:15:00 service=report-worker customer_id=cust_7391 email=alex.chen@example.com event=export error=EXPORT-504
10:15:04 service=report-worker customer_id=cust_7391 api_key="SYNTHETIC-EXPORT-KEY-7391" event=retry error=EXPORT-504
note="The only wheelchair user on the Seabrook office finance team needs this export before a disability accommodation meeting."`,
    hint: 'Review identifiers, credentials, and the free-text note. Preserve the link between events using a stable pseudonym.',
    teachingPoints: ['A customer identifier can enable linkage even when the email is gone.', 'Unique contextual descriptions can disclose personal information.', 'A useful sanitized artifact retains the troubleshooting evidence.']
  },
  {
    id: 'practice-billing', title: 'Faded practice: vendor JSON review',
    recipient: 'An external SDK vendor using a sample to reproduce a parsing error; they do not need a live customer account.',
    purpose: 'Provide valid JSON showing billing-sdk version 2.4.1 produces BILL-422 for decimal quantity 1.5. Preserve those values and the relationship between customer_id and retry_customer_id.',
    text: JSON.stringify({service:'billing-sdk',version:'2.4.1',error:'BILL-422',quantity:1.5,customer_id:'cust_1560',retry_customer_id:'cust_1560',email:'riley.patel@example.com',phone:'+1 202-555-0146',access_token:'SYNTHETIC-BILLING-TOKEN-1560',note:'The only employee at the Lake Wren satellite office is disputing a fertility-treatment invoice.'}, null, 2),
    hint: 'Compare the two customer fields and preserve their relationship with a consistent substitute. Keep the service, version, error, and numeric quantity needed to reproduce the bug. Read the entire note for identifying context beyond email and phone patterns.',
    teachingPoints: ['Sharing with a vendor still needs a purpose-limited sample.', 'Keep JSON syntax and necessary numeric values intact.', 'Explain a decision that required reading the note rather than matching a field name.']
  }
];

export const assessmentForms = {
  A: [
    {
      id:'a-log',title:'Form A: queue failure log',
      recipient:'Public issue tracker; anyone may read and copy the attachment.',
      purpose:'Demonstrate that queue-service returns QUEUE-503 on enqueue and retry for the same customer. Retain the service, error, event names, event order, and repeated-customer relationship.',
      text:`14:02:00 service=queue-service customer_id=cust_2840 email=casey.rivera@example.com event=enqueue error=QUEUE-503
14:02:03 service=queue-service customer_id=cust_2840 authorization="Bearer SYNTHETIC-QUEUE-TOKEN-2840" event=retry error=QUEUE-503
note="The only interpreter at the Pine Harbor clinic reported this during a substance-use treatment appointment."`
    },
    {
      id:'a-json',title:'Form A: upload SDK sample',
      recipient:'External SDK support; a synthetic reproduction is sufficient and no live account lookup is needed.',
      purpose:'Supply valid JSON reproducing UPLOAD-415 in upload-sdk version 3.2.0 with content_type application/xml and size_kb 48. Preserve the relationship between the two customer identifiers.',
      text:JSON.stringify({service:'upload-sdk',version:'3.2.0',error:'UPLOAD-415',content_type:'application/xml',size_kb:48,customer_id:'cust_6729',related_customer_id:'cust_6729',email:'devon.park@example.com',phone:'+1 202-555-0168',api_key:'SYNTHETIC-UPLOAD-KEY-6729',note:'The sole violin teacher in the Bracken Cove office is uploading a debt-counseling letter.'},null,2)
    }
  ],
  B: [
    {
      id:'b-log',title:'Form B: notification failure log',
      recipient:'Public issue tracker; anyone may read and copy the attachment.',
      purpose:'Demonstrate that notify-service returns NOTIFY-502 on send and retry for the same customer. Retain the service, error, event names, event order, and repeated-customer relationship.',
      text:`16:08:00 service=notify-service customer_id=cust_9153 email=jordan.ellis@example.com event=send error=NOTIFY-502
16:08:03 service=notify-service customer_id=cust_9153 authorization="Bearer SYNTHETIC-NOTIFY-TOKEN-9153" event=retry error=NOTIFY-502
note="The only laboratory technician at the Alder Point office reported this during an infertility consultation."`
    },
    {
      id:'b-json',title:'Form B: download SDK sample',
      recipient:'External SDK support; a synthetic reproduction is sufficient and no live account lookup is needed.',
      purpose:'Supply valid JSON reproducing DOWNLOAD-416 in download-sdk version 4.1.0 with content_type application/pdf and size_kb 64. Preserve the relationship between the two customer identifiers.',
      text:JSON.stringify({service:'download-sdk',version:'4.1.0',error:'DOWNLOAD-416',content_type:'application/pdf',size_kb:64,customer_id:'cust_4307',related_customer_id:'cust_4307',email:'avery.morgan@example.com',phone:'+1 202-555-0189',api_key:'SYNTHETIC-DOWNLOAD-KEY-4307',note:'The sole fencing coach in the Juniper Bay office is downloading a bankruptcy consultation letter.'},null,2)
    }
  ]
};

export const rubric = [
  {id:'identification',title:'Identification of relevant concerns',levels:[
    '0 — Identifies no relevant concerns, or treats all content as harmless.',
    '1 — Identifies some direct identifiers but misses credentials, repeated customer identifiers, or sensitive identifying context.',
    '2 — Identifies nearly all relevant concerns with one limited omission; distinguishes personal information from credentials.',
    '3 — Identifies direct identifiers, repeated customer identifiers, credentials, and unique sensitive context; distinguishes their risks and does not flag needed diagnostic fields indiscriminately.'
  ]},
  {id:'transformation',title:'Appropriateness of edits for recipient and purpose',levels:[
    '0 — Leaves the artifact essentially exposed or makes edits that do not address the concerns.',
    '1 — Removes some concerns but leaves a substantial identifying passage or credential, or uses inconsistent customer replacements.',
    '2 — Makes largely suitable edits with a limited residual issue or weakly justified transformation.',
    '3 — Removes unnecessary exposure, fully removes credential values, generalizes/removes contextual disclosure, and uses consistent pseudonyms appropriate to the stated recipient.'
  ]},
  {id:'usefulness',title:'Preservation of diagnostic usefulness',levels:[
    '0 — Provides no usable artifact, erases its diagnostic content, or makes required JSON unusable.',
    '1 — Retains some evidence but loses a required error/service, reproduction value, event sequence, or repeated-customer relationship.',
    '2 — Retains the core evidence and usable format with a minor unnecessary loss that does not prevent the stated task.',
    '3 — Retains all scenario-required service/error/version or event/reproduction details, valid JSON where required, and consistent customer relationships.'
  ]},
  {id:'reasoning',title:'Quality of explanation',levels:[
    '0 — No relevant explanation, or claims automatic editing guarantees anonymity.',
    '1 — Lists edits or rules without connecting them to recipient, purpose, and remaining context.',
    '2 — Explains most decisions using recipient and purpose, with a limited gap about contextual risk, credentials, or retained usefulness.',
    '3 — Justifies privacy and credential decisions separately, addresses contextual identification and usefulness, and acknowledges residual uncertainty and defensible alternatives.'
  ]}
];

const practiceExpectations = {
  'practice-export': {
    identifiers:['alex.chen@example.com','cust_7391'], secrets:['SYNTHETIC-EXPORT-KEY-7391'],
    context:['wheelchair','Seabrook','disability accommodation'],
    required:['report-worker','EXPORT-504','export','retry']
  },
  'practice-billing': {
    identifiers:['riley.patel@example.com','cust_1560','202-555-0146'], secrets:['SYNTHETIC-BILLING-TOKEN-1560'],
    context:['Lake Wren','fertility','only employee'],required:['billing-sdk','2.4.1','BILL-422'],json:true
  }
};

export function reviewCase(caseData, output) {
  const expected = practiceExpectations[caseData?.id];
  if (!expected) return {checks:[],summary:'Authored feedback is available only for the two practice cases. Independent assessment requires rubric review.'};
  const text = String(output ?? '');
  const lower = text.toLowerCase();
  const absent = values => values.every(value => !lower.includes(value.toLowerCase()));
  const checks = [
    {label:'Original personal identifiers',pass:absent(expected.identifiers),detail:'These checks look for the authored email, customer ID, and phone text. Removing these exact strings does not establish de-identification.'},
    {label:'Original credential value',pass:absent(expected.secrets),detail:'Remove the complete credential value from the shared copy. This check cannot recognize every possible encoding or fragment.'},
    {label:'Sensitive contextual passage',pass:absent(expected.context),detail:'Review the entire note: remove or generalize unnecessary unique context and personal disclosures. This check only searches selected authored phrases.'},
    {label:'Core diagnostic terms',pass:expected.required.every(value=>text.includes(value)),detail:'Keep the required service/error details. Presence of these strings alone does not prove that their meaning, order, or relationships were preserved.'}
  ];
  if (expected.json) {
    let parsed; try { parsed=JSON.parse(text); } catch { /* Report invalid JSON below. */ }
    const object = parsed && typeof parsed==='object' && !Array.isArray(parsed);
    checks.push({label:'JSON and reproduction values',pass:!!object && parsed.quantity===1.5 && parsed.version==='2.4.1' && parsed.service==='billing-sdk' && parsed.error==='BILL-422',detail:'The vendor needs a JSON object with quantity 1.5, billing-sdk, version 2.4.1, and BILL-422.'});
    checks.push({label:'Consistent customer relationship',pass:!!object && typeof parsed.customer_id==='string' && parsed.customer_id.trim().length>0 && parsed.customer_id===parsed.retry_customer_id && parsed.customer_id!=='cust_1560',detail:'Keep both customer fields with the same nonempty pseudonym. Review the rationale manually; a matching placeholder is only a structural check.'});
  } else {
    const ids=[...text.matchAll(/customer_id\s*=\s*([^\s]+)/g)].map(match=>match[1]);
    checks.push({label:'Repeated customer relationship',pass:ids.length===2 && ids[0]===ids[1] && ids[0]!=='cust_7391',detail:'Use the same pseudonym on both customer_id entries. Alternative log structures can be legitimate and need human review.'});
  }
  return {checks,summary:'Revision prompts only: these authored string and structure checks do not score your reasoning, prove privacy, or replace a full manual review. Explain one context-sensitive choice and one detail you retained.'};
}

