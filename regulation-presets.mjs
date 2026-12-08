import { analyze, applyDecisions, stripJsonFields } from './engine.mjs';

export const regulationPresets = [
  { id: 'hipaa', name: 'HIPAA', fields: ['patientid', 'medicalrecordnumber', 'mrn', 'diagnosis', 'diagnosiscode', 'prescription', 'medication', 'treatment', 'encounterdate', 'admissiondate', 'dischargedate', 'healthplanid'] },
  { id: 'ccpa', name: 'CCPA', fields: ['driverlicensenumber', 'driverslicensenumber', 'passportnumber', 'stateidnumber', 'precisegps', 'precisegeolocation', 'coordinates', 'latitude', 'longitude', 'accountaccess', 'financialaccountnumber', 'creditcardnumber', 'privateemailbody', 'privatecommunications', 'geneticdata', 'biometrichash'] },
  { id: 'gdpr', name: 'GDPR', fields: ['diagnosis', 'diagnosiscode', 'healthdata', 'racialorigin', 'ethnicorigin', 'geneticdata', 'biometrichash', 'biometricdata', 'politicalopinions', 'religiousbeliefs', 'tradeunionmembership', 'sexualorientation', 'precisegps', 'precisegeolocation', 'coordinates', 'latitude', 'longitude'] }
];

const commonFields = new Set([
  'name','fullname','firstname','lastname','email','emailaddress','phone','phonenumber',
  'dateofbirth','dob','address','streetaddress','postaladdress','ssn','socialsecuritynumber',
  'customerid','userid','accountid','deviceid','patientid','memberid','personid','employeeid','username',
  'ip','ipaddress','clientip','remoteip','password','authorization','proxyauthorization',
  'apikey','xapikey','accesstoken','refreshtoken','sessiontoken','sessionid','token','privatekey',
  'secret','clientsecret','cookie','setcookie'
]);

export function applyRegulationPresets(input, ids) {
  const selected = regulationPresets.filter(preset => ids.includes(preset.id));
  if (!selected.length) throw new Error('Select at least one regulation preset.');
  const fields = new Set([...commonFields, ...selected.flatMap(preset => preset.fields)]);
  const stripped = stripJsonFields(input, key => fields.has(key.toLowerCase().replace(/[^a-z0-9]/g, '')));
  const { findings } = analyze(stripped.text);
  const patterns = findings.filter(finding => ['credential','email','phone','ip'].includes(finding.type));
  const decisions = Object.fromEntries(patterns.map(({id}) => [id, {action:'remove'}]));
  const result = applyDecisions(stripped.text, patterns, decisions);
  if (result.errors.length) throw new Error(result.errors[0]);
  return { text: result.text, fields: stripped.count, matches: result.appliedCount, names: selected.map(preset => preset.name) };
}

export const regulationDemo = {
  filename: 'fictional-support-batch.json',
  text: [
    '{',
    '  "service": "intake-api",',
    '  "incident": "EXPORT-504",',
    '  "schema_version": 3,',
    '  "events": [',
    ...Array.from({length: 36}, (_, index) => {
      const id = index + 101;
      const json = (data) => JSON.stringify(data);
      const rows = [
        { request_id: 'demo-request-' + id, event: index % 3 === 0 ? 'retry' : 'export', status: index % 5 === 0 ? 200 : 504 },
        { user_id: 'demo-user-' + id, full_name: 'Fictional Demo ' + id, email: 'sample-' + id + '@example.com' },
        { patient_id: 'demo-patient-' + id, medical_record_number: 'fictional-chart-' + id, diagnosis: 'SIMULATED_CONDITION' },
        { encounter_date: '2025-01-15', precise_gps: { lat: 0.1, lng: 0.2 }, account_access: { token: 'NONFUNCTIONAL-DEMO-' + id } },
        { passport_number: 'NOT-A-REAL-PASSPORT-' + id, religious_beliefs: 'FICTIONAL_TEST_VALUE', diagnosis_code: 'DEMO-CODE' },
        { retry_count: index % 3, elapsed_ms: 240 + index * 7, service_version: '3.8.0' }
      ];
      return '    {\n' + rows.map(row => '      ' + json(row).slice(1, -1)).join(',\n') + '\n    }' + (index < 35 ? ',' : '');
    }),
    '  ]',
    '}'
  ].join('\n')
};
