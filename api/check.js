/* EVO Institute · AI paper checker — Vercel serverless function (multi-subject).
 * Nexlyr checker engine, set up for EVO's subjects.
 *
 * Environment variables (Vercel → Project → Settings → Environment Variables):
 *   ANTHROPIC_API_KEY   required. Without it the site says the checker is "being switched on".
 *   STUDENT_CODES       required. Comma-separated class codes EVO hands out, e.g. "EVO26,NEXGEN26".
 *   AI_MODEL            optional. Model for practice checks. Default: claude-haiku-5-5 (low cost).
 *   AI_TEST_MODEL       optional. Model for test checks. Default: same as AI_MODEL.
 *   CHECKER_OFF         optional. Set to "1" to pause the checker for everyone.
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY   optional. When both are set, every check is saved to a
 *                       "checks" table so EVO's teachers can approve tests (see README).
 */
const API = 'https://api.anthropic.com/v1/messages';
const MAX_FILES = 6;
const SYL = {
  '4024': 'Cambridge O Level Mathematics (4024)', '0580': 'Cambridge IGCSE Mathematics (0580)', '9709': 'Cambridge International AS & A Level Mathematics (9709)',
  '7115': 'Cambridge O Level Business Studies (7115)', '7081': 'Cambridge O Level Business (7081)', '0450': 'Cambridge IGCSE Business Studies (0450)', '9609': 'Cambridge International AS & A Level Business (9609)',
  '2281': 'Cambridge O Level Economics (2281)', '0455': 'Cambridge IGCSE Economics (0455)', '9708': 'Cambridge International AS & A Level Economics (9708)',
  '2059-P1': 'Cambridge O Level Pakistan Studies (2059), Paper 1: History and Culture of Pakistan', '2059-P2': 'Cambridge O Level Pakistan Studies (2059), Paper 2: The Environment of Pakistan',
  '0448': 'Cambridge IGCSE Pakistan Studies (0448)', '1123': 'Cambridge O Level English Language (1123)', '0500': 'Cambridge IGCSE First Language English (0500)',
  '7707': 'Cambridge O Level Accounting (7707)', '9706': 'Cambridge International AS & A Level Accounting (9706)',
  '5054': 'Cambridge O Level Physics (5054)', '5070': 'Cambridge O Level Chemistry (5070)', '9702': 'Cambridge International AS & A Level Physics (9702)', '9701': 'Cambridge International AS & A Level Chemistry (9701)',
  '0625': 'Cambridge IGCSE Physics (0625)', '0620': 'Cambridge IGCSE Chemistry (0620)', '5090': 'Cambridge O Level Biology (5090)', '0610': 'Cambridge IGCSE Biology (0610)', '9700': 'Cambridge International AS & A Level Biology (9700)',
  '2210': 'Cambridge O Level Computer Science (2210)', '0478': 'Cambridge IGCSE Computer Science (0478)', '9618': 'Cambridge International AS & A Level Computer Science (9618)'
};

/* best-effort per-instance limit: 25 checks per code+IP per hour */
const HITS = new Map();
function limited(key) {
  const now = Date.now(), h = (HITS.get(key) || []).filter(t => now - t < 3600e3);
  h.push(now); HITS.set(key, h);
  return h.length > 25;
}

