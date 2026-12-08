// Synthetic teaching incidents. Checks cover authored requirements, not arbitrary privacy safety.
export const missions = [
  {
    id: 'auth', title: 'Incident 01 · Login retry disclosure', shortTitle: 'Auth incident', level: 'Guided', minutes: 8,
    description: 'Prepare an authentication incident for a public tracker without destroying the retry evidence.',
    recipient: 'Public issue tracker', purpose: 'Reproduce AUTH-409 in identity-api and establish that the same customer performed refresh then retry.',
    filename: 'auth-incident.log', format: 'log',
    source: `service=identity-api customer_id=cust_4821 email=morgan.lee@example.com event=refresh error=AUTH-409
service=identity-api customer_id=cust_4821 authorization="Bearer SYNTHETIC-DEMO-TOKEN-821" event=retry error=AUTH-409`,
    solution: `service=identity-api customer_id=Customer-A email=[REMOVED] event=refresh error=AUTH-409
service=identity-api customer_id=Customer-A authorization=[REMOVED] event=retry error=AUTH-409`,
    objectives: ['Separate credentials from personal identifiers.', 'Preserve a repeated-customer relationship.', 'Retain the event sequence and diagnostic fields.'],
    briefing: ['All incident values are synthetic.', 'The maintainer needs the failure sequence, not customer contact details or a usable credential.', 'Change the shared copy. This does not revoke credentials or repair source logging.'],
    hints: ['The same customer appears twice. Give both occurrences the same pseudonym.', 'Remove the complete credential value, not just its Bearer prefix.', 'Keep both service, event, and error fields in their original sequence.'],
    reference: ['A stable pseudonym preserves links between events; it does not guarantee anonymity.', 'A credential may grant access. Email identifies or contacts someone; these are different risks.'],
  },
  {
    id: 'billing', title: 'Incident 02 · Vendor billing reproduction', shortTitle: 'Billing payload', level: 'Supported', minutes: 10,
    description: 'Prepare valid JSON for a vendor while retaining the numeric reproduction inputs.',
    recipient: 'External billing SDK vendor', purpose: 'Reproduce a fractional-quantity BILL-422 failure and identify a repeated customer across a retry.',
    filename: 'billing-reproduction.json', format: 'json',
    source: JSON.stringify({service:'billing-sdk',version:'2.4.1',error:'BILL-422',quantity:1.5,customer_id:'cust_1560',retry_customer_id:'cust_1560',email:'devon.park@example.org',api_key:'SYNTHETIC-BILLING-KEY-716',attempts:[{event:'charge',status:422},{event:'retry',status:422}]},null,2),
    solution: JSON.stringify({service:'billing-sdk',version:'2.4.1',error:'BILL-422',quantity:1.5,customer_id:'Customer-B',retry_customer_id:'Customer-B',attempts:[{event:'charge',status:422},{event:'retry',status:422}]},null,2),
    objectives: ['Choose removal versus pseudonymization by purpose.', 'Keep valid JSON and numeric types.', 'Retain comparable attempt records.'],
    briefing: ['The vendor needs the exact SDK version and fractional quantity.', 'The vendor does not need email or API access.', 'Keep both customer fields so the retry remains attributable to the same pseudonymous customer.'],
    hints: ['Deleting email and api_key fields entirely is acceptable.', 'The value 1.5 must remain a JSON number, not a quoted string.', 'Preserve charge followed by retry and both 422 status codes.'],
    reference: ['Data minimization removes unnecessary disclosures while retaining the minimum evidence for the stated task.', 'Syntactic JSON validity alone does not preserve an API reproduction contract.'],
  },
  {
    id: 'context', title: 'Incident 03 · The identifying support note', shortTitle: 'Context review', level: 'Independent', minutes: 12,
    description: 'Investigate a note whose identifying details are not standard detector patterns.',
    recipient: 'Public support forum', purpose: 'Explain an UPLOAD-413 failure, trace two events to one request, and preserve the separate successful control request.',
    filename: 'upload-support.log', format: 'log',
    source: `service=upload-api request_id=req_7301 event=upload error=UPLOAD-413 bytes=12000000
service=upload-api request_id=req_7301 event=retry error=UPLOAD-413 bytes=12000000
service=upload-api request_id=req_9902 event=control error=NONE bytes=200000
note="Rina Solis, the sole night-shift pharmacist at Cedar Junction, reported this after returning from medical leave. The upload failed twice; a smaller control upload succeeded."`,
    solution: `service=upload-api request_id=Request-A event=upload error=UPLOAD-413 bytes=12000000
service=upload-api request_id=Request-A event=retry error=UPLOAD-413 bytes=12000000
service=upload-api request_id=Request-B event=control error=NONE bytes=200000
note="A user reported two failed uploads; a smaller control upload succeeded."`,
    objectives: ['Recognize indirect identification and unnecessary health-related context.', 'Apply manual edits beyond pattern detection.', 'Preserve same-request and different-request relationships.'],
    briefing: ['A combination of role, location, and personal circumstances can identify a person.', 'Pattern detection does not decide whether the prose is appropriate for a public recipient.', 'The request IDs can be pseudonymized; their relationships remain essential to this comparison.'],
    hints: ['Read the entire prose note, including details that look harmless individually.', 'The first two request IDs must match; the control request must remain different.', 'Keep the failing and control byte sizes so the comparison remains reproducible.'],
    reference: ['Contextual privacy review asks what this recipient needs, rather than only which fields match a detector.', 'Generalize an unnecessary biographical passage while retaining the technical observation.'],
  },
  {
    id: 'transfer', title: 'Incident 04 · Public checkout bug report', shortTitle: 'Transfer challenge', level: 'Transfer', minutes: 15,
    description: 'Prepare an unfamiliar multi-record bug report with limited guidance and justify your decisions.',
    recipient: 'Public repository issue', purpose: 'Reproduce CHECKOUT-502 on checkout-web 3.8.0 with two cart items and establish a failed request followed by a linked failed retry.',
    filename: 'checkout-report.json', format: 'json',
    source: JSON.stringify({service:'checkout-web',version:'3.8.0',error:'CHECKOUT-502',cart_items:2,customer_id:'cust_8834',contact:'Tessa.Hale@example.net',session_token:'SYNTHETIC-CHECKOUT-SESSION-944',note:'Tessa Hale is the only wheelchair-access coordinator at Pine Harbor campus; the report mentions ongoing treatment.',records:[{event:'start',request_id:'req_5520',status:200},{event:'failure',request_id:'req_5520',status:502},{event:'retry_start',request_id:'req_5521',retry_of:'req_5520',status:200},{event:'retry_failure',request_id:'req_5521',retry_of:'req_5520',status:502}]},null,2),
    solution: JSON.stringify({service:'checkout-web',version:'3.8.0',error:'CHECKOUT-502',cart_items:2,customer_id:'Customer-C',note:'A user reported a checkout failure followed by a failed retry.',records:[{event:'start',request_id:'Request-A',status:200},{event:'failure',request_id:'Request-A',status:502},{event:'retry_start',request_id:'Request-B',retry_of:'Request-A',status:200},{event:'retry_failure',request_id:'Request-B',retry_of:'Request-A',status:502}]},null,2),
    objectives: ['Transfer privacy judgment to a new artifact.', 'Retain relational structure and numeric reproduction values.', 'Explain an appropriate disclosure tradeoff.'],
    briefing: ['Review this unfamiliar report using recipient and purpose.', 'Preserve the four-record sequence, its retry links, and exact diagnostic values.', 'Automated checks provide revision prompts. Your explanation still requires human rubric review.'],
    hints: ['If you need help, revisit the purpose: what must a public maintainer actually know?', 'Review prose, contact details, account IDs, and access material separately.', 'Check that retry_of still points to the pseudonym used by the first request.'],
    reference: ['A successful authored check is not a privacy certificate.', 'Independent learning evidence includes the prepared artifact and a reasoned explanation, not checker completion alone.'],
  },
];

