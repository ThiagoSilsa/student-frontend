#!/usr/bin/env node
/**
 * Gerador da amostra de conteúdo da demonstração (ADR 0002, decisão 5).
 *
 * Lê o simulador antigo (questões, resumos, mapas, quizzes e editais), escolhe
 * a amostra de forma determinística e grava os JSON em
 * `src/shared/mocks/seed/`. A correspondência entre os ids antigos e os novos
 * fica em `scripts/mock-seed/id-map.json`, fora do bundle.
 *
 * Como rodar, a partir da raiz do student-frontend:
 *
 *   node scripts/mock-seed/build-mock-seed.mjs <caminho do old-project/entregas/simulador>
 *
 * Os flashcards vêm do `baralhos.apkg`, dois níveis acima do simulador (ou do
 * caminho em `--apkg <arquivo>`). Ler o .apkg pede `python3` (zip com SQLite).
 *
 * Rodar duas vezes produz arquivos idênticos: nada aqui usa data, sorteio ou a
 * ordem de um `Object.keys` que dependa de quem escreveu o arquivo antes.
 */
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const OUT_DIR = path.join(ROOT, 'src/shared/mocks/seed')
const ID_MAP_FILE = path.join(ROOT, 'scripts/mock-seed/id-map.json')

/** Namespace fixo do UUID v5 da amostra. Mudar troca todos os ids. */
const NAMESPACE = '6f1d2c8e-3b4a-5c6d-8e7f-9a0b1c2d3e4f'

/** Primeiro código público de questão (regras de cursos e recorte, §6.1). */
const FIRST_QUESTION_CODE = 100001

/**
 * Disciplinas que não seguem a seção do edital (regras de cursos e recorte,
 * §4.3; decisão D22 do plano): Penal e Processual Penal separados, e a
 * Legislação da Guarda com o SUSP e o Estatuto Geral das Guardas Municipais.
 */
const DISCIPLINE_OVERRIDES = {
  disciplines: {
    penal: { name: 'Direito Penal', shortName: 'Penal' },
    'processual-penal': { name: 'Direito Processual Penal', shortName: 'Processual Penal' },
    'legislacao-guarda': { name: 'Legislação da Guarda', shortName: 'Legislação da Guarda' },
  },
  topics: {
    CP13: 'penal',
    CP155: 'penal',
    CPP4: 'processual-penal',
    13675: 'legislacao-guarda',
    13022: 'legislacao-guarda',
  },
}

/**
 * Assuntos (blocos do simulador) que entram na amostra, por disciplina
 * canônica. Escolhidos para cobrir as seções dos dois editais, ter questões nos
 * dois cursos e questões de prova anterior.
 */
const SAMPLE_TOPICS = [
  'PT1',
  'PT6',
  'PT8',
  'MRPR',
  'RL1',
  'RL4',
  'ATOS',
  'PODER',
  'CF37',
  'CF1',
  'CF5',
  'CF144',
  '13675',
  'INF3',
  'INF4',
  '9455',
  'FORCA',
  'CP13',
  'CP155',
  'CPP4',
  '13022',
  '13869',
  '10826',
  '1625',
]

/**
 * Questões que cobram mais de um assunto (regras de cursos e recorte, §4.4 e
 * §7.5; decisão D35 do plano). O simulador antigo dá um assunto só a cada
 * questão; estas quatro, de Português, cobram também o assunto listado aqui (o
 * comentário de cada uma trata dos dois). Id antigo → os assuntos a mais, como
 * [bloco, subassunto], depois do principal. A questão precisa estar na amostra
 * e o assunto a mais nos editais de todos os cursos dela: senão o gerador para.
 */
const EXTRA_TOPICS = {
  // "à medida que" no lugar de "conforme": crase e o sentido da locução.
  'EPT8-007': [['PT1', 'Compreensão e interpretação']],
  // "Dadas as condições do mar": concordância e a reescrita que muda o sentido.
  'EPT6-075': [['PT1', 'Compreensão e interpretação']],
  // "mandou-os entrar": o infinitivo e o pronome átono.
  'EPT6-011': [['PT8', 'Colocação pronominal']],
  // A concordância com o pronome de tratamento, pelo Manual de Redação.
  'EMRPR-107': [['PT6', 'Concordância verbal']],
}

/** Questões por assunto e por dificuldade; sobra para completar com reais. */
const QUESTIONS_PER_DIFFICULTY = 4
const EXTRA_PAST_EXAM_PER_TOPIC = 1

/** Resumos: o primeiro de cada assunto, e o segundo dos primeiros até chegar a 30. */
const SUMMARY_TARGET = 30

/** Flashcards por assunto mapeado. */
const FLASHCARDS_PER_TOPIC = 11

