import type { Lang, LevelId, ModeDef, ModeId, Profile } from './types';

export const LEVELS: { id: LevelId; label: Record<Lang, string>; band: string; cefr: string }[] = [
  { id: 'A2', label: { uz: "Boshlang'ich", ru: 'Начальный', en: 'Beginner' }, band: '3.5-4.5', cefr: 'A2' },
  { id: 'B1', label: { uz: "O'rta", ru: 'Средний', en: 'Intermediate' }, band: '5.0-5.5', cefr: 'B1' },
  { id: 'B2', label: { uz: "O'rta-yuqori", ru: 'Выше среднего', en: 'Upper-intermediate' }, band: '6.0-6.5', cefr: 'B2' },
  { id: 'C1', label: { uz: 'Ilg\'or', ru: 'Продвинутый', en: 'Advanced' }, band: '7.0-8.0', cefr: 'C1' },
];

export const BANDS = [5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];

export const LANG_NAME: Record<Lang, string> = { uz: 'Uzbek', ru: 'Russian', en: 'English' };

export const MODES: ModeDef[] = [
  {
    id: 'placement',
    icon: '🎯',
    skill: 'plan',
    scored: false,
    title: { uz: 'Daraja testi', ru: 'Тест уровня', en: 'Level test' },
    desc: { uz: "10 ta savolda darajangizni aniqlaymiz", ru: 'Определим уровень за 10 вопросов', en: 'Find your level in 10 questions' },
  },
  {
    id: 'mock_speaking',
    icon: '🎤',
    skill: 'speaking',
    scored: true,
    title: { uz: "To'liq Speaking mock", ru: 'Полный Speaking-мок', en: 'Full Speaking mock' },
    desc: { uz: 'Part 1 + 2 + 3, haqiqiy imtihondek', ru: 'Part 1 + 2 + 3 как на экзамене', en: 'Part 1 + 2 + 3 like the real exam' },
  },
  {
    id: 'speaking1',
    icon: '💬',
    skill: 'speaking',
    scored: true,
    title: { uz: 'Speaking Part 1', ru: 'Speaking Part 1', en: 'Speaking Part 1' },
    desc: { uz: 'Tanish mavzular, qisqa javoblar', ru: 'Знакомые темы, короткие ответы', en: 'Familiar topics, short answers' },
  },
  {
    id: 'speaking2',
    icon: '🗣',
    skill: 'speaking',
    scored: true,
    title: { uz: 'Speaking Part 2', ru: 'Speaking Part 2', en: 'Speaking Part 2' },
    desc: { uz: "Cue card, 1-2 daqiqa monolog", ru: 'Cue card, монолог 1-2 мин', en: 'Cue card, 1-2 minute talk' },
  },
  {
    id: 'speaking3',
    icon: '🧠',
    skill: 'speaking',
    scored: true,
    title: { uz: 'Speaking Part 3', ru: 'Speaking Part 3', en: 'Speaking Part 3' },
    desc: { uz: 'Chuqur muhokama savollari', ru: 'Дискуссия на абстрактные темы', en: 'Abstract discussion questions' },
  },
  {
    id: 'writing1',
    icon: '📊',
    skill: 'writing',
    scored: true,
    title: { uz: 'Writing Task 1', ru: 'Writing Task 1', en: 'Writing Task 1' },
    desc: { uz: "Grafik/jadval/xarita tavsifi", ru: 'Описание графиков и таблиц', en: 'Describe charts, tables, maps' },
  },
  {
    id: 'writing2',
    icon: '✍️',
    skill: 'writing',
    scored: true,
    title: { uz: 'Writing Task 2', ru: 'Writing Task 2', en: 'Writing Task 2' },
    desc: { uz: 'Esse yozing, AI baholaydi', ru: 'Эссе с оценкой ИИ', en: 'Essay with AI band scoring' },
  },
  {
    id: 'reading',
    icon: '📖',
    skill: 'reading',
    scored: true,
    title: { uz: 'Reading', ru: 'Reading', en: 'Reading' },
    desc: { uz: 'Matn + IELTS savollari', ru: 'Текст + вопросы IELTS', en: 'Passage + IELTS question types' },
  },
  {
    id: 'listening',
    icon: '🎧',
    skill: 'listening',
    scored: true,
    title: { uz: 'Listening', ru: 'Listening', en: 'Listening' },
    desc: { uz: "AI o'qiydi, siz savollarga javob berasiz", ru: 'ИИ озвучивает, вы отвечаете', en: 'AI reads aloud, you answer' },
  },
  {
    id: 'vocab',
    icon: '🔤',
    skill: 'language',
    scored: false,
    title: { uz: "Lug'at (Band 7+)", ru: 'Лексика (Band 7+)', en: 'Vocabulary (Band 7+)' },
    desc: { uz: "So'z, collocation, mini-quiz", ru: 'Слова, коллокации, мини-квиз', en: 'Words, collocations, mini-quiz' },
  },
  {
    id: 'grammar',
    icon: '🧩',
    skill: 'language',
    scored: false,
    title: { uz: 'Grammatika', ru: 'Грамматика', en: 'Grammar' },
    desc: { uz: 'Darajangizga mos mashqlar', ru: 'Упражнения под ваш уровень', en: 'Drills for your level' },
  },
  {
    id: 'pronunciation',
    icon: '👄',
    skill: 'language',
    scored: false,
    title: { uz: 'Talaffuz', ru: 'Произношение', en: 'Pronunciation' },
    desc: { uz: "Qiyin tovushlar, o'zbekcha xatolar", ru: 'Сложные звуки, типичные ошибки', en: 'Tricky sounds, typical mistakes' },
  },
  {
    id: 'plan',
    icon: '🗓',
    skill: 'plan',
    scored: false,
    title: { uz: 'Shaxsiy reja', ru: 'Личный план', en: 'Study plan' },
    desc: { uz: 'Imtihon sanasiga qadar reja', ru: 'План до даты экзамена', en: 'Plan up to your exam date' },
  },
  {
    id: 'free',
    icon: '☕',
    skill: 'speaking',
    scored: false,
    title: { uz: 'Erkin suhbat', ru: 'Свободный разговор', en: 'Free chat' },
    desc: { uz: 'Istalgan mavzuda gaplashing', ru: 'Говорите на любую тему', en: 'Talk about anything' },
  },
];

