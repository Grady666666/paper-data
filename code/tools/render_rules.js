#!/usr/bin/env node
/**
 * render_rules.js — generate a human-readable Markdown rendering of every
 * rule in rules_corpus.json, with its per-source evidence trail.
 *
 * Reads: ../paper-D-ScientificData/supplementary/{rules_corpus.json,
 *         divergence_benchmark.json, bibliography.json}
 * Writes: ../paper-D-ScientificData/supplementary/rules_human_readable.md
 *
 * This script is part of the npm test pipeline (see package.json "render"
 * script); it validates that every rule record has the required
 * sources and folio fields, and produces a citable Markdown report.
 */
const fs = require('fs');
const path = require('path');

const SUPP = path.resolve(__dirname, '../../data');

const rules = JSON.parse(fs.readFileSync(path.join(SUPP, 'rules_corpus.json'), 'utf8'));
const div = JSON.parse(fs.readFileSync(path.join(SUPP, 'divergence_benchmark.json'), 'utf8'));
const bib = JSON.parse(fs.readFileSync(path.join(SUPP, 'bibliography.json'), 'utf8'));

const bibById = Object.fromEntries(bib.items.map(b => [b.id, b]));
const divById = Object.fromEntries(div.records.map(d => [d.id, d]));

function fmtSources(srcs) {
  return srcs.map(id => {
    const b = bibById[id];
    const short = b ? `${b.title.split('（')[0].replace(/《|》/g, '')}` : id;
    return `\`${id}\` (${short})`;
  }).join(', ');
}

function fmtLoci(loci) {
  if (!loci || loci.length === 0) return '—';
  return loci.join('; ');
}

const lines = [];
lines.push('# Human-Readable Rule Corpus');
lines.push('');
lines.push(`**Source:** \`rules_corpus.json\` (schema \`rules_corpus.schema.json\`, version ${rules.schema_version})`);
lines.push(`**Count:** ${rules.count} rule branches across 8 school configurations.`);
lines.push('');
lines.push('---');
lines.push('');

rules.rules.forEach(r => {
  lines.push(`## ${r.id} — ${r.parameter} = ${JSON.stringify(r.value)}`);
  lines.push('');
  lines.push(`- **Locus:** ${r.locus}`);
  lines.push(`- **Schools (${r.n_schools}):** ${r.schools.join(', ')}`);
  lines.push(`- **Status:** ${r.status}`);
  lines.push(`- **Sources:** ${fmtSources(r.sources)}`);
  lines.push(`- **Folio:** ${r.folio || '—'}`);
  if (r.divergence_ref && r.divergence_ref.length > 0) {
    lines.push(`- **Divergence refs:** ${r.divergence_ref.join(', ')}`);
    r.divergence_ref.forEach(dvId => {
      const dv = divById[dvId];
      if (dv) {
        lines.push('');
        lines.push(`  **${dvId}** (${dv.tradition}): ${dv.point}`);
        lines.push(`  - Default side: ${fmtSources(dv.evidence?.default?.sources || [])}`);
        lines.push(`    - Loci: ${fmtLoci(dv.evidence?.default?.loci)}`);
        lines.push(`  - Variant side: ${fmtSources(dv.evidence?.variant?.sources || [])}`);
        lines.push(`    - Loci: ${fmtLoci(dv.evidence?.variant?.loci)}`);
        if (dv.type) lines.push(`  - Type: ${dv.type}`);
        lines.push(`  - Verification: ${dv.verif} (default: ${dv.n_sources_default}, variant: ${dv.n_sources_variant})`);
      }
    });
  }
  lines.push('');
  lines.push('---');
  lines.push('');
});

const outPath = path.join(SUPP, 'rules_human_readable.md');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Rendered ${rules.count} rules to ${outPath}`);
console.log(`Validation: all rules have sources (${rules.rules.every(r => r.sources && r.sources.length > 0)});
all rules have folio field (${rules.rules.every(r => 'folio' in r)});
all divergence records have evidence blocks (${div.records.every(d => d.evidence && d.evidence.default && d.evidence.variant)});
all bibliography items have url+accessed fields (${bib.items.every(b => 'url' in b && 'accessed' in b)}`);
