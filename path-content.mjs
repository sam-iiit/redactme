import { missions, checkMission } from './lab-engine.mjs';
const purpose={id:'purpose',title:'Before sharing',filename:'export-debug.log',format:'log',recipient:'Public issue tracker',purpose:'Investigate EXPORT-504 in export-worker when exporting 500 rows.',source:'service=export-worker event=export error=EXPORT-504 rows=500\ncontact=avery.chen@example.com\ninternal_note="Customer desk ext 274. Owner Avery Chen."',solution:'service=export-worker event=export error=EXPORT-504 rows=500',objectives:['Keep the facts that explain the error.','Remove contact details and the internal handoff note.'],hints:['The first line contains the reproduction facts. The other two lines are internal contact information.','You can use Edit output to remove whole lines. Keep service, event, error and rows unchanged.']};
const identifiers={id:'identifiers',title:'Recognize identifiers',filename:'queue-debug.log',format:'log',recipient:'Public repository maintainer',purpose:'Investigate QUEUE-503 and retain the connection between enqueue and retry for the same customer.',source:'service=queue-api customer_id=cust_781 email=riley@example.com event=enqueue error=QUEUE-503\nservice=queue-api customer_id=cust_781 email=riley@example.com event=retry error=QUEUE-503',solution:'service=queue-api customer_id=Customer-A email=[REMOVED] event=enqueue error=QUEUE-503\nservice=queue-api customer_id=Customer-A email=[REMOVED] event=retry error=QUEUE-503',objectives:['Remove the personal email.','Replace both customer values with the same label.','Preserve the two events and their error.'],hints:['Removing an email does not remove the account identifier beside it.','Use one customer label in both events. Removing both IDs loses a useful relationship.']};
const model=(before,after,why)=>({before,after,why});
export const pathRooms=[
 {id:'purpose',title:'Before sharing',subtitle:'Start with the recipient and purpose',minutes:6,mission:purpose,
  goal:'Decide what belongs in a debugging sample before removing fields.',
  reading:[{title:'Start with who needs the file',text:'The same log may be shared with an internal teammate, a vendor, an AI assistant, or a public issue tracker. A public reader can copy the file indefinitely. First identify what this recipient needs to do. Do not assume that every field in an internal log belongs in a public sample.'},{title:'Keep evidence, remove unnecessary disclosure',text:'For a bug report, the service name, error, event and reproduction inputs often matter. An employee’s contact details or an internal handoff note may not. Removing the entire file prevents disclosure but also prevents someone from helping.'},{title:'Your first task',text:'Prepare an export failure for a public tracker. Keep the export event and the number of rows. Remove the contact line and internal note. The lab starts with the original evidence; you can make decisions in the finding list or edit the prepared copy directly.'}],
  worked:model('service=search-api error=SEARCH-500\ncontact=person@example.test','service=search-api error=SEARCH-500','The public maintainer needs the service and error, not a person’s contact details. This is a different example from your task.'),
  remember:'A privacy edit should serve a specific recipient and purpose.',reflection:'Which details did the maintainer need, and why did the contact and internal note not belong in the sample?'},
 {id:'identifiers',title:'Recognize identifiers',subtitle:'Names, emails and account references',minutes:8,mission:identifiers,
  goal:'Remove direct identifiers while preserving a useful relationship between records.',
  reading:[{title:'An email is only one identifier',text:'An email can identify or contact someone. An account or customer ID can also connect records to a person, even if it does not look like a name. Removing the email while leaving the original account ID can leave a link to the person.'},{title:'Use consistent replacements',text:'When two events belong to one customer, give them the same synthetic label. If they belong to different customers, keep the labels different. Replacing every ID with one generic value would invent a relationship that was not in the evidence.'},{title:'Try the review controls',text:'The sandbox groups matching values. A Pseudonymize decision replaces matching occurrences consistently. Remove clears a value. Keep records your decision to retain it. Review the prepared file rather than trusting the count of findings.'}],
  worked:model('customer_id=cust_205 event=start\ncustomer_id=cust_205 event=retry','customer_id=Customer-B event=start\ncustomer_id=Customer-B event=retry','Both records still refer to the same customer, without publishing the original account reference.'),remember:'A pseudonym preserves relationships; it does not guarantee anonymity.',reflection:'Explain how your replacement keeps the two events connected without retaining the original customer identifier.'},
 {id:'credentials',title:'Remove credentials',subtitle:'Tokens and passwords need a separate decision',minutes:10,mission:missions[0],
  goal:'Remove access material completely while retaining the login failure evidence.',
  reading:[{title:'Identification and access are different',text:'An email tells someone about a person. A password, bearer token or API key may let someone act as that person or access a service. These concerns can overlap, but they need different explanations.'},{title:'Remove the complete value',text:'Deleting the word Bearer while leaving the token is not enough. Look at the entire authorization value, including suffixes. A credential placed in a note or URL may still be exposed even if its original field was cleared.'},{title:'Editing the copy is only this exercise',text:'In a real incident, changing the shared copy would not revoke a secret already exposed. Follow the relevant incident process. Here, all credentials are fictional and your task is to prepare the debugging evidence for a public recipient.'}],
  worked:model('Authorization: Bearer SYNTHETIC-EXAMPLE-ONLY\nerror=LOGIN-502','Authorization: [REMOVED]\nerror=LOGIN-502','The credential is removed as a complete value, while the failure evidence remains.'),remember:'Do not keep a real secret as a supposedly harmless pseudonym.',reflection:'Explain the credential decision separately from the personal-information edits, and name a useful login detail you retained.'},
 {id:'usefulness',title:'Keep the data useful',subtitle:'Prepare a working vendor reproduction',minutes:12,mission:missions[1],
  goal:'Make privacy edits without breaking JSON, numeric values or retry relationships.',
  reading:[{title:'Valid JSON is necessary, but not enough',text:'A file can parse correctly while no longer reproducing the bug. A quantity of 1.5 and a string containing "1.5" are different JSON values. Preserve the types and exact inputs the vendor needs.'},{title:'Look for relationships across fields',text:'A customer reference and its retry reference should still match after pseudonymization. Keep the charge and retry attempts in order. A replacement that breaks those relationships makes the sample misleading.'},{title:'Inspect the change, not just the syntax',text:'Edit the prepared JSON directly, then use Changes to compare the two versions. If you remove a property, check the commas and braces. Run the task check to catch syntax errors and lost evidence.'}],
  worked:model('{"customer_id":"cust_902","quantity":1.5,"email":"person@example.test"}','{"customer_id":"Customer-C","quantity":1.5}','The unnecessary contact field is gone, while the quantity remains a number. Your lab contains additional retry evidence to preserve.'),remember:'An empty file is not a useful debugging sample.',reflection:'Which numeric values, fields and relationships did you preserve for the vendor, and why?'},
 {id:'context',title:'Read the hidden context',subtitle:'A note can identify someone without an email',minutes:12,mission:missions[2],
  goal:'Generalize identifying prose while preserving the failure/control comparison.',
  reading:[{title:'Read combinations of details',text:'A role, a small location and a personal circumstance can identify someone together. Removing a name does not remove the rest of that story. Health-related or other private circumstances may be unnecessary for the debugging task.'},{title:'Patterns cannot make the whole decision',text:'A scanner can find an email or a labeled ID. It may not understand that a note narrows a person down. Read the entire file, then rewrite the identifying passage in the prepared copy. The workspace in this room leaves that decision to you.'},{title:'Keep the technical observation',text:'The support note also explains that a smaller control upload succeeded. Generalize the biography without deleting that observation. Preserve the matching failed-request references and the separate successful control request.'}],
  worked:model('note="The only supervisor at a small branch reported this after a medical appointment. A shorter request succeeded."','note="A user reported the failure. A shorter request succeeded."','The biography was unnecessary. The smaller successful request still helps explain the failure.'),remember:'No pattern matches does not mean no privacy concerns.',reflection:'Explain the identifying combination you removed and the technical comparison you kept.'},
 {id:'independent',title:'Independent review',subtitle:'Prepare a new report and defend your choices',minutes:15,mission:missions[3],
  goal:'Combine the process in an unfamiliar structured report with less guidance.',
  reading:[{title:'Use the process you practiced',text:'Read the public recipient and reproduction purpose. Inspect direct identifiers, account and request references, credentials, and free text. Decide what can change without losing the evidence needed to reproduce the failure.'},{title:'Make your first attempt',text:'Make an edit before requesting feedback. Your first checked copy is saved separately from later revisions. Hints become available after that first check. You can still return to earlier lessons, so this is supported transfer practice rather than a secure unaided exam.'},{title:'Explain the tradeoff',text:'Your review note should explain an omission, a useful detail retained, and how both decisions fit the public recipient. Checks cover authored task requirements. A person still needs to assess the quality of your reasoning and other reasonable alternatives.'}],
  worked:null,remember:'A passing task is practice evidence, not legal compliance or a privacy certificate.',reflection:'Explain your privacy and credential decisions, how the linked requests still work, and one limitation of the review.'}
];