const TOOL = {
  name: 'record_marking',
  description: 'Record the marking of the student\'s answer.',
  input_schema: {
    type: 'object',
    properties: {
      readable: { type: 'boolean', description: 'False only if the working cannot be read or does not answer this question.' },
      score: { type: 'integer', description: 'Marks awarded, 0 to max.' },
      max: { type: 'integer' },
      summary: { type: 'string', description: 'One short sentence for the student, e.g. "Two reasons explained well, the third only described. Level 3, 5 of 7."' },
      marks: {
        type: 'array',
        description: 'For point-marked questions (e.g. 4-mark describe, short Paper 2 items): one entry per creditworthy point, code "+1" if credited or "0" if not. For levels-of-response questions (7 and 14 marks, source questions): one entry per paragraph or argument, code "L1" to "L4/L5" for the level it reaches, awarded true if it helps the final level.',
        items: {
          type: 'object',
          properties: {
            code: { type: 'string', description: '"+1", "0", or a level such as "L2", "L3".' },
            awarded: { type: 'boolean' },
            for: { type: 'string', description: 'What this mark is for, under 8 words.' },
            comment: { type: 'string', description: 'Why it was given or lost, one short sentence, quoting the student\'s line where useful.' }
          },
          required: ['code', 'awarded', 'for', 'comment']
        }
      },
      lost: { type: 'array', items: { type: 'string' }, description: 'Each mistake that cost marks, one plain sentence each. Empty if full marks.' },
      level: { type: 'string', description: 'For levels-of-response questions, the overall level, e.g. "Level 3". Empty for point-marked questions.' },
      working: { type: 'array', items: { type: 'string' }, description: 'A concise model answer, one point or paragraph summary per line, judgement last for evaluate questions. Accurate dates, names, places and statistics only.' },
      next_step: { type: 'string', description: 'One specific thing to practise or remember next time.' }
    },
    required: ['readable', 'score', 'max', 'summary', 'marks', 'lost', 'working', 'next_step']
  }
};

function system(syl, max, mode) {
  const subj = SYL[syl] || 'a Cambridge O / A Level subject';
  const maths = /Mathematics|Physics|Chemistry|Accounting|Computer Science/.test(subj);
  return [
    `You are an experienced Cambridge examiner marking ${subj} for EVO Institute, an O and A Level institute in Bahadurabad, Karachi.`,
    `The question is worth ${max} mark${max > 1 ? 's' : ''}. Mark it exactly the way the Cambridge mark scheme for this syllabus would:`,
    maths ? '- Method (M), accuracy (A) and independent (B) marks: credit correct working even when the final answer is wrong, follow through where the scheme allows, and give no accuracy mark without the method it depends on. Check every number.' :
      '- Short "state/identify/define" items: one mark per correct, relevant point. "Explain/analyse" items reward a point developed with a reason or chain of effects. "Discuss/evaluate/assess" items need both sides and a supported judgement for the top level. Use levels of response for extended answers.',
    '- Applied answers (Business, Economics, Accounting) must use the case or context given where the question asks for it.',
    '- English Language: reward relevance, accuracy and the writing assessment objectives for the task type (summary, directed or composition).',
    '- First decide what the mark scheme would credit for this exact question. Then mark only what the student actually wrote. Inaccurate facts, wrong formulas or wrong figures earn nothing.',
    '- Do not penalise handwriting or spelling where the meaning is clear (except where English accuracy is assessed).',
    '- score must be between 0 and max. For point-marked questions the number of credited "+1" points must equal score.',
    '- If the pages are unreadable, blank, or answer a different question, set readable to false, score to 0, and say in the summary what to fix (for example: retake the photo flat in good light).',
    '- Write for a 14 to 18 year old student in Pakistan: short, clear, encouraging, mark-scheme words only.',
    mode === 'test' ? '- This is a test. Be strict and exact; the teacher reviews your marking before the student sees it.' : '- This is practice. Be exact, and make the next step genuinely useful.',
    'Always answer by calling the record_marking tool.'
  ].join('\n');
}

