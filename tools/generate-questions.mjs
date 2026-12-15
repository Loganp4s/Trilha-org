// Gera questions.js (banco de questões autorais da Trilha) a partir dos módulos em tools/banks/.
// Uso: node tools/generate-questions.mjs
import { writeFileSync } from 'node:fs';
import portugues from './banks/portugues.mjs';
import exatas from './banks/exatas.mjs';
import direito from './banks/direito.mjs';
import informaticaGerais from './banks/informatica-gerais.mjs';
import cargos from './banks/cargos.mjs';

// RNG determinístico (mulberry32) para o banco ser reproduzível.
let seed = 20261215;
function rng() {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const int = (min, max) => min + Math.floor(rng() * (max - min + 1));
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const sample = (arr, n) => shuffle(arr).slice(0, n);

const h = {
  rng, int, pick, shuffle, sample,
  q({ subject, statement, correct, wrongs, explanation, level, difficulty }) {
    return { subject, statement, correct: String(correct), wrongs: wrongs.map(String), explanation, level, difficulty };
  },
};

const raw = [
  ...portugues(h),
  ...exatas(h),
  ...direito(h),
  ...informaticaGerais(h),
  ...cargos(h),
];

// Validação e deduplicação por enunciado normalizado.
const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim(); // mantém acentos: 'à' e 'a' são alternativas distintas
const seen = new Set();
const valid = [];
const problems = [];
for (const q of raw) {
  const key = norm(q.statement);
  if (seen.has(key)) continue;
  const options = [q.correct, ...q.wrongs];
  if (options.length !== 5) { problems.push(['options!=5', q.statement]); continue; }
  if (new Set(options.map(norm)).size !== 5) { problems.push(['options duplicadas', q.statement]); continue; }
  if (!q.explanation || q.explanation.length < 15) { problems.push(['explicação curta', q.statement]); continue; }
  if (!['Ensino Médio', 'Ensino Superior'].includes(q.level)) { problems.push(['level inválido', q.statement]); continue; }
  seen.add(key);
  valid.push(q);
}

// Cotas por matéria e nível: 5.000 da base comum + 1.440 específicas por cargo = 6.440.
const QUOTAS = {
  'Língua Portuguesa': 800,
  'Matemática': 800,
  'Raciocínio Lógico': 600,
  'Informática': 600,
  'Noções de Direito Constitucional': 550,
  'Noções de Direito Administrativo': 550,
  'Ética e Administração Pública': 400,
  'Conhecimentos Gerais': 400,
  'Ética e Cidadania': 300,
  // Específicas por cargo: 120 por matéria (1.440 no total).
  'Pedagogia': 120,
  'Legislação Educacional': 120,
  'Nutrição e Segurança Alimentar': 120,
  'Higiene e Manipulação de Alimentos': 120,
  'Legislação de Trânsito': 120,
  'Segurança Pública e Direitos Humanos': 120,
  'Redação Oficial': 120,
  'Arquivologia e Atendimento ao Público': 120,
  'SUS e Saúde Coletiva': 120,
  'Epidemiologia Básica': 120,
  'Segurança do Trabalho': 120,
  'Limpeza e Conservação': 120,
};
const selected = [];
for (const [subject, quota] of Object.entries(QUOTAS)) {
  for (const level of ['Ensino Médio', 'Ensino Superior']) {
    const pool = shuffle(valid.filter((q) => q.subject === subject && q.level === level));
    const need = quota / 2;
    if (pool.length < need) {
      console.error(`FALTAM questões: ${subject} / ${level}: tem ${pool.length}, precisa ${need}`);
      process.exitCode = 1;
    }
    selected.push(...pool.slice(0, need));
  }
}
if (process.exitCode) process.exit(1);

// Intercala matérias (round-robin) para os simulados completos virem equilibrados.
const bySubject = {};
for (const q of selected) (bySubject[q.subject] ||= []).push(q);
const subjects = Object.keys(bySubject);
const interleaved = [];
let added = true;
while (added) {
  added = false;
  for (const s of subjects) {
    if (bySubject[s].length) { interleaved.push(bySubject[s].shift()); added = true; }
  }
}

const bank = interleaved.map((q, i) => {
  const options = shuffle([q.correct, ...q.wrongs]);
  return {
    id: `q-${i + 1}`,
    subject: q.subject,
    statement: q.statement,
    options,
    answer: options.indexOf(q.correct),
    explanation: q.explanation,
    difficulty: q.difficulty || 'Intermediária',
    level: q.level,
    origin: 'Questão autoral · conteúdo recorrente em concursos',
    sourceType: 'autoral',
    source: { board: null, year: null, contest: null, position: null, questionNumber: null, officialUrl: null },
  };
});

// Banco dividido em arquivos de 1.000 questões (carregamento e publicação mais leves).
for (let part = 0; part < Math.ceil(bank.length / 1000); part++) {
  const slice = bank.slice(part * 1000, (part + 1) * 1000);
  writeFileSync(new URL(`../questions-${part + 1}.js`, import.meta.url),
    'window.QUESTION_BANK=(window.QUESTION_BANK||[]).concat(' + JSON.stringify(slice) + ');\n');
}

const count = (fn) => bank.filter(fn).length;
console.log('total', bank.length);
for (const s of subjects) console.log(s, count((q) => q.subject === s));
for (const l of ['Ensino Médio', 'Ensino Superior']) console.log(l, count((q) => q.level === l));
console.log('descartadas na validação', problems.length);
if (problems.length) console.log(problems.slice(0, 10));