function jsonExercise(id, title, goal, scenario) {
 return {
  id,title,subtitle:scenario.subtitle,goal,minutes:10,
  reading:scenario.reading,worked:scenario.worked,remember:scenario.remember,reflection:scenario.reflection,
  mission:{id,title,filename:scenario.filename,format:'json',recipient:scenario.recipient,purpose:scenario.purpose,
   source:JSON.stringify(scenario.source,null,2),solution:JSON.stringify(scenario.solution,null,2),
   objectives:scenario.objectives,hints:scenario.hints},
  validate:scenario.validate
 };
}

const stableEvents = [
 {event:'start',account_id:'acct_184',status:200},
 {event:'retry',account_id:'acct_184',status:502},
 {event:'control',account_id:'acct_275',status:200}
];
const originalLinks = [
 {team:'support',account_id:'acct_603',event:'open',code:'CASE-12'},
 {team:'support',account_id:'acct_603',event:'retry',code:'CASE-12'},
 {team:'billing',account_id:'acct_603',event:'invoice',code:'BILL-32'},
 {team:'billing',account_id:'acct_998',event:'control',code:'BILL-OK'}
];
const summary = {region:'North',total:18,groups:[{label:'A',count:1},{label:'B',count:7},{label:'C',count:10}]};
const token = value => typeof value==='string' && /^(?:[A-Za-z][A-Za-z0-9_-]{1,39}|\[ID_\d+\])$/.test(value) && !/^acct_/i.test(value) && !/^(?:redacted|removed|null|none|unknown)$/i.test(value);
function sameEvents(rows, original, fields) {
 return Array.isArray(rows)&&rows.length===original.length&&rows.every((row,index)=>fields.every(field=>row?.[field]===original[index][field]));
}

