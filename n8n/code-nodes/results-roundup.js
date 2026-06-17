// n8n Code node — Results roundup -> WordPress (no LLM)
// Build a results roundup grouped by league from a fixtures endpoint.

const data = $input.first().json;
const fixtures = data.response ?? [];

const byLeague = {};
for (const f of fixtures) {
  const lg = f.league?.name ?? 'Other';
  (byLeague[lg] ??= []).push(f);
}

let html = '';
for (const [lg, games] of Object.entries(byLeague)) {
  html += `<h3>${lg}</h3><ul>`;
  for (const g of games) {
    const h = g.teams?.home?.name, a = g.teams?.away?.name;
    const hs = g.goals?.home ?? '-', as = g.goals?.away ?? '-';
    html += `<li>${h} ${hs}–${as} ${a}</li>`;
  }
  html += '</ul>';
}

return [{ json: {
  status: 'draft',
  title: `Results Roundup — ${new Date().toLocaleDateString('en-GB')}`,
  content: html || '<p>No fixtures for this period.</p>',
  categories: ['Results'],
  tags: ['results', 'scores']
}}];
