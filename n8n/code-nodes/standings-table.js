// n8n Code node — Standings -> WordPress table (no LLM)
// Build a WordPress-ready standings table from API-Football data.
// Adjust field paths if you use a different provider.

const data = $input.first().json;

const table = data.response?.[0]?.league?.standings?.[0] ?? data.standings ?? [];
const leagueName = data.response?.[0]?.league?.name ?? 'League';

const headers = ['#', 'Team', 'P', 'W', 'D', 'L', 'GD', 'Pts'];
let html = `<h2>${leagueName} — Standings</h2>`;
html += '<table><thead><tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr></thead><tbody>';

for (const t of table) {
  html += '<tr>'
    + `<td>${t.rank}</td>`
    + `<td>${t.team?.name ?? ''}</td>`
    + `<td>${t.all?.played ?? ''}</td>`
    + `<td>${t.all?.win ?? ''}</td>`
    + `<td>${t.all?.draw ?? ''}</td>`
    + `<td>${t.all?.lose ?? ''}</td>`
    + `<td>${t.goalsDiff ?? ''}</td>`
    + `<td><strong>${t.points ?? ''}</strong></td>`
    + '</tr>';
}
html += '</tbody></table>';

return [{ json: {
  status: 'draft',
  title: `${leagueName} Standings — ${new Date().toLocaleDateString('en-GB')}`,
  content: html,
  categories: ['Standings'],
  tags: [leagueName, 'standings', 'table']
}}];