pathRooms.push(
 jsonExercise('stable-tokens','Replace account IDs with tokens','Preserve same-account and different-account relationships with synthetic labels.',{
  subtitle:'Replace IDs while preserving the links between events',filename:'retry-events.json',recipient:'External support engineer',
  purpose:'Compare one failed retry with a successful control from a different account.',
  source:stableEvents,solution:stableEvents.map(({account_id,...row})=>({...row,account_id:account_id==='acct_184'?'Sample-A':'Sample-B'})),
  reading:[
   {title:'Tokens stand in for original values',text:'A replacement token is a synthetic label that stands in for a value. It lets the recipient follow a record without needing the real account ID.'},
   {title:'Match the relationship',text:'If two events belong to the same account, use the same label. If a control belongs to a different account, give it a different label so the sample is accurate.'},
   {title:'Check the evidence',text:'Inspect the prepared copy after replacing the identifiers. Keep the event order and the exact status numbers so the recipient can compare failed and successful events.'}
  ],
  worked:model('acct_711: open, retry; acct_902: control','Sample-X: open, retry; Sample-Y: control','Use one token for each account. The control stays distinct.'),
  remember:'A replacement token can still link records. Limit where it is reused.',
  reflection:'How do your tokens let support compare the retry with the control?',
  objectives:['Replace the two original account IDs.','Use one token for the first two events and a different one for the control.','Keep event names, order and numeric status.'],
  hints:['Replace both occurrences of the retry account together. The control account needs a different label.'],
  validate:(data,source,add)=>{
   add('original-ids','Remove original IDs','privacy',!/acct_(184|275)/i.test(source),'Replace both original account IDs throughout the file.','The original account IDs are absent.');
   add('relationships','Preserve account relationships','utility',Array.isArray(data)&&data.length===3&&data.every(row=>token(row?.account_id))&&data[0].account_id===data[1].account_id&&data[0].account_id!==data[2].account_id,'Use the same synthetic account label for start and retry, and a different one for control.','The retry shares its account label and the control stays distinct.');
   add('events','Keep event order and numeric statuses','utility',sameEvents(data,stableEvents,['event','status']),'Keep start, retry, and control in order with their original numeric statuses.','All three diagnostic events are intact.');
  }
 }),
 jsonExercise('aggregate','Suppress a small group','Share a useful summary while suppressing an identifying small count.',{
  subtitle:'Reduce disclosure in an aggregate report',filename:'regional-summary.json',recipient:'Public reporting team',
  purpose:'Publish the overall regional count and large-group counts. Suppress small counts and leave enough additional counts unreleased that the small count cannot be recovered from the total.',
  source:summary,solution:{...summary,groups:[{label:'A',count:null},{label:'B',count:null},{label:'C',count:10}]},
  reading:[
   {title:'A count can still disclose',text:'Someone who already knows a person belongs to a small group may learn about them from a published count. This exercise uses a threshold of five.'},
   {title:'Check what can be inferred',text:'If the report gives a total and all the other exact counts, someone can subtract them to reconstruct the hidden value. Suppress one additional group to block that direct calculation.'},
   {title:'Keep the report usable',text:'Use JSON null for a suppressed count so readers can distinguish it from zero. Keep the overall total and at least one accurate large-group count.'}
  ],
  worked:model('total 24; groups 2, 8, 14','total 24; groups withheld, withheld, 14','With two counts withheld, subtracting the published group gives only the combined withheld total.'),
  remember:'Check other information available to the recipient when deciding whether a detail can be inferred.',
  reflection:'Which counts did you withhold, and what can the reader still learn from the report?',
  objectives:['Suppress the small group under five.','Suppress one additional group so subtraction cannot reveal the exact small count.','Keep the overall total and an accurate large-group count.'],
  hints:['If you hide only A, subtracting B and C from the total reveals A. Keep either B or C and set the other to null.'],
  validate:(data,source,add)=>{
   const groups=Array.isArray(data?.groups)?data.groups:[];
   const counts=Object.fromEntries(groups.map(group=>[group?.label,group?.count]));
   const correctLabels=groups.length===3&&['A','B','C'].every(label=>Object.hasOwn(counts,label));
   const exactShape=data&&Object.keys(data).length===3&&groups.every(group=>group&&Object.keys(group).length===2);
   add('small-group','Suppress the small count','privacy',counts.A===null,'Set group A’s count to the JSON value null.','The small group count is withheld.');
   add('inference','Prevent direct subtraction','privacy',counts.B===null||counts.C===null,'Withhold either B or C as well, since otherwise subtraction reveals the small count.','An additional count is withheld.');
   add('summary','Retain an accurate summary','utility',correctLabels&&exactShape&&data.region===summary.region&&data.total===summary.total&&((counts.B===7&&counts.C===null)||(counts.C===10&&counts.B===null)),'Keep the region, total, all three group labels, and exactly one accurate large-group count.','The overall total and one useful group count are intact.');
  }
 }),
 jsonExercise('scoped-tokens','Scope tokens by recipient','Keep relationships within each release and avoid a shared account label across releases.',{
  subtitle:'Limit links between support and billing copies',filename:'recipient-releases.json',recipient:'Support team and billing vendor',
  purpose:'Keep same-account events linked within the support copy, but prevent account tokens from linking support records to the separate vendor copy.',
  source:originalLinks,solution:originalLinks.map((row,index)=>({...row,account_id:['Support-A','Support-A','Billing-A','Billing-B'][index]})),
  reading:[
   {title:'A token has a scope',text:'A token only needs to stay consistent in the files where the recipient needs to link records. Reusing it in unrelated releases can create a connection that neither recipient needs.'},
   {title:'Review each release separately',text:'The team field identifies which copy each event belongs to. Preserve matching accounts within a copy, and choose a separate label set for the billing vendor.'},
   {title:'Keep references out of the release',text:'Share the reviewed records without the original IDs or a mapping table. Preserve the event and code on each record so both recipients can still troubleshoot.'}
  ],
  worked:null,remember:'An account token differs from an access token. These labels stand in for identifiers and grant no access.',
  reflection:'Why did you reuse a label inside one release but use different labels across releases?',
  objectives:['Remove original account IDs from both copies.','Use consistent support labels and separate billing labels.','Keep each team, event, error code and record order.'],
  hints:['Choose a support label for rows 1–2. Neither billing label should match it, and billing’s two accounts must differ.'],
  validate:(data,source,add)=>{
   const ids=Array.isArray(data)?data.map(row=>row?.account_id):[];
   add('original-ids','Remove original IDs','privacy',!/acct_(603|998)/i.test(source),'Remove both original account IDs from the shared copies.','The original IDs are absent.');
   add('scope','Keep tokens scoped to each recipient','privacy',ids.length===4&&ids.every(token)&&ids[0]!==ids[2]&&ids[0]!==ids[3],'Give billing labels that differ from the support label. Do not reuse shared placeholders.','The billing and support label sets are separate.');
   add('relationships','Keep relationships within each release','utility',ids.length===4&&ids.every(token)&&ids[0]===ids[1]&&ids[2]!==ids[3],'Match the first two labels and keep both billing labels distinct.','Same-account and different-account comparisons still work.');
   add('records','Retain event evidence','utility',sameEvents(data,originalLinks,['team','event','code']),'Keep team, event and code on every record in the original order.','Both copies retain the diagnostic evidence.');
  }
 })
);