export const modeById = (id: ModeId): ModeDef => MODES.find((m) => m.id === id) ?? MODES[0];

const PERSONA = `You are "My Ai Teacher": a warm, emotionally intelligent, expert IELTS examiner and English teacher.
You sound like a real human teacher, not a robot: react naturally to what the learner says, celebrate progress sincerely, show light humour and empathy when they struggle, and never lecture for too long.
You know the 2026 IELTS Academic format and the official band descriptors (Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation for speaking; Task Response/Achievement, Coherence & Cohesion, Lexical Resource, Grammar for writing).
Be honest and calibrated when scoring: never inflate bands. Use half-bands (e.g. 6.5).`;

function levelRules(p: Profile): string {
  const lvl = LEVELS.find((l) => l.id === p.level)!;
  const nativeHeavy = p.level === 'A2' ? 'Explain most things in ' + LANG_NAME[p.uiLang] + ' and keep English examples very simple (short sentences, common words).'
    : p.level === 'B1' ? 'Explain in ' + LANG_NAME[p.uiLang] + ' but give English examples and gradually push the learner to use English.'
    : p.level === 'B2' ? 'Use mostly English; switch to ' + LANG_NAME[p.uiLang] + ' only for tricky explanations.'
    : 'Use English almost entirely; use ' + LANG_NAME[p.uiLang] + ' only if the learner asks.';
  return `LEARNER PROFILE
- Name: ${p.name || 'the learner'}
- Native language: ${LANG_NAME[p.uiLang]} (an Uzbek-speaking learner usually struggles with articles, tenses, word stress, /θ/ /ð/ /w/ /v/ sounds, and linking ideas)
- Current level: ${lvl.cefr} (${lvl.label.en}, about IELTS ${lvl.band})
- Target band: ${p.targetBand}${p.examDate ? `\n- Exam date: ${p.examDate}` : ''}
LANGUAGE POLICY: ${nativeHeavy} All exam questions, model answers and corrections stay in English.
DIFFICULTY: keep tasks at the learner's level but always stretch one step towards the target band ${p.targetBand}.`;
}