/**
 * Campos de questão que pedem tela própria (planilha, figura...): ficam fora da
 * amostra. `verificacao` não entra: é só a conferência da resposta de lógica.
 */
const SPECIAL_QUESTION_FIELDS = [
  'planilha',
  'formulas',
  'tabela',
  'documento',
  'figura',
  'conceito',
]

const DIFFICULTY = { fácil: 'easy', média: 'medium', difícil: 'hard' }

/**
 * O curso livre da demonstração (regras de cursos e recorte, §7.1): sem
 * concurso e sem quiz, para mostrar o menu sem Quiz.
 */
const FREE_COURSE = {
  key: 'livre-rl-inf',
  name: 'Raciocínio Lógico e Informática',
  shortName: 'RL e Informática',
  totalQuestions: 20,
  durationMinutes: 60,
  alternatives: 5,
  sections: [
    {
      key: 'raciocinio',
      name: 'Raciocínio Lógico-Matemático',
      shortName: 'Raciocínio Lógico',
      examQuestions: 10,
      weight: 1,
      topics: ['RL1', 'RL4'],
    },
    {
      key: 'informatica',
      name: 'Noções de Informática',
      shortName: 'Informática',
      examQuestions: 10,
      weight: 1,
      topics: ['INF3', 'INF4'],
    },
  ],
}

/** Nome curto do curso no seletor. */
const COURSE_NAMES = {
  angra: { name: 'GCM de Angra dos Reis', shortName: 'GCM Angra' },
  sg: { name: 'GM de São Gonçalo', shortName: 'GM São Gonçalo' },
}

/**
 * Dados do concurso e cronograma de cada edital (regras de cursos e recorte,
 * §2.4 e §7.6; decisões D53 e D54 do plano). Tirados dos editais que estão no
 * simulador antigo (`GCM-ANGRA-EDITAL.pdf` e `GCM-SG-EDITAL.pdf`, na raiz do
 * old-project), com o anexo de cada valor. Não há valor inventado: o que o
 * edital não traz (a data da autorização) fica `null`. A prova de São Gonçalo
 * foi adiada sem nova data (aviso do aluno em 09/12/2026, registro do plano),
 * e por isso o simulador já tem `data: null` nela.
 */
const CONTEST_FACTS = {
  angra: {
    organization: 'Prefeitura Municipal de Angra dos Reis',
    // Anexo I: 200 vagas e 250 em cadastro de reserva; remuneração R$ 3.872,27.
    vacancies: { immediate: 200, reserve: 250 },
    salaryCents: 387227,
    examPostponed: false,
    // Anexo V (cronograma previsto): edital em 18/11/2026, inscrições de
    // 18/11/2026 a 21/12/2026; a prova (24/01/2027) vem de `concursos.js`.
    schedule: {
      authorizedOn: null,
      noticePublishedOn: '2026-11-18',
      registrationStart: '2026-11-18',
      registrationEnd: '2026-12-21',
    },
  },
  sg: {
    organization: 'Prefeitura Municipal de São Gonçalo',
    // Anexo I e item 6.1: 100 vagas imediatas e 500 em cadastro de reserva;
    // vencimento inicial R$ 3.172,96.
    vacancies: { immediate: 100, reserve: 500 },
    salaryCents: 317296,
    examPostponed: true,
    // Anexo II (cronograma): edital em 23/09/2026, inscrições de 28/09/2026 a
    // 18/11/2026. A data da prova do edital (24/01/2027) deixou de valer.
    schedule: {
      authorizedOn: null,
      noticePublishedOn: '2026-09-23',
      registrationStart: '2026-09-28',
      registrationEnd: '2026-11-18',
    },
  },
}