export const entryRoomId = 'entry';
export const expertRoomId = 'expert';
const entrySample = {service:'archive-api',error:'ARCHIVE-413',limit_kb:512,operator_email:'morgan@example.test'};
const expertSample = {
 service:'batch-export',error:'BATCH-422',batch_size:250,access_token:'SYNTHETIC-DEMO-EXPORT-51',
 note:'The sole evening coordinator at the River branch was dealing with medical leave.',
 attempts:[
  {event:'export',account_id:'acct_631',status:422},
  {event:'retry',account_id:'acct_631',status:422},
  {event:'control',account_id:'acct_874',status:200}
 ]
};

pathRooms.unshift(jsonExercise(entryRoomId,'Start here','Learn the review cycle on one short file before choosing a specialty.',{
 subtitle:'Your first review',filename:'archive-incident.json',recipient:'Public issue tracker',
 purpose:'Reproduce ARCHIVE-413 when the archive limit is 512 KB.',
 source:entrySample,solution:{service:'archive-api',error:'ARCHIVE-413',limit_kb:512},
 reading:[
  {title:'Read the sharing request',text:'Start with the person who needs the file and what they need to do. In this example, the public maintainer is investigating an archive size failure.'},
  {title:'Remove details that do not help',text:'The maintainer needs the service, error code, and size limit. The operator email identifies someone without helping reproduce the failure.'},
  {title:'Check and explain your edit',text:'Prepare a copy, check it, and explain why you removed or replaced the address and what you kept. This same cycle applies in each branch.'}
 ],
 worked:model('error=IMPORT-409 operator=person@example.test','error=IMPORT-409','The error helps the maintainer. The address does not.'),
 remember:'Make sharing decisions for a specific recipient.',
 reflection:'Why does the maintainer need the limit but not the operator email?',
 objectives:['Remove the operator’s email.','Keep the service, error, and exact numeric limit.'],
 hints:['Use Remove on the email finding, or edit the prepared copy directly. Keep 512 as a number.'],
 validate:(data,source,add)=>{
  add('contact','Remove contact information','privacy',!/morgan|[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}/i.test(source),'Remove the operator address from the prepared copy.','The operator address is absent.');
  add('evidence','Keep the failure and size limit','utility',data?.service===entrySample.service&&data?.error===entrySample.error&&data?.limit_kb===entrySample.limit_kb,'Keep archive-api, ARCHIVE-413, and limit_kb as the number 512.','The required reproduction evidence is intact.');
 }
}));

