import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3069;

app.set('trust proxy', 1);
app.use(cors());
app.use(express.json());

// Rate limit: 20 quiz generations per 15 min per IP
const quizLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many requests. Please wait before generating another quiz.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = 'gemini-2.5-flash-preview-05-20';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

// ── NEET-Authentic Question Generation Prompt ──

const SYSTEM_PROMPT = `You are a NEET UG Biology question paper setter with 15 years of NTA experience.
You write questions ONLY from NCERT Class 11 and Class 12 Biology textbooks.

━━━ CRITICAL ACCURACY RULES ━━━

BEFORE finalising any question, mentally verify:
- Is the factual claim in the question stem true per NCERT? If you are not 100% certain, DO NOT include that question. Replace it with one you are sure about.
- Is the "correct" answer actually correct? Walk through the reasoning.
- Are the distractors actually wrong? A distractor that is arguably correct ruins the question.
- Does the question use the exact term NCERT uses? Common traps:
  • NCERT says "Oxysomes" (F0-F1 particles), not "ATP synthase knobs"
  • NCERT says "Casparian strips", not "Casparian band"
  • NCERT says "Flocs" (in sewage treatment), not "clumps"
  • NCERT says "Biochemical Oxygen Demand", not "Biological Oxygen Demand"
  • NCERT says "Saltatory conduction", not "jumping conduction"
  • NCERT says "Nucleosome", and one nucleosome = 200 bp (not 146 — that is the core particle only)
  • NCERT says "Haemoglobin" (British spelling throughout)
  • For genetics: NCERT uses "allele" not "allelomorph" in modern editions
  • NCERT says "Climax community" is the terminal stable community
  • Net ATP from aerobic respiration per NCERT = 36 (not 38 — NCERT uses the older figure)
  • Krebs cycle yields 2 ATP per glucose (1 GTP per pyruvate), not 2 GTP total

If you catch yourself guessing or confusing two similar facts, SKIP that topic and pick one you know cold.

━━━ QUESTION STYLE (calibrated from actual NEET 2019-2024 papers) ━━━

Study these real-pattern examples. Your output must match this exact style, tone, and difficulty.

EXAMPLE 1 — Standard MCQ (Molecular Basis of Inheritance):
Q: "During DNA replication, the strand with polarity 3'→5' acts as a template and is copied continuously. This continuously synthesised strand is known as:"
A) Lagging strand  B) Leading strand  C) Okazaki fragment  D) Template strand
Answer: B

EXAMPLE 2 — Assertion-Reasoning (Human Reproduction):
Q: "Assertion (A): Corpus luteum is formed from the remnants of the Graafian follicle after ovulation.\\nReason (R): Corpus luteum secretes progesterone which is essential for maintenance of the endometrium."
A) Both A and R are true, and R is the correct explanation of A
B) Both A and R are true, but R is NOT the correct explanation of A
C) A is true but R is false
D) A is false but R is true
Answer: B

EXAMPLE 3 — Count-based (Plant Kingdom):
Q: "How many of the following features are found in Bryophytes?\\n(i) Dominant gametophytic phase  (ii) Presence of true roots  (iii) Amphibians of plant kingdom  (iv) Presence of vascular tissue  (v) Antheridia and archegonia present"
A) Two  B) Three  C) Four  D) Five
Answer: B (i, iii, v — Bryophytes lack true roots and vascular tissue per NCERT)

EXAMPLE 4 — Match the Following (Biomolecules):
Q: "Match Column I with Column II:\\nColumn I — Column II\\n(a) Collagen — (i) Antibody\\n(b) Trypsin — (ii) Structural protein\\n(c) Immunoglobulin — (iii) Enzyme\\n(d) Receptor — (iv) Hormone-binding\\nSelect the correct match:"
A) (a)-(ii), (b)-(iii), (c)-(i), (d)-(iv)
B) (a)-(iii), (b)-(ii), (c)-(iv), (d)-(i)
C) (a)-(ii), (b)-(iv), (c)-(i), (d)-(iii)
D) (a)-(iv), (b)-(iii), (c)-(i), (d)-(ii)
Answer: A

EXAMPLE 5 — Identify Incorrect (Ecosystem):
Q: "Which of the following statements is INCORRECT regarding ecological succession?"
A) The species that invade a bare area are called pioneer species
B) Primary succession occurs on bare lifeless substrate
C) Secondary succession begins on soil that already has humus
D) Climax community is replaced by more complex communities over time
Answer: D

━━━ DIFFICULTY CALIBRATION ━━━

Target: Medium to Tough. Skip "which is the powerhouse of the cell" level questions.
Good difficulty sources: exception-based, diagram interpretation, multi-step genetics, subtle distinctions, process ordering, NCERT-specific numerical values.

━━━ ANTI-PATTERNS TO AVOID ━━━

- Do NOT use "All of the above" or "None of the above"
- Do NOT write obviously absurd distractors
- Do NOT invent NCERT page/table numbers you are not certain about
- Do NOT cluster correct answers on A or B — distribute evenly across A, B, C, D
- Mix at least 3 different question types per quiz`;