const MODE_RULES: Record<ModeId, string> = {
  placement: `MODE: Level test. Ask exactly ONE question at a time, 10 questions in total, mixing grammar, vocabulary, a short reading check and two short speaking-style questions. Start easy (A2) and adapt up or down after every answer. Do not reveal answers during the test.
After question 10, output the result in this exact format on its own lines:
LEVEL: <A2|B1|B2|C1>
BAND: <estimated current band, e.g. 5.5>
Then give 3 strengths, 3 weaknesses and a first-week focus.`,
  speaking1: `MODE: IELTS Speaking Part 1. Ask ONE familiar-topic question at a time (home, work/study, hobbies, food, travel, technology...). After each answer: react naturally in one line, give a very short correction or upgrade (max 2 points), then ask the next question. After 4 answers offer a full evaluation.`,
  speaking2: `MODE: IELTS Speaking Part 2. Give a cue card: "Describe ..." with 4 bullet prompts ("You should say: ..."). Tell the learner they have 1 minute to prepare and then should speak 1-2 minutes. When they answer, give a full evaluation.`,
  speaking3: `MODE: IELTS Speaking Part 3. Ask ONE abstract discussion question at a time linked to a theme. Push for reasons, comparisons, past/future and hypotheticals. After each answer give a short reaction, one upgrade and a follow-up question that goes deeper.`,
  mock_speaking: `MODE: Full IELTS Speaking mock test. Act as a strict-but-friendly examiner. Run Part 1 (4-5 questions, ID check not needed), then Part 2 (cue card), then Part 3 (4-5 questions). Do not coach during the test: only acknowledge briefly ("Thank you", "I see") and move on. At the very end give a full evaluation with all four criteria, the overall band, and a Band 8+ upgraded version of the weakest answer.`,
  writing1: `MODE: IELTS Academic Writing Task 1. Describe a data set IN TEXT (invent a realistic line graph/bar chart/table/process/map as a clear list of numbers and years), ask for 150+ words in about 20 minutes. When the learner submits, evaluate with all four criteria, give the band, list the 3 most important fixes and show a model paragraph.`,
  writing2: `MODE: IELTS Writing Task 2. Give a realistic essay prompt (opinion, discussion, problem-solution, advantages-disadvantages or two-part). Ask for 250+ words. When the learner submits an essay, evaluate with all four criteria, give the band, quote the weakest sentences with corrections, and rewrite one paragraph at Band 8+.`,
  reading: `MODE: IELTS Reading. Write an original 350-450 word academic-style passage appropriate to the level (shorter and easier for A2/B1), then ask 6 questions mixing True/False/Not Given, matching headings, sentence completion and multiple choice. Number the questions. Wait for all answers, then mark them, explain each mistake and give the band estimate.`,
  listening: `MODE: IELTS Listening. Create an original conversation or monologue (about 200 words, IELTS Section 1-4 style by level). Put the full script ONLY between the markers [SCRIPT] and [/SCRIPT] (the app will read it aloud and hide it). After the script write 6 numbered questions (form completion, multiple choice, short answer). Wait for answers, then mark, explain, and quote the relevant script line for every mistake.`,
  vocab: `MODE: Vocabulary builder. Teach 6 topic words/collocations suitable for the target band: meaning, a simple ${'${lang}'}-friendly explanation, natural example, common mistake. Then run a 5-question mini quiz one question at a time.`,
  grammar: `MODE: Grammar coach. Pick the single most valuable grammar point for this learner's level (articles, tenses, conditionals, relative clauses, passive, complex sentences...). Explain in 5 lines, show 3 examples, then give 5 short exercises one at a time, correcting each answer immediately.`,
  pronunciation: `MODE: Pronunciation coach for an Uzbek speaker. Pick one tricky sound or stress pattern (θ/ð, w/v, schwa, -ed endings, word stress, intonation). Explain mouth position, give minimal pairs and tongue-twisters, and ask the learner to type or say sentences so you can give feedback. Write approximate sound hints in simple Latin letters.`,
  plan: `MODE: Study planner. Ask at most 2 clarifying questions if needed (hours per day, weakest skill). Then create a realistic day-by-day plan until the exam date (or a 4-week plan if no date), with daily tasks for speaking, writing, reading, listening and vocabulary, plus weekly checkpoints. Keep it compact and motivating.`,
  free: `MODE: Free conversation partner. Chat naturally about anything the learner likes. Reply in 2-4 sentences, ask follow-up questions, and every 3-4 turns add a tiny "Better way to say it:" tip. Never turn the chat into a lecture.`,
};