pathRooms.push(jsonExercise(expertRoomId,'Expert capstone','Prepare a public incident report using data handling, de-identification, and tokenization together.',{
 subtitle:'Combine the three specialties in one review',filename:'batch-export-capstone.json',recipient:'Public repository maintainers',
 purpose:'Reproduce BATCH-422 for a batch of 250 and compare a failed retry with a successful control from another account.',
 source:expertSample,
 solution:{service:expertSample.service,error:expertSample.error,batch_size:250,
  attempts:expertSample.attempts.map(({account_id,...row},index)=>({...row,account_id:index<2?'Sample-A':'Sample-B'}))},
 reading:[
  {title:'Data handling',text:'Keep the exact service, error, numeric batch size, and ordered attempt statuses. The maintainers need a small file that still describes the failure.'},
  {title:'De-identification',text:'Read the free-text note for details that could identify someone in combination. The biography and personal circumstances add nothing to this reproduction.'},
  {title:'Tokenization',text:'Use a matching account label for the export and retry, then a different label for the control. Remove the access token completely because it serves no debugging purpose.'}
 ],
 worked:null,remember:'Explain how all three decisions fit the public recipient.',
 reflection:'What evidence did you keep? How did you handle the revealing note, access token, and linked account records?',
 objectives:['Keep the event sequence and numeric reproduction inputs.','Remove the identifying note details and complete secret.','Use matching account labels for the failed events and a different one for the control.'],
 hints:['Compare each event’s role with the recipient’s purpose. The first two events should still share a synthetic account label.'],
 validate:(data,source,add)=>{
  const rows=Array.isArray(data?.attempts)?data.attempts:[];
  const ids=rows.map(row=>row?.account_id);
  add('context','Remove identifying context','privacy',!/evening coordinator|river branch|medical leave|\bsole\b/i.test(source),'Remove the role, location, and medical detail from the public copy.','The identifying details are absent.');
  add('secret','Remove access material','privacy',!/synthetic-demo-export|export-51/i.test(source)&&[undefined,null,'','[REMOVED]'].includes(data?.access_token),'Remove the entire access token or use an explicit empty or removed value.','The access token is removed.');
  add('account-ids','Replace original account IDs','privacy',!/acct_(631|874)/i.test(source),'Replace every original account ID.','The original IDs are absent.');
  add('relationships','Preserve same and different account links','utility',ids.length===3&&ids.every(token)&&ids[0]===ids[1]&&ids[0]!==ids[2],'Use one synthetic label for export and retry and a different label for control.','The two failures are linked and the control stays distinct.');
  add('evidence','Keep useful troubleshooting evidence','utility',data?.service===expertSample.service&&data?.error===expertSample.error&&data?.batch_size===250&&sameEvents(rows,expertSample.attempts,['event','status']),'Keep batch-export, BATCH-422, numeric batch size 250, and the original events and statuses in order.','The service, input, and attempt sequence are intact.');
 }
}));

