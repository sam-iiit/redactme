export const course = {
  title: 'Before you share',
  subtitle: 'A field course in developer privacy judgment',
  description: 'Inspect, edit, check, revise, and explain four realistic debugging incidents in a browser lab. Consult the field guide when you need a concept or mentor example. Finish with one unfamiliar JSON report: your first checked draft is saved before feedback, and hints become available afterward.',
  outcomes: [
    'Recognize personal information, linkable context, credentials, and useful diagnostic evidence.',
    'Explain how the recipient and troubleshooting purpose change a disclosure decision.',
    'Transform an artifact without destroying the evidence someone needs to help.',
    'Independently prepare and justify a reviewed log and JSON example.'
  ]
};

const recognizeBefore = `service=identity-api customer_id=cust_4821 email=morgan.lee@example.com error=AUTH-409
authorization="Bearer SYNTHETIC-DEMO-TOKEN-821"
note="The sole night-shift pharmacist at Cedar Junction returned from medical leave."`;
const recognizeOne = `service=identity-api customer_id=cust_4821 email=person-a@example.invalid error=AUTH-409
authorization="Bearer SYNTHETIC-DEMO-TOKEN-821"
note="The sole night-shift pharmacist at Cedar Junction returned from medical leave."`;
const recognizeTwo = `service=identity-api customer_id=Customer-A email=person-a@example.invalid error=AUTH-409
authorization="Bearer SYNTHETIC-DEMO-TOKEN-821"
note="A user reported this failure."`;
const recognizeThree = `service=identity-api customer_id=Customer-A email=person-a@example.invalid error=AUTH-409
authorization="[REMOVED]"
note="A user reported this failure."`;

const contextBefore = `service=report-worker customer_id=cust_7391 email=alex.chen@example.com event=export error=EXPORT-504
note="Export fails for this customer after the same two steps."`;
const contextOne = `service=report-worker customer_id=Customer-A email=alex.chen@example.com event=export error=EXPORT-504
note="Export fails for this customer after the same two steps."`;
const contextTwo = `service=report-worker customer_id=Customer-A event=export error=EXPORT-504
note="Export fails for this customer after the same two steps."`;

const transformRecord = {service:'billing-sdk',version:'2.4.1',error:'BILL-422',quantity:1.5,customer_id:'cust_1560',retry_customer_id:'cust_1560',email:'riley.patel@example.com',phone:'+1 202-555-0146',access_token:'SYNTHETIC-BILLING-TOKEN-1560',note:'The only employee at the Lake Wren satellite office is disputing a fertility-treatment invoice.'};
const transformOne = {...transformRecord,customer_id:'Customer-A',retry_customer_id:'Customer-A'};
const transformTwo = {...transformOne};
delete transformTwo.email;
delete transformTwo.phone;
delete transformTwo.access_token;
const transformThree = {...transformTwo,note:'A user reported a decimal quantity parsing failure.'};
const json = value => JSON.stringify(value,null,2);

const transferBefore = `08:20:00 service=cache-service customer_id=cust_6082 email=taylor.woods@example.com event=read error=CACHE-504
08:20:03 service=cache-service customer_id=cust_6082 authorization="Bearer SYNTHETIC-CACHE-TOKEN-6082" event=retry error=CACHE-504
note="The only sign-language teacher at Maple Shore reported this during a debt-relief appointment."`;
const transferOne = `08:20:00 service=cache-service customer_id=Sample-A event=read error=CACHE-504
08:20:03 service=cache-service customer_id=Sample-A authorization="Bearer SYNTHETIC-CACHE-TOKEN-6082" event=retry error=CACHE-504
note="The only sign-language teacher at Maple Shore reported this during a debt-relief appointment."`;
const transferTwo = `08:20:00 service=cache-service customer_id=Sample-A event=read error=CACHE-504
08:20:03 service=cache-service customer_id=Sample-A event=retry error=CACHE-504
note="A user reported this failure."`;