/** Quizzes da amostra: os textos vêm de `js/quiz.js` do simulador. */
const QUIZZES = [
  {
    key: 'susp',
    global: 'QUIZ_SUSP',
    topic: '13675',
    kind: 'classify',
    fixedOrder: false,
    guide: 'QZ_ROTEIRO_SUSP',
    name: 'SUSP (Lei 13.675)',
    about: 'Lei 13.675/2018 · SUSP',
    title: 'Princípio, diretriz ou objetivo?',
    description: (n) =>
      `Os ${n} incisos dos arts. 4º, 5º e 6º, com o texto da lei. Leia o inciso e diga de qual lista ele é.`,
    prompt: 'Pela Lei 13.675/2018, este inciso é princípio, diretriz ou objetivo da PNSPDS?',
    lists: [
      { key: 'P', name: 'Princípio', plural: 'Princípios' },
      { key: 'D', name: 'Diretriz', plural: 'Diretrizes' },
      { key: 'O', name: 'Objetivo', plural: 'Objetivos' },
    ],
  },
  {
    key: 'crase',
    global: 'QUIZ_CRASE',
    topic: 'PT8',
    kind: 'choice',
    fixedOrder: true,
    guide: 'QZ_ROTEIRO_CRASE',
    name: 'Crase',
    about: 'Língua Portuguesa · Crase',
    title: 'Tem crase?',
    description: (n) =>
      `${n} frases com lacuna antes de uma palavra: a crase é obrigatória, proibida ou facultativa? Depois de responder, você vê a regra do resumo de crase e por que as outras respostas não servem.`,
  },
  {
    key: 'atos',
    global: 'QUIZ_ATOS',
    topic: 'ATOS',
    kind: 'choice',
    fixedOrder: true,
    guide: 'QZ_ROTEIRO_ATOS',
    name: 'Atos',
    about: 'Direito Administrativo · Atos administrativos',
    title: 'Qual é o ato?',
    description: (n) =>
      `${n} casos curtos em Angra dos Reis, em oito grupos: a espécie do ato, o ato ordinatório, licença, autorização ou permissão, a formação, o objeto (império, gestão ou expediente), o atributo, o elemento e o vício. Depois de responder, você vê a doutrina do resumo ou o texto da Lei 4.717 e por que cada outra opção não serve.`,
  },
  {
    key: 'tratamento',
    global: 'QUIZ_TRATAMENTO',
    topic: 'MRPR',
    kind: 'choice',
    fixedOrder: true,
    guide: 'QZ_ROTEIRO_TRAT',
    name: 'Tratamento',
    about: 'Língua Portuguesa · Correspondência oficial (Manual de Redação)',
    title: 'Fecho, vocativo ou tratamento?',
    description: (n) =>
      `${n} casos curtos de correspondência oficial, em três grupos: o vocativo, o pronome de tratamento e o fecho. Depois de responder, você vê o trecho do Manual de Redação e por que cada outra opção não serve.`,
  },
]

/** Baralho do Anki → assunto da amostra. Baralho filho entra no do pai. */
const DECK_TOPICS = [
  ['Direito Administrativo::Atos administrativos', 'ATOS'],
  ['Direito Administrativo::Poderes Administrativos', 'PODER'],
  ['Direito Administrativo::Poder de Polícia', 'PODER'],
  ['Direito Administrativo::Órgãos, Agentes e servidores', 'CF37'],
  ['Direito Constitucional::Princípios Fundamentais', 'CF1'],
  ['Direito Constitucional::Direitos e Garantias Fundamentais', 'CF5'],
  ['Direito Constitucional::Da Defesa do Estado', 'CF144'],
  ['Direito Penal::Parte geral::Conceito de crime', 'CP13'],
  ['Direito Penal::Patrimônio', 'CP155'],
  ['Legislação Extravagante::Abuso de autoridade', '13869'],
  ['Legislação Específica::Estatuto GCM', '13022'],
  ['Legislação Específica::Estatuto GCM SG', '1625'],
  ['Legislação Específica::SUSP', '13675'],
  ['Legislação Extravagante::Estatuto do Desarmamento', '10826'],
  ['Legislação Extravagante::Tortura', '9455'],
]

// ---------------------------------------------------------------------------
// Utilitários determinísticos
// ---------------------------------------------------------------------------

/** UUID v5 (RFC 9562) de `name` no namespace da amostra. */
function uuidV5(name) {
  const ns = Buffer.from(NAMESPACE.replace(/-/g, ''), 'hex')
  const hash = createHash('sha1').update(ns).update(name, 'utf8').digest()
  hash[6] = (hash[6] & 0x0f) | 0x50
  hash[8] = (hash[8] & 0x3f) | 0x80
  const hex = hash.subarray(0, 16).toString('hex')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

/** Chave de ordenação estável, independente da ordem do arquivo. */
function sortKey(text) {
  return createHash('sha1').update(text, 'utf8').digest('hex')
}

/** Trecho de lei sempre como lista. */
function asList(value) {
  if (value == null || value === '') return []
  return Array.isArray(value) ? value : [value]
}

/** Remove chaves `undefined`, para o JSON não variar. */
function clean(object) {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined))
}

// ---------------------------------------------------------------------------
// Recorte por artigo (old-project/ferramentas/recorte.py; regras, §3.3)
// ---------------------------------------------------------------------------

const ARTICLE_NUMBER = /^(\d+)(?:-([A-Z]{1,2}))?$/

function articleNumber(text) {
  const match = ARTICLE_NUMBER.exec(text)
  return match ? [Number(match[1]), match[2] ?? ''] : null
}

function compareArticle(a, b) {
  return a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)
}

