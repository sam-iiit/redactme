/** Local, deliberately limited pattern review. Findings are prompts for human review. */
const DETAILS = {
  personal: ['Labeled personal detail', 'This field may describe a person. Review whether this recipient needs its value.', 'Remove it or replace it with an unmistakable synthetic value.'],
  ip: ['Labeled IP address', 'An IP address may reveal a device or network and enable linkage. Some debugging tasks need its network context.', 'Use a synthetic label or broader network description when the exact address is unnecessary.'],
  email: ['Email address', 'An email address can identify or contact a person. Consider whether this recipient needs it.', 'Replace consistently to retain relationships between events.'],
  phone: ['Phone number', 'A phone number may identify or contact someone; number-like strings can also be false positives.', 'Replace or remove if it is unnecessary for the stated purpose.'],
  identifier: ['Labeled identifier', 'A labeled account, customer, user, or device identifier may link records to someone. Its sensitivity depends on context.', 'Use a consistent pseudonym when the relationship is useful.'],
  credential: ['Potential credential', 'This labeled value may grant access. A synthetic example or false positive is possible; review it before sharing.', 'Remove the value or substitute a nonfunctional placeholder.'],
};
const credentialKey = /^(?:authorization|proxy[_-]?authorization|password|passwd|pwd|secret|client[_-]?secret|api[_-]?key|access[_-]?token|refresh[_-]?token|session[_-]?(?:token|id)|token|cookie|set[_-]?cookie|private[_-]?key|x[_-]?api[_-]?key|aws[_-]?secret[_-]?access[_-]?key|aws[_-]?session[_-]?token)$/i;
const identifierKey = /^(?:(?:customer|user|account|patient|student|employee|device|member|person|request|correlation)[_-]?id|ssn|social[_-]?security[_-]?(?:number|no)|username|retry[_-]?of|(?:retry|related)[_-]?(?:customer|user|request)[_-]?id)$/i;
const personalKey = /^(?:full[_-]?name|first[_-]?name|last[_-]?name|customer[_-]?name|date[_-]?of[_-]?birth|dob|street[_-]?address)$/i;
const ipKey = /^(?:ip|ip[_-]?address|client[_-]?ip|remote[_-]?(?:ip|addr))$/i;
const fieldTypeFor = key => credentialKey.test(key) ? 'credential' : identifierKey.test(key) ? 'identifier' : personalKey.test(key) ? 'personal' : ipKey.test(key) ? 'ip' : null;
function structuredRows(text) {
  if (isJson(text)) return null;
  const rows = [...text.matchAll(/[^\r\n]+/g)].filter(m=>m[0].trim());
  return rows.length>1 && rows.every(m=>/^\s*[\[{]/.test(m[0]) && isJson(m[0])) ? rows.map(m=>({text:m[0],start:m.index,end:m.index+m[0].length})) : null;
}
const emailPattern = /[A-Z0-9.!#$%'*+/^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9.-]*[A-Z0-9])?\.[A-Z]{2,}/gi;
const phonePattern = /(?:\+\d{1,3}[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]\d{3}[ .-]\d{4}\b/g;

function isJson(text) { try { JSON.parse(text); return true; } catch { return false; } }

// Parse already-validated JSON while retaining exact source spans, including escaped strings.
function jsonScalars(text, redactField, redactions) {
  let pos = 0;
  const values = [];
  const ws = () => { while (/\s/.test(text[pos] || '') && pos < text.length) pos++; };
  function string() {
    const start = pos++;
    while (pos < text.length) {
      if (text[pos] === '\\') { pos += 2; continue; }
      if (text[pos++] === '"') break;
    }
    return { start, end: pos, value: JSON.parse(text.slice(start, pos)), string: true };
  }
  function value(key = '', path = '$', covered = false) {
    ws();
    const start = pos;
    const redact = !covered && redactField?.(key);
    readValue(key, path, covered || redact);
    if (redact && text.slice(start, pos) !== 'null') redactions.push({ start, end: pos });
  }
  function readValue(key, path, covered) {
    if (text[pos] === '{') {
      pos++; ws();
      while (text[pos] !== '}') {
        const k = string().value; ws(); pos++; value(k, `${path}[${JSON.stringify(k)}]`, covered); ws();
        if (text[pos] !== ',') break;
        pos++; ws();
      }
      pos++; return;
    }
    if (text[pos] === '[') {
      pos++; ws(); let index=0;
      while (text[pos] !== ']') {
        value(key, `${path}[${index++}]`, covered); ws(); if (text[pos] !== ',') break; pos++;
      }
      pos++; return;
    }
    if (text[pos] === '"') {
      const token = string();
      if (!covered) values.push({ ...token, key, path });
      return;
    }
    const start = pos;
    while (pos < text.length && !/[\s,}\]]/.test(text[pos])) pos++;
    if (!covered) values.push({ start, end: pos, value: JSON.parse(text.slice(start, pos)), string: false, key, path });
  }
  value(); return values;
}

// Replace selected field values in place so unselected JSON keeps its formatting and precision.
export function stripJsonFields(text, matches) {
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw new Error('Choose a valid JSON object or array.'); }
  if (!parsed || typeof parsed !== 'object') throw new Error('Choose a JSON object or array.');
  const spans = [];
  jsonScalars(text, matches, spans);
  let previous = 0;
  const parts = [];
  for (const { start, end } of spans) {
    parts.push(text.slice(previous, start), 'null');
    previous = end;
  }
  parts.push(text.slice(previous));
  return { text: parts.join(''), count: spans.length };
}

function decodedBoundaries(text, token) {
  const boundaries = [token.start + 1];
  let pos = token.start + 1;
  while (pos < token.end - 1) {
    if (text[pos] === '\\') pos += text[pos + 1] === 'u' ? 6 : 2;
    else pos++;
    boundaries.push(pos);
  }
  return boundaries;
}

function scanString(value, emit) {
  for (const match of value.matchAll(/[?&]([a-z][a-z0-9_-]*)=([^&#\s"']+)/gi)) {
    const type=fieldTypeFor(match[1]) || (/^(?:email|email_address)$/i.test(match[1])?'email':null);
    if(type) { const start=match.index+match[0].lastIndexOf(match[2]);emit(start,start+match[2].length,type); }
  }
  for (const match of value.matchAll(/\bhttps?:\/\/([^/\s:@]+:[^/\s@]+)@/gi)) {
    const start=match.index+match[0].indexOf(match[1]);emit(start,start+match[1].length,'credential');
  }
  for (const match of value.matchAll(/-----BEGIN ((?:RSA |EC |OPENSSH )?PRIVATE KEY)-----[\s\S]*?-----END \1-----/g)) emit(match.index,match.index+match[0].length,'credential');
  for (const match of value.matchAll(emailPattern)) emit(match.index, match.index + match[0].length, 'email');
  for (const match of value.matchAll(phonePattern)) {
    if (/\d/.test(value[match.index - 1] || '') || /\d/.test(value[match.index + match[0].length] || '')) continue;
    emit(match.index, match.index + match[0].length, 'phone');
  }
}

export function analyze(input) {
  const text = String(input ?? '');
  const validJson = isJson(text);
  const rows=structuredRows(text);
  if(rows) {
    const findings=rows.flatMap(row=>analyze(row.text).findings.map(f=>({...f,start:f.start+row.start,end:f.end+row.start,jsonTokenStart:f.jsonTokenStart+row.start,jsonTokenEnd:f.jsonTokenEnd+row.start})));
    return {format:'ndjson',validJson:false,validStructured:true,findings:findings.map((f,i)=>({...f,id:`f${i+1}`,line:text.slice(0,f.start).split('\n').length}))};
  }
  const candidates = [];
  function add(start, end, type, extra = {}) {
    if (end <= start) return;
    const [label, reason, suggestion] = DETAILS[type];
    candidates.push({ start, end, value: text.slice(start, end), type, label, reason, suggestion, confidence: type === 'phone' ? 'medium' : 'high', ...extra });
  }
  if (validJson) {
    for (const token of jsonScalars(text)) {
      if (token.value === null || typeof token.value === 'boolean') continue;
      const bounds = token.string ? decodedBoundaries(text, token) : null;
      const emit = (from, to, type) => add(bounds ? bounds[from] : token.start, bounds ? bounds[to] : token.end, type, {
        jsonTokenStart: token.start, jsonTokenEnd: token.end, decodedStart: from, decodedEnd: to,
        decodedValue: String(token.value).slice(from, to), jsonString: token.string, path:token.path,
      });
      const fieldType = fieldTypeFor(token.key);
      if (fieldType && String(token.value).length) emit(0, String(token.value).length, fieldType);
      else if (token.string) scanString(token.value, emit);
    }
  } else {
    scanString(text, (start, end, type) => add(start, end, type));
    const fields = /\b([a-z][a-z0-9_-]*)\s*[:=]\s*(?:"([^"\r\n]+)"|'([^'\r\n]+)'|((?:(?:Bearer|Basic)\s+)?[^\s,;\r\n]+))/gi;
    for (const match of text.matchAll(fields)) {
      const type = fieldTypeFor(match[1]);
      if (!type) continue;
      const value = match[2] ?? match[3] ?? match[4];
      const start = match.index + match[0].lastIndexOf(value);
      add(start, start + value.length, type);
    }
    for (const match of text.matchAll(/\bBearer\s+([A-Za-z0-9._~+\/-]+=*)/gi)) {
      const start = match.index + match[0].indexOf(match[1]);
      add(start, start + match[1].length, 'credential');
    }
  }
  const priority = { credential: 6, identifier: 5, personal: 4, ip: 3, email: 2, phone: 1 };
  candidates.sort((a, b) => priority[b.type] - priority[a.type] || a.start - b.start);
  const accepted = [];
  for (const finding of candidates) if (!accepted.some(other => finding.start < other.end && finding.end > other.start)) accepted.push(finding);
  accepted.sort((a, b) => a.start - b.start);
  return { format: validJson ? 'json' : 'text', validJson, findings: accepted.map((finding, index) => ({ id: `f${index + 1}`, ...finding, line:text.slice(0,finding.start).split('\n').length })) };
}

/** Apply reviewed source spans transactionally. Unreviewed values remain untouched. */
export function applyDecisions(input, findings, decisions = {}) {
  const text = String(input ?? '');
  const rows=structuredRows(text);
  if(rows) {
    const edits=[]; const errors=[];let appliedCount=0;
    const rowDecisions=structuredClone(decisions),aliases=new Map(),counts={};
    for(const f of findings){const d=rowDecisions[f.id];if(d?.action!=='replace'||d.replacement)continue;const kind=({email:'EMAIL',phone:'PHONE',identifier:'ID',credential:'CREDENTIAL',personal:'PERSON',ip:'IP',manual:'VALUE'})[f.type]||'VALUE';const key=kind+':'+(f.decodedValue??f.value);if(!aliases.has(key))aliases.set(key,`[${kind}_${counts[kind]=(counts[kind]||0)+1}]`);d.replacement=aliases.get(key);}

    for(const f of findings.filter(f=>decisions[f.id])) if(!rows.some(row=>f.start>=row.start&&f.end<=row.end)) errors.push(`Finding ${f.id} crosses JSON lines; review one value at a time.`);
    for(const row of rows) {
      const local=findings.filter(f=>f.start>=row.start&&f.end<=row.end).map(f=>({...f,start:f.start-row.start,end:f.end-row.start}));
      const result=applyDecisions(row.text,local,rowDecisions);errors.push(...result.errors);appliedCount+=result.appliedCount;
      edits.push({...row,replacement:result.text});
    }
    if(errors.length)return {text,validJson:false,errors,appliedCount:0};
    let output=text;for(const edit of edits.reverse())output=output.slice(0,edit.start)+edit.replacement+output.slice(edit.end);
    return {text:output,validJson:false,format:'ndjson',errors:[],appliedCount};
  }
  const originalJson = isJson(text);
  const errors = [];
  const chosen = [];
  const placeholders = new Map();
  const counters = {};
  const tokens = originalJson ? jsonScalars(text) : [];
  const fail = () => ({ text, validJson: originalJson, errors, appliedCount: 0 });
  for (const finding of findings) {
    const decision = decisions[finding.id];
    if (!decision) continue;
    if (!['keep', 'remove', 'generalize', 'replace'].includes(decision.action)) { errors.push(`Unknown action for ${finding.id}.`); continue; }
    if (!Number.isInteger(finding.start) || !Number.isInteger(finding.end) || finding.start < 0 || finding.end <= finding.start || finding.end > text.length || text.slice(finding.start, finding.end) !== finding.value) {
      errors.push(`The source changed for ${finding.id}; analyze it again.`); continue;
    }
    if (decision.action === 'keep') continue;
    let token, from, to, identity = finding.value;
    if (originalJson) {
      token = tokens.find(t => finding.start >= t.start + (t.string ? 1 : 0) && finding.end <= t.end - (t.string ? 1 : 0));
      if (!token) { errors.push(`Finding ${finding.id} crosses JSON structure or a field name; select only a value.`); continue; }
      if (token.string) {
        const boundaries = decodedBoundaries(text, token);
        from = boundaries.indexOf(finding.start); to = boundaries.indexOf(finding.end);
        if (from < 0 || to < 0) { errors.push(`Finding ${finding.id} splits a JSON escape; select the complete character.`); continue; }
        identity = token.value.slice(from, to);
      } else {
        if (finding.start !== token.start || finding.end !== token.end) { errors.push(`Finding ${finding.id} selects part of a JSON number; select the entire value.`); continue; }
        from = 0; to = String(token.value).length; identity = String(token.value);
      }
    }
    let replacement;
    if (decision.action === 'remove') replacement = '';
    else if (typeof decision.replacement === 'string' && decision.replacement.length) replacement = decision.replacement;
    else if (decision.action === 'generalize') replacement = ({ email: '[EMAIL]', phone: '[PHONE]', identifier: '[ID]', credential: '[CREDENTIAL REMOVED]', personal: '[PERSONAL DETAIL]', ip:'[NETWORK]', manual: '[GENERALIZED]' })[finding.type] || '[GENERALIZED]';
    else {
      const kind = ({ email: 'EMAIL', phone: 'PHONE', identifier: 'ID', credential: 'CREDENTIAL', personal:'PERSON', ip:'IP', manual: 'VALUE' })[finding.type] || 'VALUE';
      const key = `${kind}:${identity}`;
      if (!placeholders.has(key)) { counters[kind] = (counters[kind] || 0) + 1; placeholders.set(key, `[${kind}_${counters[kind]}]`); }
      replacement = placeholders.get(key);
    }
    chosen.push({ ...finding, token, from, to, replacement });
  }
  chosen.sort((a, b) => a.start - b.start);
  for (let i = 1; i < chosen.length; i++) if (chosen[i].start < chosen[i - 1].end) errors.push('Reviewed selections overlap; remove the overlapping selection.');
  if (errors.length) return fail();
  const edits = [];
  if (originalJson) {
    const groups = new Map();
    for (const change of chosen) {
      if (!groups.has(change.token.start)) groups.set(change.token.start, []);
      groups.get(change.token.start).push(change);
    }
    for (const group of groups.values()) {
      const token = group[0].token;
      let value = String(token.value);
      for (const change of [...group].sort((a, b) => b.from - a.from)) value = value.slice(0, change.from) + change.replacement + value.slice(change.to);
      // Removing a scalar retains its field/array position as null; strings become empty strings.
      const replacement = !token.string && group.length === 1 && group[0].replacement === '' ? 'null' : JSON.stringify(value);
      edits.push({ start: token.start, end: token.end, replacement });
    }
  } else edits.push(...chosen);
  let output = text;
  for (const edit of edits.sort((a, b) => b.start - a.start)) output = output.slice(0, edit.start) + edit.replacement + output.slice(edit.end);
  if (originalJson && !isJson(output)) { errors.push('The edit would invalidate JSON; no changes were applied.'); return fail(); }
  return { text: output, validJson: isJson(output), errors, appliedCount: chosen.length };
}