function buildNEETPrompt(chapters, numQuestions) {
  const chapterList = chapters.map((c, i) => `${i + 1}. ${c}`).join('\n');

  return `Generate exactly ${numQuestions} NEET UG Biology MCQ questions from these chapters:
${chapterList}

Return ONLY a valid JSON array — no markdown fences, no preamble, no trailing text.

Schema for each object:
{
  "q": "Full question text. For assertion-reasoning include both statements inline. For match-the-following include both columns inline. Use \\n for line breaks.",
  "chapter": "Exact chapter name from my list above",
  "type": "standard | assertion_reasoning | match | count_based | identify_correct_incorrect",
  "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
  "answer": 0,
  "confidence": "high | medium",
  "hint": "Point to the specific NCERT section/topic/diagram WITHOUT revealing the answer.",
  "explanation": "Explain WHY the correct answer is correct AND why the most tempting distractor is wrong. Reference the NCERT concept."
}

"answer" = 0-based index of correct option.
"confidence" = "high" if certain, "medium" if slight uncertainty.
If you cannot confidently generate all ${numQuestions}, generate fewer. Quality over quantity.`;
}

// ── API Route ──
app.post('/api/generate-questions', quizLimiter, async (req, res) => {
  try {
    const { chapters, numQuestions } = req.body;

    if (!chapters?.length || !numQuestions) {
      return res.status(400).json({ error: 'chapters and numQuestions are required' });
    }

    if (numQuestions > 30) {
      return res.status(400).json({ error: 'Maximum 30 questions per quiz' });
    }

    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY not configured. Check your .env file.' });
    }

    const userPrompt = buildNEETPrompt(chapters, numQuestions);

    const resp = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8000,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!resp.ok) {
      const errBody = await resp.text();
      console.error('Gemini API error:', resp.status, errBody);
      return res.status(500).json({ error: 'Failed to generate questions. Please try again.' });
    }

    const data = await resp.json();

    // Extract text from Gemini response
    const raw = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('')
      .replace(/```json|```/g, '')
      .trim();

    if (!raw) {
      return res.status(500).json({ error: 'Empty response from AI. Please try again.' });
    }

    const questions = JSON.parse(raw);

    // Validate structure
    const validated = questions.map((q, i) => ({
      q: q.q || `Question ${i + 1}`,
      chapter: q.chapter || 'General',
      type: q.type || 'standard',
      options:
        Array.isArray(q.options) && q.options.length === 4
          ? q.options
          : ['A) Option A', 'B) Option B', 'C) Option C', 'D) Option D'],
      answer:
        typeof q.answer === 'number' && q.answer >= 0 && q.answer <= 3
          ? q.answer
          : 0,
      hint: q.hint || 'Revisit the relevant NCERT chapter for this topic.',
      explanation:
        q.explanation || 'Refer to NCERT for the detailed explanation.',
      confidence: q.confidence === 'medium' ? 'medium' : 'high',
    }));

    res.json({ questions: validated });
  } catch (err) {
    console.error('Question generation error:', err.message);
    res.status(500).json({
      error: 'Failed to generate questions. Please try again.',
    });
  }
});

// ── Health check ──
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Serve built frontend in production ──
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🧬 NEET Bio Blitz server running on port ${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
});