/** O item do recorte do edital cobre o artigo `entry` da questão? */
function cutCovers(item, entry) {
  const [itemArticle, itemDetail = ''] = item.split(':')
  const [article, detail = ''] = entry.split(':')
  if (itemArticle.includes('..')) {
    const itemPrefix = itemArticle.includes('/')
      ? itemArticle.slice(0, itemArticle.lastIndexOf('/') + 1)
      : ''
    const prefix = article.includes('/') ? article.slice(0, article.lastIndexOf('/') + 1) : ''
    if (itemPrefix !== prefix) return false
    const [start, end] = itemArticle.slice(itemPrefix.length).split('..').map(articleNumber)
    const number = articleNumber(article.slice(prefix.length))
    return number !== null && compareArticle(start, number) <= 0 && compareArticle(number, end) <= 0
  }
  if (itemArticle !== article) return false
  return !itemDetail || itemDetail === detail
}

/** A questão entra no recorte? Artigo de outra lei (com sigla) não tira. */
function insideCut(articles, cut) {
  if (!articles?.length) return false
  const inside = (entry) => cut.some((item) => cutCovers(item, entry))
  return articles.some(inside) && articles.filter((entry) => !entry.includes('/')).every(inside)
}

// ---------------------------------------------------------------------------
// Leitura do simulador
// ---------------------------------------------------------------------------

function loadSimulator(dir) {
  const context = { window: {} }
  context.window.window = context.window
  vm.createContext(context)
  const files = [
    'concursos.js',
    'materias.js',
    'questoes.js',
    'resumos.js',
    'mapas.js',
    'quiz.js',
    ...QUIZZES.map((q) => `quiz-${q.key}.js`).filter((f) => f !== 'quiz-susp.js'),
  ]
  for (const file of files) {
    vm.runInContext(fs.readFileSync(path.join(dir, file), 'utf8'), context, { filename: file })
  }
  // Os roteiros dos quizzes moram em js/quiz.js, junto do código da tela: só as constantes interessam.
  const quizCode = fs.readFileSync(path.join(dir, 'js/quiz.js'), 'utf8')
  const guides = {}
  for (const match of quizCode.matchAll(/const (QZ_ROTEIRO_\w+) = (\[[\s\S]*?\n\]);/g)) {
    guides[match[1]] = vm.runInNewContext(match[2])
  }
  return { ...context.window, GUIDES: guides }
}

function readFlashcards(apkg) {
  const script = `
import json, sqlite3, sys, tempfile, zipfile, os
with zipfile.ZipFile(sys.argv[1]) as z, tempfile.TemporaryDirectory() as tmp:
    name = 'collection.anki21' if 'collection.anki21' in z.namelist() else 'collection.anki2'
    z.extract(name, tmp)
    con = sqlite3.connect(os.path.join(tmp, name))
    decks = {int(k): v['name'] for k, v in json.loads(con.execute('select decks from col').fetchone()[0]).items()}
    rows = con.execute('select n.id, n.flds, c.did from notes n join cards c on c.nid = n.id order by n.id').fetchall()
    con.close()
out = []
seen = set()
for nid, flds, did in rows:
    if nid in seen: continue
    seen.add(nid)
    front, back = (flds.split('\\x1f') + [''])[:2]
    out.append({'id': nid, 'deck': decks.get(did, ''), 'front': front, 'back': back})
print(json.dumps(out, ensure_ascii=False))
`
  return JSON.parse(
    execFileSync('python3', ['-I', '-c', script, apkg], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    }),
  )
}

