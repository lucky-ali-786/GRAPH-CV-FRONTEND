export const EVALUATION_NODES = [
  {
    id: 'ats-skills',
    title: 'Content Review',
    shortDesc: 'Checks skills, structure, and formatting clarity.',
    statusNote: 'Reviews technical skills, layout clarity, and reading order.',
  },
  {
    id: 'impact-clarity',
    title: 'Impact Polish',
    shortDesc: 'Flags weak phrasing and missing measurable outcomes.',
    statusNote: 'Highlights vague wording and suggests quantified improvements.',
  },
  {
    id: 'jd-alignment',
    title: 'JD Alignment',
    shortDesc: 'Compares your experience against role requirements.',
    statusNote: 'Maps your background directly against target role expectations.',
  },
];

export const JUDGE_VERDICT_DEFAULT_NOTE =
  'Combines all three reviews into one clear set of prioritized fixes.';

export const JUDGE_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'missing', label: 'Missing Skills' },
  { id: 'rewrites', label: 'Rewrites' },
];

export const JUDGE_VERDICT_DATA = {
  score: 82,
  fitLabel: 'Strong match',
  summary:
    'Backend API and PostgreSQL experience map closely to the target role. Quantify deployment scale and add observability terms found in the job description.',
  matchedSkills: ['Node.js', 'PostgreSQL', 'Redis', 'Docker', 'REST APIs'],
  missingSkills: ['Kubernetes', 'OpenTelemetry', 'gRPC'],
  rewrites: [
    {
      section: 'Experience',
      before: 'Helped improve backend API speed and handled caching.',
      after:
        'Added Redis caching on 6 Node.js endpoints, lowering p95 latency from 480ms to 112ms.',
    },
    {
      section: 'Projects',
      before: 'Built deployment pipeline for team services.',
      after:
        'Automated Docker builds in GitHub Actions across 4 services, cutting CI runtime by 41%.',
    },
  ],
};

export const MINI_LATEX_LINES = [
  { num: 1, text: '\\section*{Experience}' },
  { num: 2, text: '\\textbf{Backend Eng} \\hfill 2023' },
  { num: 3, text: '\\begin{itemize}' },
  { num: 4, text: '  \\item 14K req/min Node APIs.' },
  { num: 5, text: '  \\item -76\\% p95 via Redis.' },
  { num: 6, text: '\\end{itemize}' },
];

export function getNodeStatusNote(nodes, activeNodeId) {
  if (!activeNodeId) return JUDGE_VERDICT_DEFAULT_NOTE;
  const found = nodes.find((node) => node.id === activeNodeId);
  return found ? found.statusNote : JUDGE_VERDICT_DEFAULT_NOTE;
}

export function getSamplePairLabel(scanned) {
  return scanned
    ? 'Matching skills detected across both documents'
    : 'Hover to compare skills';
}