export const modules = [
  {
    id:'recognize',number:1,title:'Recognize exposure',description:'Read an artifact as a person, an attacker, and a developer trying to help.',duration:'7–9 min',skill:'Notice what a pattern matcher can miss',
    objectives:['Distinguish four kinds of information in a debugging artifact.','Explain why removing a name can leave someone identifiable.'],
    lesson:[
      {title:'Read the whole story before editing',body:'Imagine that a teammate asks you to post a failed request to a public issue. The log looks technical, but it tells a story about a person: who made a request, what they were doing, and what happened next. Start by reading that story. Do not begin with a list of strings to delete. A detector may find an email while missing a sentence that exposes a medical circumstance. Your job is to understand what a recipient could learn from the complete artifact.'},
      {title:'Four lenses, rather than four kinds of deletion',body:'Personal information directly identifies or contacts someone, such as an email address. Linkable information connects records or narrows a person down: a stable customer ID or the only employee in a named role can do this. Credentials grant access, such as a bearer token; removing them addresses an access risk as well as any disclosure. Diagnostic evidence explains the failure, such as the service name and error code. These categories are learning lenses, not mutually exclusive legal definitions. A customer ID may become directly identifying to someone with access to the customer table.'},
      {title:'A detail can become revealing in combination',body:'“Night-shift pharmacist” might describe many people. Add a small branch and a date, and a colleague may recognize one person. Add medical leave, and the artifact discloses more than an identity. Replacing the email does not change that story. Look at combinations, not only individual fields. When a circumstance is unnecessary for troubleshooting, removing or generalizing the passage is often more useful than inventing a replacement for every word.'},
      {title:'Preserve the technical signal',body:'An error code is not automatically personal information because it appears next to an email. Removing AUTH-409 could stop someone from identifying the failing path. Conversely, a field with an innocent name such as “note” can contain highly revealing prose. Treat field names as clues, then inspect values and context. In the activity, choose the main concern each excerpt illustrates. Feedback explains the reasoning; a category match is an opportunity to practice recognition, not proof of privacy expertise.'}
    ],
    worked:{title:'A mentor reads a login failure',context:'A public issue needs identity-api and AUTH-409 to investigate a login failure. It does not need a real customer or personal history. All values are fictional.',before:recognizeBefore,steps:[
      {title:'Find the direct identifier',explanation:'The email contacts a person. I substitute an unmistakable sample address. Notice that the customer ID and personal story still remain; the first edit is not the finish line.',after:recognizeOne},
      {title:'Read for linkage and contextual disclosure',explanation:'I replace the account reference and generalize the note. The original combined a unique role, place, and medical circumstance. None is needed to understand AUTH-409. A stable label preserves an account reference without publishing its original value.',after:recognizeTwo},
      {title:'Treat the credential separately',explanation:'I remove the complete bearer value. It is an access credential rather than just a way to recognize the customer. In a real exposure, preparing this copy would not revoke a token already shared. The service and error remain because they explain the failure.',after:recognizeThree}
    ]},
    activity:{type:'classify',title:'Read the evidence',instructions:'For each excerpt, choose the main lens it illustrates. Make a decision, read the mentor’s explanation, and revisit any choice you want to change.',items:[
      {id:'email',text:'email=morgan.lee@example.com',label:'A contact field',correct:'personal',explanation:'This address directly contacts or identifies a person. Replacing it may be appropriate for a public example, but inspect nearby fields before concluding that the person is protected.'},
      {id:'customer',text:'customer_id=cust_4821 appears in both events',label:'A repeated account reference',correct:'linkable',explanation:'The identifier links events and may map back to a customer. Keep the relationship with a consistent pseudonym when the original account value is unnecessary.'},
      {id:'token',text:'authorization="Bearer SYNTHETIC-DEMO-TOKEN-821"',label:'An authorization value',correct:'credential',explanation:'A real bearer token can authorize access. Remove its complete value from the sample. The SYNTHETIC label makes this authored exercise inert; do not infer that a real token is harmless because it looks unfamiliar.'},
      {id:'error',text:'service=identity-api error=AUTH-409',label:'Failure details',correct:'diagnostic',explanation:'The service and error are needed to understand this failure. Blanket removal would reduce usefulness without addressing the actual personal details.'},
      {id:'context',text:'The sole night-shift pharmacist at Cedar Junction returned from medical leave.',label:'An unstructured note',correct:'linkable',explanation:'The role and place can narrow this down to one person, while the medical detail reveals a circumstance about them. This excerpt illustrates linkage and sensitive context even though it contains no email.'}
    ]},reflectionPrompt:'Which detail would you have missed if you searched only for email addresses? Explain what someone could infer from it.'
  },
  {
    id:'context',number:2,title:'Decide by recipient and purpose',description:'The same value can be necessary in one workflow and unnecessary in another.',duration:'7–9 min',skill:'Make a contextual disclosure decision',
    objectives:['Use explicit recipient and purpose constraints to justify a decision.','Distinguish authorized account investigation from a public reproduction.'],
    lesson:[
      {title:'Ask three questions first',body:'Before touching the artifact, name who will receive it, what they need to accomplish, and the minimum evidence required. “Support” is too vague. An authorized internal specialist investigating one account has different needs from an SDK maintainer reading a public issue. An AI prompt may be another external disclosure context; do not assume that calling something a prompt makes its contents necessary or appropriate. If authorization or handling arrangements are unknown, clarify them rather than assuming that internal or external labels settle the question.'},
      {title:'A reason to retain information must be specific',body:'Suppose an authorized internal specialist must query one customer account in a restricted support system. The exact customer ID can be necessary for that task. Retaining it within the stated restricted workflow is defensible. Now suppose the task is showing a retry sequence on a public issue. Readers need to see the same customer twice, but do not need to query the real account. A consistent pseudonym keeps the relationship. The value did not change; the purpose and recipient did.'},
      {title:'Keep, replace, or remove',body:'Keep a value when it is necessary and permitted in the stated scenario. Replace when the structure or relationship is necessary but the original value is not. Remove when neither the value nor its role contributes to the task. For example, a public failure reproduction may need customer_id=Customer-A twice but no contact email at all. The example alternatives are not an exhaustive policy. A different valid artifact can omit the email field or use a clearly synthetic sample if the schema requires it.'},
      {title:'Consent and access are not a blank check',body:'An authorized account lookup does not make a medical note necessary, and an internal recipient does not need every token in a log. Review each field against the actual job. The next decisions deliberately specify permission and channel; use those facts rather than guessing. If an organization’s policy or an actual recipient’s needs differ, your decision must change. You are practicing the reasoning process, not learning a universal rule that all customer IDs must always be kept or always removed.'}
    ],
    worked:{title:'One incident, a public reproduction',context:'The original incident involved a real-account lookup internally. This copy is now for a public issue proving an export failure. Public readers have no authorized account-lookup task.',before:contextBefore,steps:[
      {title:'Change the account reference for the new recipient',explanation:'A restricted internal lookup could need cust_7391. This public reproduction needs only an account-shaped example, so I use Customer-A. I reconsider the decision because the sharing context changed.',after:contextOne},
      {title:'Remove the contact field',explanation:'The public reader does not need to contact the customer, so I remove the email field. If a schema required an email, an explicitly synthetic value would be another defensible choice. The service, error, event, and generic reproduction note remain.',after:contextTwo}
    ]},
    activity:{type:'context',title:'Follow the recipient, not a memorized rule',instructions:'Review both contexts for each field. Select the best action under the stated assumptions, then explain to yourself which scenario fact changed your decision.',items:[
      {id:'account-context',text:'customer_id=cust_7391',label:'An account reference',scenarios:[
        {recipient:'Authorized internal specialist, using the restricted support system.',purpose:'Query this exact account to investigate a complaint. Account-level access and this sharing channel are explicitly approved.',correct:'keep',explanation:'Keep the exact account ID within this specified workflow because the specialist needs it to query the account. This does not justify retaining unrelated personal circumstances or sharing it publicly.'},
        {recipient:'Public SDK issue tracker.',purpose:'Reproduce an export error for a sample customer; show that two events belong to the same account. No live lookup is required.',correct:'replace',explanation:'Replace the account ID consistently. The relationship matters; the original value does not. Simply deleting both account references would lose the relationship requested in this scenario.'}
      ]},
      {id:'email-context',text:'email=alex.chen@example.com',label:'A customer contact field',scenarios:[
        {recipient:'Assigned support specialist inside an approved restricted ticket.',purpose:'Send the requested support reply to this customer. The customer provided this address for that contact.',correct:'keep',explanation:'The actual address is necessary for the authorized reply in this stated channel. A replacement would make that task impossible; this permission is limited to the support contact purpose.'},
        {recipient:'Public SDK issue tracker.',purpose:'Show the error code and retry sequence. This reproduction has no email-field requirement and no contact task.',correct:'remove',explanation:'Remove the email because its value and field are unnecessary here. A clearly synthetic replacement could also limit disclosure, but removing an unused field is the most direct fit for these assumptions.'}
      ]}
    ]},reflectionPrompt:'Write one sentence defending a keep decision and one defending a removal or replacement. Include the recipient and purpose in each.'
  },
  {
    id:'transform',number:3,title:'Transform while retaining utility',description:'Make a reviewer’s copy that another developer can still use.',duration:'9–12 min',skill:'Edit with consistency and verify the result',
    objectives:['Choose removal, generalization, or consistent replacement according to the task.','Verify JSON syntax, reproduction values, and repeated-record relationships.'],
    lesson:[
      {title:'Choose the transformation before the replacement text',body:'Removal is useful when a field has no role in the shared artifact. Generalization reduces unnecessary detail, such as turning a personal narrative into “A user reported a parsing failure.” Consistent replacement retains links: both customer_id and retry_customer_id can become Customer-A. These techniques solve different problems. Replacing every sensitive value with the same marker may collapse different customers into one. Using a different marker for each occurrence may make one customer look like two.'},
      {title:'Protect the reproduction, not just the format',body:'For this billing case, support needs billing-sdk version 2.4.1, BILL-422, and the decimal quantity 1.5. Changing quantity to a string or rounding it to 2 could hide the bug even if the JSON still parses. Retaining an error code as a stray comment while deleting its field also changes what the vendor receives. Verify the meaning of the edited artifact, not merely whether the required words appear somewhere.'},
      {title:'A structured edit still needs a contextual read',body:'JSON structure helps you find fields but does not make their values self-explanatory. The note in this sample combines a unique office role with an intimate billing circumstance. A detector might highlight a token and email but miss the note. Read it deliberately. The vendor needs a decimal parsing example, not the person’s reason for making the request. A generic note preserves that purpose; removing it entirely is also acceptable if the reproduction remains clear.'},
      {title:'Verify the shared copy with a second pass',body:'After editing, first check exposure: did original identifiers, secret values, and revealing prose remain anywhere? Next check usefulness: can the recipient still reproduce the failure, understand repeated references, and parse the JSON? Then reread your rationale. If it merely says “the tool marked these,” make your own reason explicit. Automated practice feedback checks selected authored strings and structure. A passing check can miss a reworded disclosure; a valid alternative structure may fail a narrow check. Use feedback to revise, not to certify safety.'}
    ],
    worked:{title:'Keep the decimal bug visible',context:'An external SDK vendor needs a synthetic sample of the billing parsing failure. The version, error, decimal quantity, and relationship between customer fields are required. Live account information is unnecessary.',before:json(transformRecord),steps:[
      {title:'Preserve the relationship with one label',explanation:'I replace both customer fields with Customer-A. This preserves the same-account relationship and removes the original account value. I do not change quantity: the decimal is part of the reproduction.',after:json(transformOne)},
      {title:'Remove fields that have no task role',explanation:'The vendor needs neither contact details nor a live access token. I remove those fields rather than editing their characters. The JSON remains an object with the same required reproduction values.',after:json(transformTwo)},
      {title:'Generalize the note, then verify',explanation:'I remove the unique location and personal billing circumstance. The note now states only the technical issue. I verify valid JSON, numeric quantity 1.5, required version/error, and equal customer labels. Another reviewer could remove the note entirely and retain the same utility.',after:json(transformThree)}
    ]},
    activity:{type:'transform',caseIndex:1,title:'Prepare the vendor’s sample',instructions:'Use the original billing case to make your own reviewed JSON. Keep the required reproduction values and account relationship; decide what to remove, replace, or generalize. Explain one contextual decision and one retained technical detail. Request revision feedback after your first attempt.'},
    reflectionPrompt:'What would break if you removed too much? Identify one verification you performed that a search for email addresses could not do.'
  },
  {
    id:'transfer',number:4,title:'Put the process together',description:'Review an unfamiliar JSON report, then use feedback to revise and explain your decisions.',duration:'10–15 min',skill:'Apply the process with less initial support',
    objectives:['Prepare a useful unfamiliar checkout report for a public issue.','Explain decisions and distinguish your first checked draft from feedback-supported revisions.'],
    lesson:[
      {title:'Carry a process into a new case',body:'The transferable skill is not remembering which email appeared in the previous exercise. Start each new review by naming the recipient and purpose. Read the whole artifact for direct identifiers, linkage, credentials, and contextual disclosure. Choose transformations that preserve the required evidence. Verify exposure and usefulness, then explain why the result fits the context. You can use this process even when a detector provides no highlights or when a new field name appears.'},
      {title:'Read the first attempt and revisions separately',body:'Your final lab contains one unfamiliar checkout JSON report. Inspect it, make your own edits, and run check. The lab saves that first checked draft and review note before showing its feedback. Terminal hints become available after the first check; field notes remain available throughout. Later revisions show how you respond to support. This is a learning lab, not a locked unaided assessment. Even the first draft may reflect field-guide support. Compare drafts to understand your process rather than treating a passing result as an independent test score.'},
      {title:'Make your reasoning reviewable',body:'A useful rationale explains one concern found through contextual reading, separates credential exposure from personal identification, and names the diagnostic facts retained. Address uncertainty rather than claiming anonymity. You might say that other records could still link a pseudonym or that a real organization would need to verify its sharing policy. An explanation should support the actual output; claiming to remove a field that remains in the artifact is a mismatch to investigate.'},
      {title:'Finish with reflection, not a mastery badge',body:'Use the general rubric criteria to understand the goal: identification, appropriate edits, diagnostic usefulness, and reasoning. Read the specific feedback, revise the report, check again, and write a review note connecting your changes to the recipient and purpose. Nuanced judgments need human review. Completing the lab means you submitted a checked artifact and explanation; it does not establish expertise. Export your notebook to compare the first checked draft with later work. Which disclosure did you notice yourself, which did feedback reveal, and which checking habit will you carry into a real task?'}
    ],
    worked:{title:'Rehearse the process on a different service',context:'Use this optional mentor example when you need support. A public cache-service issue needs CACHE-504, read/retry order, and one repeated customer. This is a different artifact from the final checkout report.',before:transferBefore,steps:[
      {title:'State the minimum evidence and change identities',explanation:'I keep the service, failure, order, and same-account relationship. I remove the contact field and replace both account references with Sample-A. This does not yet address the credential or the note.',after:transferOne},
      {title:'Finish the contextual pass and explain the result',explanation:'I remove the authorization field and replace the revealing personal narrative with a generic note. I can still show the failed read and retry for one account. I have reduced unnecessary disclosure; I have not proven anonymity or repaired the original logging system.',after:transferTwo}
    ]},
    activity:{type:'transfer',title:'Review the checkout report',instructions:'Read and edit the unfamiliar checkout JSON report for a public issue. Run your first check to save a draft before feedback appears. Field notes are always available; request terminal hints after that first check if needed. Revise, preserve the reproduction values and linked records, and explain your tradeoffs before submitting. Export your notebook to keep the first draft and revisions. This supported lab is not an unaided assessment or automatic certification.'},
    reflectionPrompt:'Which part of your review process changed during the course? Name one decision you can now explain and one boundary where you would seek more context.'
  }
];
