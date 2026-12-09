import type { Lang } from './types';

const T = {
  // tabs
  home: { uz: 'Bosh', ru: 'Главная', en: 'Home' },
  practice: { uz: 'Mashq', ru: 'Практика', en: 'Practice' },
  live: { uz: 'Live', ru: 'Live', en: 'Live' },
  progress: { uz: 'Natija', ru: 'Прогресс', en: 'Progress' },
  settings: { uz: 'Sozlama', ru: 'Настройки', en: 'Settings' },
  // onboarding
  welcome: { uz: 'My Ai Teacher', ru: 'My Ai Teacher', en: 'My Ai Teacher' },
  welcomeSub: {
    uz: "Shaxsiy AI IELTS ustozingiz. Darajangizni tanlang, men sizga moslashaman.",
    ru: 'Ваш личный ИИ-учитель IELTS. Выберите уровень, и я подстроюсь.',
    en: 'Your personal AI IELTS teacher. Pick your level and I will adapt.',
  },
  yourName: { uz: 'Ismingiz', ru: 'Ваше имя', en: 'Your name' },
  explainIn: { uz: 'Tushuntirish tili', ru: 'Язык объяснений', en: 'Explanation language' },
  yourLevel: { uz: 'Hozirgi darajangiz', ru: 'Ваш уровень', en: 'Your current level' },
  targetBand: { uz: 'Maqsad band', ru: 'Целевой band', en: 'Target band' },
  examDate: { uz: 'Imtihon sanasi (ixtiyoriy)', ru: 'Дата экзамена (необязательно)', en: 'Exam date (optional)' },
  start: { uz: 'Boshlash', ru: 'Начать', en: 'Get started' },
  notSure: { uz: 'Darajamni bilmayman: test topshiraman', ru: 'Не знаю уровень: пройду тест', en: "I don't know my level: take the test" },
  // home
  hello: { uz: 'Salom', ru: 'Привет', en: 'Hello' },
  continue: { uz: "Bugungi mashq", ru: 'Сегодняшняя практика', en: "Today's practice" },
  noKeyTitle: { uz: 'AI kalit kerak', ru: 'Нужен ключ ИИ', en: 'AI key needed' },
  noKeyBody: {
    uz: "Sozlamalar → AI kalitlar bo'limida NVIDIA, Experiential Labs, Gemini yoki boshqa kalitni qo'shing.",
    ru: 'Добавьте ключ NVIDIA, Experiential Labs, Gemini или другой в Настройки → Ключи ИИ.',
    en: 'Add an NVIDIA, Experiential Labs, Gemini or other key in Settings → AI keys.',
  },
  openSettings: { uz: 'Sozlamalarni ochish', ru: 'Открыть настройки', en: 'Open settings' },
  daysLeft: { uz: 'kun qoldi', ru: 'дн. до экзамена', en: 'days to exam' },
  // chat
  typeAnswer: { uz: 'Javobingiz...', ru: 'Ваш ответ...', en: 'Your answer...' },
  next: { uz: 'Keyingi', ru: 'Дальше', en: 'Next' },
  evaluate: { uz: 'Baholash', ru: 'Оценить', en: 'Evaluate' },
  explainMore: { uz: 'Tushuntir', ru: 'Объясни', en: 'Explain' },
  modelAnswer: { uz: 'Namuna javob', ru: 'Образец', en: 'Model answer' },
  voice: { uz: 'Ovoz', ru: 'Голос', en: 'Voice' },
  showScript: { uz: 'Matnni ko\'rsatish', ru: 'Показать текст', en: 'Show transcript' },
  hideScript: { uz: 'Matnni yashirish', ru: 'Скрыть текст', en: 'Hide transcript' },
  playAudio: { uz: 'Audioni tinglash', ru: 'Слушать аудио', en: 'Play audio' },
  prep: { uz: 'Tayyorlanish', ru: 'Подготовка', en: 'Prep' },
  speakTimer: { uz: 'Gapirish', ru: 'Речь', en: 'Speak' },
  // live
  liveTitle: { uz: 'Real-time Speaking', ru: 'Speaking в реальном времени', en: 'Real-time Speaking' },
  liveSub: {
    uz: "Mikrofon yoqiladi, siz gapirasiz, ustoz darhol ovozda javob beradi.",
    ru: 'Говорите в микрофон, учитель отвечает голосом сразу.',
    en: 'Talk into the mic and the teacher answers by voice right away.',
  },
  tapToStart: { uz: 'Boshlash uchun bosing', ru: 'Нажмите, чтобы начать', en: 'Tap to start' },
  listening: { uz: 'Eshityapman...', ru: 'Слушаю...', en: 'Listening...' },
  thinking: { uz: "O'ylayapman...", ru: 'Думаю...', en: 'Thinking...' },
  speaking: { uz: 'Gapiryapman...', ru: 'Говорю...', en: 'Speaking...' },
  interrupt: { uz: "To'xtatish", ru: 'Прервать', en: 'Interrupt' },
  endFeedback: { uz: 'Tugatish va baho', ru: 'Закончить и оценка', en: 'Finish & feedback' },
  stop: { uz: 'Stop', ru: 'Стоп', en: 'Stop' },
  micDenied: {
    uz: "Mikrofon yoki nutqni tanish ruxsati yo'q. Telefon sozlamalaridan yoqing.",
    ru: 'Нет доступа к микрофону или распознаванию речи. Включите в настройках телефона.',
    en: 'Microphone or speech recognition permission denied. Enable it in phone settings.',
  },
  // progress
  avgBand: { uz: "O'rtacha band", ru: 'Средний band', en: 'Average band' },
  sessions: { uz: 'Mashqlar', ru: 'Сессий', en: 'Sessions' },
  noHistory: {
    uz: "Hali natija yo'q. Baholanadigan mashqni bajaring.",
    ru: 'Пока нет результатов. Пройдите оцениваемое задание.',
    en: 'No results yet. Complete a scored practice.',
  },
  // settings
  aiKeys: { uz: 'AI kalitlar', ru: 'Ключи ИИ', en: 'AI keys' },
  addProvider: { uz: "Provayder qo'shish", ru: 'Добавить провайдера', en: 'Add provider' },
  baseUrl: { uz: 'Base URL', ru: 'Base URL', en: 'Base URL' },
  apiKey: { uz: 'API kalit', ru: 'API ключ', en: 'API key' },
  model: { uz: 'Model', ru: 'Модель', en: 'Model' },
  save: { uz: 'Saqlash', ru: 'Сохранить', en: 'Save' },
  test: { uz: 'Tekshirish', ru: 'Проверить', en: 'Test' },
  delete: { uz: "O'chirish", ru: 'Удалить', en: 'Delete' },
  fetchModels: { uz: 'Modellar ro\'yxati', ru: 'Список моделей', en: 'Load models' },
  activeNow: { uz: 'Faol', ru: 'Активен', en: 'Active' },
  makeActive: { uz: 'Faol qilish', ru: 'Сделать активным', en: 'Make active' },
  keysLocal: {
    uz: 'Kalitlar faqat shu telefonda, shifrlangan xotirada saqlanadi.',
    ru: 'Ключи хранятся только на этом телефоне, в защищённом хранилище.',
    en: 'Keys are stored only on this phone, in encrypted storage.',
  },
  voiceSettings: { uz: 'Ovoz sozlamalari', ru: 'Настройки голоса', en: 'Voice settings' },
  deviceVoice: { uz: 'Telefon ovozi', ru: 'Голос телефона', en: 'Phone voice' },
  nvidiaVoice: { uz: 'NVIDIA Magpie (tabiiy)', ru: 'NVIDIA Magpie (естественный)', en: 'NVIDIA Magpie (natural)' },
  profile: { uz: 'Profil', ru: 'Профиль', en: 'Profile' },
  reset: { uz: "Hammasini o'chirish", ru: 'Сбросить всё', en: 'Reset everything' },
  ok: { uz: 'Ishlayapti', ru: 'Работает', en: 'Works' },
  error: { uz: 'Xatolik', ru: 'Ошибка', en: 'Error' },
  back: { uz: 'Orqaga', ru: 'Назад', en: 'Back' },
  quickSetup: { uz: 'Tezkor ulash', ru: 'Быстрое подключение', en: 'Quick connect' },
} as const;

export type TKey = keyof typeof T;
export const t = (lang: Lang, key: TKey): string => T[key][lang];