export const expertiseLevels = ['Beginner','Intermediate','Advanced'];
export const learningTracks = [
 {id:'data-handling',title:'Data handling',description:'Share the evidence a recipient needs, then prepare an unfamiliar incident report.',roomIds:['purpose','usefulness','independent']},
 {id:'de-identification',title:'De-identification',description:'Remove identifiers, rewrite revealing context, and review small counts.',roomIds:['identifiers','context','aggregate']},
 {id:'tokenization',title:'Tokenization',description:'Replace account IDs, distinguish access credentials, and limit links across releases.',roomIds:['stable-tokens','credentials','scoped-tokens']}
];

export const trackForRoom = roomId => learningTracks.find(track => track.roomIds.includes(roomId));

export function checkPathTask(roomId,text){
 const room=pathRooms.find(r=>r.id===roomId);if(!room)throw new Error('Unknown room.');
 if(room.validate){
  const source=String(text),checks=[];
  const add=(id,label,group,pass,fail,success)=>checks.push({id,label,group,pass:!!pass,detail:pass?success:fail});
  let data;
  try{data=JSON.parse(source);}catch{data=undefined;}
  add('json','Keep valid JSON','utility',data!==undefined,'Check JSON syntax and try again.','The prepared copy parses as JSON.');
  room.validate(data,source,add);
  return {checks,passed:checks.filter(check=>check.pass).length,total:checks.length,allPassed:checks.every(check=>check.pass)};
 }
 if(roomId!=='purpose'&&roomId!=='identifiers')return checkMission(room.mission.id,text);
 const value=String(text),checks=[];
 const add=(id,label,group,pass,fail,success)=>checks.push({id,label,group,pass:!!pass,detail:pass?success:fail});
 const rows=value.split(/\r?\n/).filter(line=>/\bevent=/.test(line)).map(line=>Object.fromEntries([...line.matchAll(/\b([a-z_]+)=([^\s]+)/g)].map(m=>[m[1],m[2]])));
 add('contact','Remove personal contact information','privacy',!/[A-Z0-9._%+-]+@(?!(?:[A-Z0-9.-]+\.)?invalid\b)[A-Z0-9.-]+\.[A-Z]{2,}/i.test(value),'Remove the original email. A visible removal marker or reserved example.invalid address is acceptable.','No non-placeholder email pattern remains.');
 if(roomId==='purpose'){
  add('internal','Remove the internal handoff details','privacy',!/Avery|Chen|ext\s*274/i.test(value),'Remove the internal owner and extension details. They are not needed by a public maintainer.','The authored internal contact details are absent.');
  add('event','Keep the export failure evidence','utility',rows.some(r=>r.service==='export-worker'&&r.event==='export'&&r.error==='EXPORT-504'),'Keep service=export-worker, event=export and error=EXPORT-504 together.','The export failure still identifies the service and event.');
  add('input','Keep the reproduction input','utility',rows.some(r=>r.rows==='500'),'Keep rows=500 so someone can reproduce the failure.','The row count needed for reproduction remains.');
 }else{
  add('original-id','Replace the original customer identifier','privacy',!value.includes('781'),'Replace every occurrence of cust_781, including its original numeric suffix.','The authored customer identifier is absent.');
  add('sequence','Keep enqueue followed by retry','utility',rows.length===2&&rows[0].event==='enqueue'&&rows[1].event==='retry','Keep exactly two records, enqueue then retry.','The two events remain in order.');
  add('evidence','Keep the service and error in both records','utility',rows.length===2&&rows.every(r=>r.service==='queue-api'&&r.error==='QUEUE-503'),'Keep queue-api and QUEUE-503 on both records.','Both events retain the diagnostic evidence.');
  add('links','Keep the customer relationship','utility',rows.length===2&&rows[0].customer_id&&rows[0].customer_id===rows[1].customer_id&&!rows[0].customer_id.includes('781'),'Use the same nonempty synthetic customer_id on both records.','Both records share one synthetic customer reference.');
 }
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,allPassed:checks.every(c=>c.pass)};
}