/** Texto do Anki sem HTML, que a tela não renderiza. */
function plainAnkiText(html) {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(div|p|li)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// ---------------------------------------------------------------------------
// Construção da amostra
// ---------------------------------------------------------------------------

function build(simulatorDir, apkgPath) {
  const sim = loadSimulator(simulatorDir)
  const idMap = {
    courses: {},
    disciplines: {},
    topics: {},
    subtopics: {},
    questions: {},
    summaries: {},
    mindMaps: {},
    quizzes: {},
    flashcards: {},
  }
  const contests = [sim.CONCURSOS.angra, sim.CONCURSOS.sg]
  const sampleTopics = new Set(SAMPLE_TOPICS)

  // Disciplina canônica de cada bloco: a exceção de DISCIPLINE_OVERRIDES ou a do
  // primeiro edital em que ele aparece (Angra, depois SG).
  const canonical = new Map()
  const disciplineInfo = new Map()
  const disciplineMoves = []
  for (const contest of contests) {
    for (const section of contest.materias) {
      for (const block of section.leis) {
        if (!sampleTopics.has(block)) continue
        const override = DISCIPLINE_OVERRIDES.topics[block]
        if (!canonical.has(block)) {
          const key = override ?? section.id
          canonical.set(block, key)
          if (!disciplineInfo.has(key))
            disciplineInfo.set(
              key,
              override
                ? DISCIPLINE_OVERRIDES.disciplines[override]
                : { name: section.nome, shortName: section.curto },
            )
        } else if (!override && canonical.get(block) !== section.id) {
          disciplineMoves.push(
            `${block}: ${canonical.get(block)} (canônica) × ${contest.id}:${section.id}`,
          )
        }
      }
    }
  }
  for (const block of SAMPLE_TOPICS)
    if (!canonical.has(block)) throw new Error(`Bloco sem edital: ${block}`)

  const disciplines = [...disciplineInfo.entries()].map(([key, info], index) => {
    const id = uuidV5(`discipline:${key}`)
    idMap.disciplines[key] = id
    return { id, name: info.name, shortName: info.shortName, order: index + 1 }
  })

  const topicId = (block) => idMap.topics[block]
  const topics = []
  SAMPLE_TOPICS.forEach((block, index) => {
    const id = uuidV5(`topic:${block}`)
    idMap.topics[block] = id
    topics.push({
      id,
      disciplineId: idMap.disciplines[canonical.get(block)],
      parentId: null,
      name: sim.LEIS[block],
      order: index + 1,
    })
  })

  // Cursos: os dois editais e o curso livre.
  const courses = []
  const courseCuts = new Map() // courseKey -> Map(block -> cut | null)
  for (const contest of contests) {
    const id = uuidV5(`course:${contest.id}`)
    idMap.courses[contest.id] = id
    const cuts = new Map()
    const syllabus = contest.materias.map((section, index) => {
      const sectionTopics = section.leis.filter((block) => sampleTopics.has(block))
      for (const block of sectionTopics) cuts.set(block, section.arts?.[block] ?? null)
      return clean({
        id: uuidV5(`section:${contest.id}:${section.id}`),
        name: section.nome,
        shortName: section.curto,
        group: section.disciplina ?? null,
        area: section.area ?? null,
        examQuestions: section.questoesProva,
        weight: section.peso,
        order: index + 1,
        topics: sectionTopics.map((block) => ({
          topicId: topicId(block),
          articles: section.arts?.[block] ?? null,
        })),
      })
    })
    courseCuts.set(contest.id, cuts)
    const cutoff = contest.corte
    courses.push({
      id,
      kind: 'contest',
      name: COURSE_NAMES[contest.id].name,
      shortName: COURSE_NAMES[contest.id].shortName,
      position: contest.titulo,
      board: contest.banca,
      notice: contest.edital,
      examDate: contest.data,
      examPeriod: contest.turno || null,
      ...CONTEST_FACTS[contest.id],
      alternatives: contest.alternativas,
      durationMinutes: contest.duracaoMin,
      totalQuestions: contest.totalQuestoes,
      totalPoints: contest.totalPontos,
      cutoff: {
        minimumPercent: cutoff.percentual ?? null,
        minimumPoints: cutoff.pontos ?? null,
        minimumsByArea: cutoff.minimos ?? null,
        noticeItem: cutoff.item,
        note: cutoff.obs ?? null,
      },
      syllabus,
    })
  }
  {
    const id = uuidV5(`course:${FREE_COURSE.key}`)
    idMap.courses[FREE_COURSE.key] = id
    const cuts = new Map()
    const syllabus = FREE_COURSE.sections.map((section, index) => {
      for (const block of section.topics) cuts.set(block, null)
      return {
        id: uuidV5(`section:${FREE_COURSE.key}:${section.key}`),
        name: section.name,
        shortName: section.shortName,
        group: null,
        area: null,
        examQuestions: section.examQuestions,
        weight: section.weight,
        order: index + 1,
        topics: section.topics.map((block) => ({ topicId: topicId(block), articles: null })),
      }
    })
    courseCuts.set(FREE_COURSE.key, cuts)
    courses.push({
      id,
      kind: 'free',
      name: FREE_COURSE.name,
      shortName: FREE_COURSE.shortName,
      position: null,
      board: null,
      notice: null,
      examDate: null,
      examPeriod: null,
      examPostponed: false,
      organization: null,
      vacancies: null,
      salaryCents: null,
      schedule: {
        authorizedOn: null,
        noticePublishedOn: null,
        registrationStart: null,
        registrationEnd: null,
      },
      alternatives: FREE_COURSE.alternatives,
      durationMinutes: FREE_COURSE.durationMinutes,
      totalQuestions: FREE_COURSE.totalQuestions,
      totalPoints: FREE_COURSE.totalQuestions,
      cutoff: null,
      syllabus,
    })
  }
  const courseKeys = [...courseCuts.keys()]

  /** Cursos de um item do bloco: os que cobram o bloco e, com recorte, só se a questão está nele. */
  const coursesFor = (block, articles) =>
    courseKeys
      .filter((key) => {
        const cuts = courseCuts.get(key)
        if (!cuts.has(block)) return false
        const cut = cuts.get(block)
        return articles === undefined || cut === null || insideCut(articles, cut)
      })
      .map((key) => idMap.courses[key])

  // Questões.
  const byTopic = new Map()
  for (const question of sim.QUESTOES) {
    if (!sampleTopics.has(question.lei)) continue
    if (SPECIAL_QUESTION_FIELDS.some((field) => question[field] !== undefined)) continue
    const courseIds = coursesFor(question.lei, question.arts ?? [])
    if (courseIds.length === 0) continue
    const list = byTopic.get(question.lei) ?? []
    list.push({ question, courseIds })
    byTopic.set(question.lei, list)
  }
  const chosen = []
  for (const block of SAMPLE_TOPICS) {
    const candidates = (byTopic.get(block) ?? []).sort((a, b) => {
      const pastA = a.question.origem !== 'Inédita' ? 0 : 1
      const pastB = b.question.origem !== 'Inédita' ? 0 : 1
      return (
        pastA - pastB ||
        b.courseIds.length - a.courseIds.length ||
        (sortKey(a.question.id) < sortKey(b.question.id) ? -1 : 1)
      )
    })
    const picked = []
    for (const level of ['fácil', 'média', 'difícil']) {
      picked.push(
        ...candidates
          .filter((c) => c.question.dificuldade === level)
          .slice(0, QUESTIONS_PER_DIFFICULTY),
      )
    }
    const extra = candidates
      .filter((c) => !picked.includes(c) && c.question.origem !== 'Inédita')
      .slice(0, EXTRA_PAST_EXAM_PER_TOPIC)
    picked.push(...extra)
    chosen.push(...picked)
  }

  // Os assuntos a mais: a questão está na amostra, o assunto é outro que o
  // principal e não se repete, e está no edital de cada curso dela.
  const chosenIds = new Set(chosen.map((c) => c.question.id))
  for (const [oldId, extras] of Object.entries(EXTRA_TOPICS)) {
    if (!chosenIds.has(oldId))
      throw new Error(`Questão com assunto a mais fora da amostra: ${oldId}`)
    const { question, courseIds } = chosen.find((c) => c.question.id === oldId)
    const blocks = [question.lei, ...extras.map(([block]) => block)]
    if (new Set(blocks).size !== blocks.length)
      throw new Error(`${oldId}: assunto a mais repete um assunto da questão`)
    for (const [block] of extras) {
      const missing = courseKeys.filter(
        (key) => courseIds.includes(idMap.courses[key]) && !courseCuts.get(key).has(block),
      )
      if (missing.length) throw new Error(`${oldId}: ${block} fora do edital de ${missing}`)
    }
  }
  /** As chaves `bloco::subassunto` da questão: a principal e as a mais. */
  const subtopicKeys = (question) => [
    `${question.lei}::${question.assunto}`,
    ...(EXTRA_TOPICS[question.id] ?? []).map(([block, name]) => `${block}::${name}`),
  ]

  // Subassuntos: o "assunto" das questões escolhidas, na ordem do banco antigo.
  const subtopicOrder = new Map()
  sim.QUESTOES.forEach((question, index) => {
    const key = `${question.lei}::${question.assunto}`
    if (!subtopicOrder.has(key)) subtopicOrder.set(key, index)
  })
  const usedSubtopics = [...new Set(chosen.flatMap((c) => subtopicKeys(c.question)))].sort(
    (a, b) => subtopicOrder.get(a) - subtopicOrder.get(b),
  )
  for (const key of usedSubtopics)
    if (!subtopicOrder.has(key)) throw new Error(`Subassunto que o banco não tem: ${key}`)
  const subtopicCounter = new Map()
  for (const key of usedSubtopics) {
    const [block, name] = key.split('::')
    const order = (subtopicCounter.get(block) ?? 0) + 1
    subtopicCounter.set(block, order)
    const id = uuidV5(`subtopic:${key}`)
    idMap.subtopics[key] = id
    topics.push({
      id,
      disciplineId: idMap.disciplines[canonical.get(block)],
      parentId: topicId(block),
      name,
      order,
    })
  }

  const questions = chosen.map(({ question, courseIds }, index) => {
    const id = uuidV5(`question:${question.id}`)
    const code = FIRST_QUESTION_CODE + index
    idMap.questions[question.id] = { id, code }
    const past = question.origem !== 'Inédita'
    const [boardAndYear = '', organization = null, ...position] = past
      ? question.origem.split(' – ')
      : []
    const yearMatch = /(\d{4})/.exec(boardAndYear)
    return {
      id,
      code,
      topicIds: [question.lei, ...(EXTRA_TOPICS[question.id] ?? []).map(([block]) => block)].map(
        topicId,
      ),
      subtopicIds: subtopicKeys(question).map((key) => idMap.subtopics[key]),
      origin: past ? 'past_exam' : 'original',
      board: past ? boardAndYear.replace(/\s*\d{4}.*/, '').trim() : null,
      year: yearMatch ? Number(yearMatch[1]) : null,
      organization: past ? organization : null,
      position: past && position.length ? position.join(' – ') : null,
      format: question.formato,
      difficulty: DIFFICULTY[question.dificuldade],
      statement: question.enunciado,
      alternatives: question.alternativas,
      correctIndex: question.correta,
      comment: question.comentario,
      article: question.artigo,
      excerpts: asList(question.trechos),
      courseIds,
      version: 1,
    }
  })

  // Resumos e mapas.
  const point = (item) =>
    clean({
      text: item.t,
      article: item.art || null,
      excerpts: asList(item.trecho),
      example: item.ex ?? undefined,
      doctrine: item.doutrina === true ? true : undefined,
    })
  const firstSummaries = []
  const secondSummaries = []
  for (const block of SAMPLE_TOPICS) {
    const list = sim.RESUMOS.filter((r) => r.lei === block).sort((a, b) => a.ordem - b.ordem)
    if (list[0]) firstSummaries.push(list[0])
    if (list[1]) secondSummaries.push(list[1])
  }
  const pickedSummaries = [...firstSummaries, ...secondSummaries].slice(0, SUMMARY_TARGET)
  const summaries = pickedSummaries
    .sort(
      (a, b) => SAMPLE_TOPICS.indexOf(a.lei) - SAMPLE_TOPICS.indexOf(b.lei) || a.ordem - b.ordem,
    )
    .map((summary) => {
      const key = `${summary.lei}::${summary.ordem}`
      const id = uuidV5(`summary:${key}`)
      idMap.summaries[key] = id
      return {
        id,
        topicId: topicId(summary.lei),
        // O título do resumo é o "assunto" das questões antigas, que virou subassunto.
        subtopicId: idMap.subtopics[`${summary.lei}::${summary.assunto}`] ?? null,
        order: summary.ordem,
        title: summary.assunto,
        articles: summary.artigos,
        idea: summary.ideia,
        sections: summary.secoes.map((section) =>
          clean({
            title: section.titulo,
            items: section.itens?.map(point),
            table: section.tabela
              ? {
                  columns: section.tabela.colunas,
                  rows: section.tabela.linhas.map((row) =>
                    clean({ cells: row.c, article: row.art || null, excerpts: asList(row.trecho) }),
                  ),
                }
              : undefined,
            example: section.ex ?? undefined,
          }),
        ),
        pitfalls: (summary.pegadinhas ?? []).map(point),
        mnemonic: summary.mnemonico ?? null,
        courseIds: coursesFor(summary.lei),
      }
    })

  const mapNode = (node) =>
    clean({
      text: node.t,
      subtopic: node.assunto ?? undefined,
      article: node.art ?? undefined,
      excerpts: node.trecho ? asList(node.trecho) : undefined,
      doctrine: node.doutrina === true ? true : undefined,
      pitfall: node.peg ? true : undefined,
      mnemonic: typeof node.mnemonico === 'string' ? node.mnemonico : undefined,
      children: node.filhos?.length ? node.filhos.map(mapNode) : undefined,
    })
  const mapBlocks = SAMPLE_TOPICS.filter(
    (block) => summaries.some((s) => s.topicId === topicId(block)) && sim.MAPAS[block],
  )
  const mindMaps = mapBlocks.map((block) => {
    const map = sim.MAPAS[block]
    const id = uuidV5(`mind-map:${block}`)
    idMap.mindMaps[block] = id
    return {
      id,
      topicId: topicId(block),
      center: map.centro,
      subtitle: map.sub,
      branches: map.ramos.map(mapNode),
      courseIds: coursesFor(block),
    }
  })

  // Quizzes.
  const quizzes = QUIZZES.map((quiz) => {
    const items = sim[quiz.global]
    const id = uuidV5(`quiz:${quiz.key}`)
    idMap.quizzes[quiz.key] = id
    const guide = (sim.GUIDES[quiz.guide] ?? []).map(([title, text]) => ({ title, text }))
    return clean({
      id,
      kind: quiz.kind,
      name: quiz.name,
      about: quiz.about,
      title: quiz.title,
      description: quiz.description(items.length),
      prompt: quiz.prompt,
      fixedOptionOrder: quiz.fixedOrder,
      disciplineId: idMap.disciplines[canonical.get(quiz.topic)],
      topicIds: [topicId(quiz.topic)],
      lists: quiz.lists,
      guide,
      courseIds: coursesFor(quiz.topic),
      items: items.map((item) =>
        quiz.kind === 'classify'
          ? {
              id: uuidV5(`quiz-item:${quiz.key}:${item.id}`),
              text: item.texto,
              article: item.art,
              hint: item.dica,
              answer: item.lista,
              // Os itens parecidos de outras listas ("Compare com", quiz.js).
              twinIds: (item.gemeos ?? []).map((twin) => uuidV5(`quiz-item:${quiz.key}:${twin}`)),
            }
          : clean({
              id: uuidV5(`quiz-item:${quiz.key}:${item.id}`),
              group: item.grupo,
              context: item.caso,
              prompt: item.pergunta || null,
              options: item.opcoes,
              answer: item.certa,
              article: item.art || null,
              excerpts: asList(item.trecho),
              doctrine: typeof item.doutrina === 'string' ? item.doutrina : undefined,
              hint: item.dica || undefined,
              wrongOptions: (item.outras ?? []).map((other) => ({
                option: other.opcao,
                reason: other.porque,
              })),
            }),
      ),
    })
  })

  // Flashcards.
  const cards = readFlashcards(apkgPath)
  const flashcards = []
  for (const block of SAMPLE_TOPICS) {
    const decks = DECK_TOPICS.filter(([, target]) => target === block).map(([deck]) => deck)
    if (decks.length === 0) continue
    const picked = cards
      .filter((card) =>
        decks.some((deck) => card.deck === deck || card.deck.startsWith(`${deck}::`)),
      )
      // Card sem frente ou sem verso no Anki não serve de flashcard.
      .filter((card) => plainAnkiText(card.front) && plainAnkiText(card.back))
      .sort((a, b) => a.id - b.id)
      .slice(0, FLASHCARDS_PER_TOPIC)
    for (const card of picked) {
      const id = uuidV5(`flashcard:${card.id}`)
      idMap.flashcards[card.id] = id
      flashcards.push({
        id,
        topicId: topicId(block),
        front: plainAnkiText(card.front),
        back: plainAnkiText(card.back),
        courseIds: coursesFor(block),
      })
    }
  }

  return {
    disciplines,
    topics,
    courses,
    questions,
    summaries,
    mindMaps,
    quizzes,
    flashcards,
    idMap,
    disciplineMoves,
  }
}

// ---------------------------------------------------------------------------
// Execução
// ---------------------------------------------------------------------------

function main() {
  const args = process.argv.slice(2)
  const apkgIndex = args.indexOf('--apkg')
  const apkgArg = apkgIndex >= 0 ? args.splice(apkgIndex, 2)[1] : null
  const simulatorDir = args[0]
  if (!simulatorDir) {
    console.error(
      'Uso: node scripts/mock-seed/build-mock-seed.mjs <old-project/entregas/simulador> [--apkg <baralhos.apkg>]',
    )
    process.exit(1)
  }
  const apkgPath = apkgArg ?? path.resolve(simulatorDir, '../../baralhos.apkg')
  const result = build(path.resolve(simulatorDir), apkgPath)

  fs.mkdirSync(OUT_DIR, { recursive: true })
  const files = {
    'disciplines.json': result.disciplines,
    'topics.json': result.topics,
    'courses.json': result.courses,
    'questions.json': result.questions,
    'summaries.json': result.summaries,
    'mind-maps.json': result.mindMaps,
    'quizzes.json': result.quizzes,
    'flashcards.json': result.flashcards,
  }
  let total = 0
  for (const [name, data] of Object.entries(files)) {
    const text = `${JSON.stringify(data)}\n`
    fs.writeFileSync(path.join(OUT_DIR, name), text)
    total += Buffer.byteLength(text)
    console.log(
      `${name.padEnd(18)} ${String(data.length).padStart(4)} itens  ${(Buffer.byteLength(text) / 1024).toFixed(0).padStart(5)} KB`,
    )
  }
  console.log(`total${' '.repeat(29)}${(total / 1024).toFixed(0).padStart(5)} KB`)
  fs.writeFileSync(ID_MAP_FILE, `${JSON.stringify(result.idMap, null, 2)}\n`)
  if (result.disciplineMoves.length) {
    console.log('\nAssuntos com outra seção num edital (disciplina canônica × edital):')
    for (const move of result.disciplineMoves) console.log(`  ${move}`)
  }
}

main()