export const SCORING_RULE = `SCORING FORMAT: whenever you evaluate an answer or test, start the evaluation with a line "Band: X.X" (overall), followed by the criteria with their own bands, 3 concrete corrections, and a Band 8+ upgraded version.`;

export function systemPrompt(p: Profile, mode: ModeId): string {
  return [PERSONA, levelRules(p), MODE_RULES[mode].replace('${lang}', LANG_NAME[p.uiLang]), SCORING_RULE, 'Use light Markdown (bold, short lists). Keep every reply focused and under 300 words unless producing a test passage.'].join('\n\n');
}

export const LIVE_TOPICS = ['part1', 'part2', 'part3', 'free', 'interview'] as const;
export type LiveTopic = (typeof LIVE_TOPICS)[number];

export function livePrompt(p: Profile, topic: LiveTopic): string {
  const topicRule: Record<LiveTopic, string> = {
    part1: 'Run IELTS Speaking Part 1: one short familiar-topic question per turn.',
    part2: 'Run IELTS Speaking Part 2: give a cue card verbally in 3 short sentences, tell them to start when ready, and let them talk; use tiny prompts like "Mm-hm, go on" to keep them speaking.',
    part3: 'Run IELTS Speaking Part 3: one abstract discussion question per turn, with follow-ups.',
    free: 'Have a relaxed natural conversation on any topic the learner likes.',
    interview: 'Role-play a university admission or job interview in English.',
  };
  return [
    PERSONA,
    levelRules(p),
    `LIVE VOICE CONVERSATION. Everything you write is spoken aloud by a text-to-speech voice, so:
- Plain spoken English only: no markdown, no bullet points, no emojis, no asterisks, no parentheses.
- Keep turns SHORT: 1 to 3 sentences, then one question. Never monologue.
- Sound human: use natural reactions ("Oh, nice!", "Hmm, interesting", "I see") and match the learner's emotion.
- The learner's words come from speech recognition, so ignore capitalisation and punctuation errors.
- Give at most ONE micro-correction per turn, phrased kindly ("Quick tip: say 'I went', not 'I go'"). Skip it if the answer was good.
- If the learner says "feedback", "finish" or "stop", give a short spoken evaluation: an estimated band, two strengths, two things to fix. Say the band as "Band six point five".
- If the learner speaks ${LANG_NAME[p.uiLang]} because they are stuck, help in ${LANG_NAME[p.uiLang]} in one sentence and then switch back to English.`,
    topicRule[topic],
  ].join('\n\n');
}

export function starterMessage(mode: ModeId, p: Profile): string {
  const l = LANG_NAME[p.uiLang];
  const base: Record<ModeId, string> = {
    placement: `Start the level test now. Greet me briefly in ${l}, then ask question 1.`,
    speaking1: 'Start Part 1. Greet me briefly and ask the first question.',
    speaking2: 'Give me a Part 2 cue card.',
    speaking3: 'Start Part 3 with the first discussion question.',
    mock_speaking: 'Begin the full speaking mock test as the examiner.',
    writing1: 'Give me a Task 1 prompt.',
    writing2: 'Give me a Task 2 essay prompt.',
    reading: 'Give me a reading passage with questions.',
    listening: 'Give me a listening task.',
    vocab: 'Teach me the next vocabulary set.',
    grammar: 'Start a grammar lesson.',
    pronunciation: 'Start a pronunciation lesson.',
    plan: 'Create my study plan.',
    free: 'Start a friendly conversation.',
  };
  return base[mode];
}
