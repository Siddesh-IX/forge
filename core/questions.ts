// Deterministic configuration question-set builder. Given a confirmed stack, returns
// the questions a developer answers before scaffolding. Shared by BOTH the web
// (/questions route) and the CLI so the two flows ask exactly the same things.
import {
  FieldType,
  TechOption,
  type GeneratedQuestion,
  type GeneratedQuestions,
  type GeneratedSection,
  type StackSelection,
} from './types';

// Always asked, regardless of stack.
const SETUP_QUESTIONS: GeneratedQuestions = {
  sections: [
    {
      section: 'Project Setup',
      questions: [
        {
          key: 'projectName',
          label: 'Project name',
          fieldType: FieldType.TEXT,
          options: [],
          placeholder: 'my-app',
          defaultValue: '',
          required: true,
        },
        {
          key: 'packageManager',
          label: 'Package manager',
          fieldType: FieldType.RADIO,
          options: [
            { value: 'npm', label: 'npm' },
            { value: 'yarn', label: 'Yarn' },
            { value: 'pnpm', label: 'pnpm' },
          ],
          placeholder: '',
          defaultValue: 'npm',
          required: true,
        },
      ],
    },
  ],
};

// React-based stacks where an org component library applies. The styling STRATEGY
// (SCSS modules, BEM, no inline CSS, tokens) is identical regardless of the choice.
const UI_LIBRARY_TECHS = new Set<TechOption>([
  TechOption.REACT_NEXTJS,
  TechOption.REACT_VITE,
  TechOption.T3,
  TechOption.VERCEL_AI,
]);

const UI_LIBRARY_QUESTION: GeneratedQuestion = {
  key: 'uiLibrary',
  label: 'UI component library',
  fieldType: FieldType.SELECT,
  options: [
    { value: 'mui', label: 'Material UI (MUI)' },
    { value: 'chakra', label: 'Chakra UI' },
    { value: 'antd', label: 'Ant Design' },
    { value: 'mantine', label: 'Mantine' },
  ],
  placeholder: '',
  defaultValue: 'mui',
  required: true,
};

// Stacks that persist data → get Database + ORM questions, grouped by language.
// Includes the genuinely full-stack JS frameworks (Next.js, SvelteKit, Vercel AI on
// Next) — they run server code and routinely own a database. Pure SPAs (React+Vite,
// Vue, Angular) are excluded: they need a separate API, not a bundled DB.
const NODE_DB_TECHS = new Set<TechOption>([
  TechOption.NESTJS,
  TechOption.EXPRESS,
  TechOption.FASTIFY,
  TechOption.NUXT,
  TechOption.T3,
  TechOption.REACT_NEXTJS,
  TechOption.SVELTEKIT,
  TechOption.VERCEL_AI,
]);
const PY_DB_TECHS = new Set<TechOption>([
  TechOption.FASTAPI,
  TechOption.DJANGO,
  TechOption.LANGCHAIN,
]);
const GO_DB_TECHS = new Set<TechOption>([TechOption.GO_GIN]);

// Backend / fullstack stacks that get an Auth strategy question
// (the Node/JS DB stacks plus the Python/Go server stacks).
const AUTH_TECHS = new Set<TechOption>([
  TechOption.NESTJS,
  TechOption.EXPRESS,
  TechOption.FASTIFY,
  TechOption.NUXT,
  TechOption.T3,
  TechOption.REACT_NEXTJS,
  TechOption.SVELTEKIT,
  TechOption.VERCEL_AI,
  TechOption.FASTAPI,
  TechOption.DJANGO,
  TechOption.GO_GIN,
]);

const DATABASE_QUESTION: GeneratedQuestion = {
  key: 'database',
  label: 'Database',
  fieldType: FieldType.SELECT,
  options: [
    { value: 'postgres', label: 'PostgreSQL' },
    { value: 'mysql', label: 'MySQL' },
    { value: 'mongodb', label: 'MongoDB' },
    { value: 'sqlite', label: 'SQLite' },
    { value: 'none', label: 'None' },
  ],
  placeholder: '',
  defaultValue: 'none',
  required: false,
};

const AUTH_QUESTION: GeneratedQuestion = {
  key: 'authStrategy',
  label: 'Authentication strategy',
  fieldType: FieldType.SELECT,
  options: [
    { value: 'none', label: 'None' },
    { value: 'jwt', label: 'JWT' },
    { value: 'session', label: 'Session' },
    { value: 'oauth', label: 'OAuth' },
  ],
  placeholder: '',
  defaultValue: 'none',
  required: false,
};

// ORM/ODM choices depend on the stack's language.
function ormQuestion(tech: TechOption): GeneratedQuestion {
  let options: { value: string; label: string }[];
  const none = { value: 'none', label: 'None' };
  if (NODE_DB_TECHS.has(tech)) {
    options = [
      none,
      { value: 'prisma', label: 'Prisma' },
      { value: 'drizzle', label: 'Drizzle' },
      { value: 'typeorm', label: 'TypeORM' },
      { value: 'mongoose', label: 'Mongoose' },
    ];
  } else if (tech === TechOption.DJANGO) {
    options = [
      none,
      { value: 'django-orm', label: 'Django ORM' },
      { value: 'sqlalchemy', label: 'SQLAlchemy' },
    ];
  } else if (PY_DB_TECHS.has(tech)) {
    options = [
      none,
      { value: 'sqlalchemy', label: 'SQLAlchemy' },
      { value: 'tortoise', label: 'Tortoise ORM' },
      { value: 'beanie', label: 'Beanie (MongoDB)' },
    ];
  } else {
    // Go
    options = [none, { value: 'gorm', label: 'GORM' }, { value: 'sqlc', label: 'sqlc' }];
  }
  return {
    key: 'orm',
    label: 'ORM / data access',
    fieldType: FieldType.SELECT,
    options,
    placeholder: '',
    defaultValue: 'none',
    required: false,
  };
}

/**
 * Build the config question set for a confirmed stack. Without a selection, returns
 * just the base Project Setup section. Deterministic and pure — no AI, no I/O.
 */
export function buildQuestions(stackSelection?: StackSelection): GeneratedQuestions {
  // Clone the base "Project Setup" section so we can append to it safely.
  const sections: GeneratedSection[] = SETUP_QUESTIONS.sections.map((s) => ({
    section: s.section,
    questions: [...s.questions],
  }));
  if (!stackSelection) return { sections };

  const { tech } = stackSelection;
  const setup = sections.find((s) => s.section === 'Project Setup');
  if (setup && UI_LIBRARY_TECHS.has(tech)) setup.questions.push(UI_LIBRARY_QUESTION);

  const hasDb = NODE_DB_TECHS.has(tech) || PY_DB_TECHS.has(tech) || GO_DB_TECHS.has(tech);
  if (hasDb) {
    sections.push({ section: 'Data Layer', questions: [DATABASE_QUESTION, ormQuestion(tech)] });
  }
  if (AUTH_TECHS.has(tech)) {
    sections.push({ section: 'Authentication', questions: [AUTH_QUESTION] });
  }
  return { sections };
}