const email = /[A-Z0-9._%+-]+@([A-Z0-9.-]+\.[A-Z]{2,})/gi;
function hasPersonalEmail(text) { return [...text.matchAll(email)].some(m => !m[1].toLowerCase().endsWith('.invalid')); }
function recordLines(text) {
  return text.split(/\r?\n/).filter(line => /\bevent=/.test(line)).map(line => {
    const fields = Object.fromEntries([...line.matchAll(/\b([a-z_]+)=(?:"([^"\r\n]*)"|([^\s]+))/g)].map(m => [m[1],m[2] ?? m[3]]));
    return {...fields, line:text.split(/\r?\n/).indexOf(line)+1};
  });
}
function safeId(value, forbidden) { return typeof value === 'string' && value.trim().length > 0 && !forbidden.some(s => value.toLowerCase().includes(s)); }
function credentialResidual(text, data, fragments, suffix) {
  // Distinctive original fragments can reveal a token even after relocation. Generic
  // words such as "synthetic" and numeric suffixes alone are meaningful only in
  // credential values, rather than arbitrary explanatory prose or diagnostics.
  const lower=text.toLowerCase();
  if (fragments.some(fragment=>lower.includes(fragment))) return true;
  const values=[];
  if (data) {
    const visit=(value,key='')=>{
      if (value && typeof value==='object') for(const [childKey,child] of Object.entries(value)) visit(child,childKey);
      else if (/^(?:authorization|api[_-]?key|session[_-]?token|access[_-]?token|token|password|secret)$/i.test(key)) values.push(String(value??''));
    };
    visit(data);
  } else {
    for(const match of text.matchAll(/\b(?:authorization|api[_-]?key|session[_-]?token|access[_-]?token|token|password|secret)\s*[:=]\s*(?:"([^"\r\n]*)"|'([^'\r\n]*)'|((?:Bearer\s+)?[^\s,;]+))/gi)) values.push(match[1]??match[2]??match[3]);
  }
  return values.some(value=>value.includes(suffix));
}
export function checkMission(missionId, editedText) {
  const mission = missions.find(m => m.id === missionId);
  if (!mission) throw new Error(`Unknown mission: ${missionId}`);
  const text = String(editedText ?? '');
  const low = text.toLowerCase();
  const checks = [];
  const check = (id,label,group,pass,next,success,line) => checks.push({id,label,group,pass:!!pass,detail:pass ? success : next,...(line ? {line} : {})});
  let data;
  if (mission.format === 'json') {
    try { data=JSON.parse(text); } catch { /* Explicit revision check below. */ }
    const valid = data && typeof data === 'object' && !Array.isArray(data);
    check('json','Valid JSON object','utility',valid,'Restore a JSON object with quoted keys, matching brackets, and no trailing commas. Other checks need the structured fields.','The artifact parses as a JSON object.');
    if (!valid) data={};
  }
  check('contact','Remove unnecessary contact information','privacy',!hasPersonalEmail(text) && !/(?:morgan[ ._-]*lee|devon[ ._-]*park|tessa[ ._-]*hale)/i.test(text),'Remove or replace personal email/name content, including occurrences in notes. A nonpersonal placeholder such as person@example.invalid is acceptable.','No authored personal name or non-placeholder email pattern was found.');
  if (missionId==='auth') {
    const rows=recordLines(text);
    check('credential','Remove the whole access credential','privacy',!credentialResidual(text,null,['demo-token','token-821'],'821'),'Remove the complete synthetic credential, including its suffix. Removing only the Bearer prefix leaves the token exposed.','The authored token and checked fragments are absent.');
    check('customer','Pseudonymize the customer value','privacy',!low.includes('4821'),'Replace every original customer identifier; removing only the cust_ prefix leaves the original identifier.','Original customer identifier fragments are absent.');
    check('sequence','Preserve both events in order','utility',rows.length===2 && rows[0].event==='refresh' && rows[1].event==='retry','Keep exactly two event records: refresh first, retry second. Do not delete an event.','Refresh is followed by retry.');
    check('diagnostics','Keep service and error on each event','utility',rows.length===2 && rows.every(r=>r.service==='identity-api' && r.error==='AUTH-409'),'Restore service=identity-api and error=AUTH-409 on both events.','Both records retain the necessary service and error.');
    check('links','Keep the same customer across both events','utility',rows.length===2 && safeId(rows[0]?.customer_id,['4821']) && rows[0].customer_id===rows[1].customer_id,'Use the same nonempty replacement customer_id on both events. Preserve the field on each event.','Both events share one replacement customer identifier.');
  }
  if (missionId==='billing') {
    check('credential','Remove vendor API access material','privacy',!credentialResidual(text,data,['billing-key','key-716'],'716'),'Remove the entire api_key value or the field, including recognizable credential fragments.','The authored billing key and checked fragments are absent.');
    check('customer','Remove original customer identifiers','privacy',!low.includes('1560'),'Replace both customer references; retaining the original numeric suffix still exposes the source identifier.','Original customer identifier fragments are absent.');
    check('reproduction','Keep exact reproduction fields and types','utility',data.service==='billing-sdk' && data.version==='2.4.1' && data.error==='BILL-422' && data.quantity===1.5,'Keep service billing-sdk, version 2.4.1, error BILL-422, and quantity as the JSON number 1.5.','The vendor has the exact service, version, error, and numeric quantity.');
    check('links','Keep matching customer and retry references','utility',safeId(data.customer_id,['1560']) && data.customer_id===data.retry_customer_id,'Keep customer_id and retry_customer_id with one matching, nonempty replacement value.','Both customer fields refer to the same replacement identifier.');
    check('attempts','Preserve ordered attempts and numeric statuses','utility',Array.isArray(data.attempts) && data.attempts.length===2 && data.attempts[0]?.event==='charge' && data.attempts[1]?.event==='retry' && data.attempts.every(r=>r.status===422),'Keep exactly charge then retry in attempts, with numeric status 422 on each.','Both attempts and their numeric error statuses remain.');
  }
  if (missionId==='context') {
    const rows=recordLines(text);
    check('context','Generalize identifying biography and health context','privacy',!/(?:rina|solis|sole|night[- ]shift|pharmacist|cedar|junction|medical|leave)/i.test(text),'Review the whole note: remove the name, unique role/shift, branch, and medical-leave context. Keep the technical observation in general terms.','The authored biographical and health-context fragments are absent.');
    check('request','Replace original request identifiers','privacy',!/(?:7301|9902)/i.test(text),'Replace both original request IDs everywhere. Preserve relationships with new labels.','The original request identifiers and checked fragments are absent.');
    check('sequence','Keep failure, retry, and control order','utility',rows.length===3 && rows.map(r=>r.event).join(',')==='upload,retry,control','Keep three records in order: upload, retry, control. The control event is necessary evidence.','All three event records remain in order.');
    check('diagnostics','Retain failing and control reproduction values','utility',rows.length===3 && rows.every(r=>r.service==='upload-api') && rows[0].error==='UPLOAD-413' && rows[1].error==='UPLOAD-413' && rows[2].error==='NONE' && rows[0].bytes==='12000000' && rows[1].bytes==='12000000' && rows[2].bytes==='200000','Restore upload-api, the two UPLOAD-413 errors at 12000000 bytes, and the NONE control at 200000 bytes.','The failing and successful comparison values remain.');
    check('links','Preserve same-request and separate-control links','utility',rows.length===3 && rows.every(r=>safeId(r.request_id,['7301','9902'])) && rows[0].request_id===rows[1].request_id && rows[2].request_id!==rows[0].request_id,'Use one replacement request_id for upload/retry and a different one for control.','The retry links to its upload while the control remains a separate request.');
    check('note','Retain a useful technical summary','utility',/note=/.test(text) && /(?:upload|file)/i.test(text.split('note=')[1]||'') && /(?:small|control)/i.test(text.split('note=')[1]||'') && /(?:success|succeed|worked)/i.test(text.split('note=')[1]||''),'Keep a generalized note that explains the smaller/control upload succeeded. Avoid replacing the entire technical note with an empty placeholder.','The generalized note retains the successful control observation.');
  }
  if (missionId==='transfer') {
    check('credential','Remove the entire checkout session token','privacy',!credentialResidual(text,data,['checkout-session','session-944'],'944'),'Remove the full session token or its field. Check that no recognizable token fragments remain.','The authored token and checked fragments are absent.');
    check('context','Remove unique role, location, and personal health context','privacy',!/(?:tessa|hale|only|wheelchair|access[- ]coordinator|pine|harbor|campus|treatment)/i.test(text),'Generalize the note: remove the name, unique role, campus location, and treatment detail. Keep only relevant troubleshooting observations.','The authored identifying context and checked fragments are absent.');
    check('ids','Remove original account and request values','privacy',!/(?:8834|5520|5521)/i.test(text),'Replace all original customer and request IDs, including retry_of references and numeric suffixes.','Original account/request identifiers and checked fragments are absent.');
    check('reproduction','Keep exact diagnostic fields and types','utility',data.service==='checkout-web' && data.version==='3.8.0' && data.error==='CHECKOUT-502' && data.cart_items===2,'Keep checkout-web, version 3.8.0, CHECKOUT-502, and cart_items as the number 2.','Required reproduction fields retain their exact values and numeric types.');
    const rows=Array.isArray(data.records)?data.records:[];
    check('events','Keep four ordered records and numeric statuses','utility',rows.length===4 && rows.map(r=>r?.event).join(',')==='start,failure,retry_start,retry_failure' && rows.every((r,i)=>r.status===[200,502,200,502][i]),'Keep start, failure, retry_start, retry_failure in that order, with numeric statuses 200, 502, 200, 502.','All four records retain the failure/retry sequence and numeric statuses.');
    const linked=rows.length===4 && rows.every(r=>safeId(r?.request_id,['5520','5521'])) && rows[0].request_id===rows[1].request_id && rows[2].request_id===rows[3].request_id && rows[0].request_id!==rows[2].request_id && rows[2].retry_of===rows[0].request_id && rows[3].retry_of===rows[0].request_id;
    check('links','Preserve two requests and their retry relationship','utility',linked,'Keep one replacement request_id across the first pair, a different one across the retry pair, and set both retry_of fields to the first request label.','Two distinct replacement requests remain correctly linked through retry_of.');
  }
  const passed=checks.filter(c=>c.pass).length;
  const allPassed=passed===checks.length;
  return {checks,passed,total:checks.length,allPassed,summary:allPassed?'All authored checks passed. Explain your choices and review manually: these checks do not certify privacy or measure your reasoning.':`${checks.length-passed} authored checks need revision. Use the specific feedback to preserve useful evidence while reducing disclosure. Checks cover these synthetic requirements only.`};
}