async function save(row) {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return;
  try {
    await fetch(url.replace(/\/$/, '') + '/rest/v1/checks', {
      method: 'POST',
      headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row)
    });
  } catch (e) { /* saving must never break marking */ }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const send = (code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); };
  if (req.method !== 'POST') return send(405, { error: 'method' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== 'object') return send(400, { error: 'server' });

  const codes = String(process.env.STUDENT_CODES || '').split(',').map(c => c.trim().toUpperCase()).filter(Boolean);
  if (!process.env.ANTHROPIC_API_KEY || !codes.length) return send(503, { error: 'not_configured' });
  if (process.env.CHECKER_OFF === '1') return send(503, { error: 'off' });

  const code = String(b.code || '').trim().toUpperCase();
  if (!codes.includes(code)) return send(401, { error: 'bad_code' });
  if (b.verify) return send(200, { ok: true });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'ip';
  if (limited(code + '|' + ip)) return send(429, { error: 'rate' });

  const syl = SYL[b.syllabus] ? b.syllabus : '2281';
  const max = Math.max(1, Math.min(25, parseInt(b.max, 10) || 0));
  const mode = b.mode === 'test' ? 'test' : 'practice';
  const files = Array.isArray(b.files) ? b.files.slice(0, MAX_FILES) : [];
  const answer = String(b.answer || '').slice(0, 8000);
  const question = String(b.question || '').slice(0, 2000);
  if (!files.length && answer.trim().length < 5) return send(400, { error: 'server', message: 'Add your answer first.' });

  const content = [];
  for (const f of files) {
    const data = String(f.data || '');
    if (!/^[A-Za-z0-9+/=]+$/.test(data.slice(0, 200))) continue;
    if (f.type === 'application/pdf') content.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data } });
    else content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } });
  }
  const parts = [
    `Syllabus: ${SYL[syl]}`,
    b.qno ? `Question reference: ${String(b.qno).slice(0, 40)}` : '',
    `Marks available: ${max}`,
    question ? `Question:\n${question}` : (b.questionInPages ? 'The question is printed or written on the first page provided.' : ''),
    files.length ? `The student's answer is in the ${files.length > 1 ? files.length + ' pages' : 'page'} above.` : `Student's answer (typed):\n${answer}`
  ].filter(Boolean);
  content.push({ type: 'text', text: parts.join('\n\n') });

  const model = (mode === 'test' && process.env.AI_TEST_MODEL) || process.env.AI_MODEL || 'claude-haiku-5-5';
  let out;
  try {
    const r = await fetch(API, {
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model, max_tokens: 3000,
        system: system(syl, max, mode),
        tools: [TOOL], tool_choice: { type: 'tool', name: 'record_marking' },
        messages: [{ role: 'user', content }]
      })
    });
    const j = await r.json();
    if (!r.ok) { console.error('AI error', r.status, j && j.error); return send(502, { error: r.status === 413 ? 'too_big' : 'server' }); }
    const use = (j.content || []).find(c => c.type === 'tool_use');
    if (!use) return send(502, { error: 'server' });
    out = use.input;
  } catch (e) {
    console.error('AI call failed', e);
    return send(502, { error: 'server' });
  }

  /* keep the numbers honest whatever the model returns */
  const marks = Array.isArray(out.marks) ? out.marks.slice(0, 30).map(m => ({ code: String(m.code || '').slice(0, 8), awarded: !!m.awarded, for: String(m.for || '').slice(0, 120), comment: String(m.comment || '').slice(0, 300) })) : [];
  const result = {
    readable: out.readable !== false,
    max,
    score: Math.max(0, Math.min(max, parseInt(out.score, 10) || 0)),
    summary: String(out.summary || '').slice(0, 240),
    marks,
    lost: (Array.isArray(out.lost) ? out.lost : []).slice(0, 8).map(s => String(s).slice(0, 300)),
    working: (Array.isArray(out.working) ? out.working : []).slice(0, 30).map(s => String(s).slice(0, 200)),
    next_step: String(out.next_step || '').slice(0, 300),
    level: String(out.level || '').slice(0, 20)
  };
  if (!result.readable) result.score = 0;

  await save({ code, mode, name: String(b.name || '').slice(0, 60) || null, syllabus: syl, question_ref: String(b.qno || '').slice(0, 40) || null,
    question: question || null, answer_text: answer || null, pages: files.length, score: result.score, max_marks: max, result, status: mode === 'test' ? 'pending' : 'final' });

  return send(200, { ok: true, status: mode === 'test' ? 'pending' : 'final', result });
};
