import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import Anthropic from '@anthropic-ai/sdk';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3069;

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

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ── NEET-Authentic Question Generation Prompt ──
function buildNEETPrompt(chapters, numQuestions) {
  const chapterList = chapters.map((c, i) => `${i + 1}. ${c}`).join('\n');

  return {
    system: `You are a senior NEET UG Biology question paper setter who has designed questions for NTA.
You create questions strictly based on NCERT Class 11 and Class 12 Biology textbooks (latest edition).

RULES YOU MUST FOLLOW:
1. Every question must be traceable to a specific NCERT concept, diagram, table, or experiment.
2. Use exact NCERT terminology — e.g. "Oxysomes" not "ATP synthase knobs", "Casparian strip" not "Casparian band".
3. Difficulty: Medium to Tough. Avoid trivia. Focus on conceptual application, diagram interpretation, exception-based reasoning, and inter-topic connections.
4. Mix these NEET question patterns:
   - Standard MCQ ("Which of the following is correct/incorrect about...?")
   - Assertion-Reasoning (A and R format: Both correct and R explains A / Both correct but R doesn't explain A / A correct R wrong / A wrong R correct)
   - "How many of the following..." (count-based)
   - Match the following (Column I vs Column II, pick the correct combo)
   - Identify the incorrect/correct statement from a set
   - Diagram/scenario description ("In the given cross...", "A plant shows the following characteristics...")
5. Distractors must be plausible NCERT-level misconceptions, NOT obviously wrong.
6. For Assertion-Reasoning questions, format the question as: "Assertion (A): ... \\nReason (R): ..." and options as standard A/B/C/D with the four A-R combos.
7. Hints should reference the NCERT chapter/topic area without revealing the answer — e.g., "Revisit the section on Krebs cycle intermediates in Respiration chapter" or "Think about the exceptions table in Plant Kingdom."
8. Explanations must cite the specific NCERT concept: e.g., "As per NCERT, the correct sequence of Krebs cycle is..."

DISTRIBUTION: Spread questions roughly evenly across the provided chapters. If fewer chapters than questions, repeat but vary the topics within each chapter.`,

    user: `Generate exactly ${numQuestions} NEET UG Biology MCQ questions from these chapters:
${chapterList}

Return ONLY a valid JSON array — no markdown fences, no preamble, no trailing text.

Schema for each object:
{
  "q": "Full question text (include assertion/reason format inline if applicable)",
  "chapter": "Exact chapter name from the list above",
  "type": "standard | assertion_reasoning | match | count_based | identify_correct_incorrect",
  "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
  "answer": 0,
  "hint": "NCERT-reference based hint without revealing the answer",
  "explanation": "Detailed explanation citing NCERT concept, page area, or diagram"
}

"answer" is the 0-based index of the correct option.
Make sure every question would be considered fair game in an actual NEET UG paper.`
  };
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

    const prompt = buildNEETPrompt(chapters, numQuestions);

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8000,
      system: prompt.system,
      messages: [{ role: 'user', content: prompt.user }],
    });

    const raw = message.content
      .map((c) => c.text || '')
      .join('')
      .replace(/```json|```/g, '')
      .trim();

    const questions = JSON.parse(raw);

    // Validate structure
    const validated = questions.map((q, i) => ({
      q: q.q || `Question ${i + 1}`,
      chapter: q.chapter || 'General',
      type: q.type || 'standard',
      options: Array.isArray(q.options) && q.options.length === 4
        ? q.options
        : ['A) Option A', 'B) Option B', 'C) Option C', 'D) Option D'],
      answer: typeof q.answer === 'number' && q.answer >= 0 && q.answer <= 3 ? q.answer : 0,
      hint: q.hint || 'Revisit the relevant NCERT chapter for this topic.',
      explanation: q.explanation || 'Refer to NCERT for the detailed explanation.',
    }));

    res.json({ questions: validated });
  } catch (err) {
    console.error('Question generation error:', err.message);

    if (err.message?.includes('invalid_api_key') || err.message?.includes('authentication')) {
      return res.status(500).json({ error: 'API key not configured. Check your .env file.' });
    }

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
