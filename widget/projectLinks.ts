/**
 * Deterministic link chips: when an answer mentions a project, the widget offers its case study
 * (and repo, when public). Matching is done here on the final answer text — the model is only
 * asked to use project names naturally, never to emit links.
 */
export interface ProjectLink {
  label: string
  caseStudy: string
  repo?: string
  match: RegExp
}

export const PROJECT_LINKS: ProjectLink[] = [
  {
    label: 'Atlas',
    caseStudy: '/projects/atlas-knowledge-agent',
    repo: 'https://github.com/NickZivkovic1993/atlas-knowledge-agent',
    match: /\batlas\b/i,
  },
  {
    label: 'LedgerFlow',
    caseStudy: '/projects/invoice-processing-pipeline',
    repo: 'https://github.com/NickZivkovic1993/invoice-processing-pipeline',
    match: /\bledgerflow\b|invoice[- ]processing/i,
  },
  {
    label: 'Bastion',
    caseStudy: '/projects/azure-access-baseline',
    repo: 'https://github.com/NickZivkovic1993/azure-access-baseline',
    match: /\bbastion\b|access.{0,10}baseline/i,
  },
  {
    label: '3cKOD',
    caseStudy: '/projects/3ckod-website',
    match: /3\s?ckod|3d[- ]print/i,
  },
  {
    label: 'Support triage copilot',
    caseStudy: '/projects/support-triage-copilot',
    match: /triage|support copilot/i,
  },
  {
    label: '.NET modernisation',
    caseStudy: '/projects/legacy-dotnet-modernisation',
    match: /moderni[sz]ation|legacy \.net|\.net framework/i,
  },
]

export function linksFor(answer: string): ProjectLink[] {
  return PROJECT_LINKS.filter((p) => p.match.test(answer)).slice(0, 3)
}
