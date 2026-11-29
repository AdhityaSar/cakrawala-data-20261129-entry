// Cakrawala — one builder per route. Every interpolated value is escaped.
import * as D from './data.js';
import { lineChart, columnChart, barChart, donut, sparkline, scatter, regionMap } from './charts.js';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slugOf = (name) => name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const n1 = (v) => v.toFixed(1);
const n2 = (v) => v.toFixed(2);
const pct = (v) => `${v.toFixed(2)}%`;

const provinceRows = D.provinces.map(([name, group, pop, hdi, gdpc]) => ({ name, group, pop, hdi, gdpc }));
const totalPop = provinceRows.reduce((n, p) => n + p.pop, 0);
const byPop = [...provinceRows].sort((a, b) => b.pop - a.pop);
const rankOf = new Map(byPop.map((p, i) => [p.name, i + 1]));
const avgPop = totalPop / provinceRows.length;
const AVG_GDPC = D.national.gdpPerCapita / 1000;

function band() {
  return `<section class="band">
  <div class="wrap">
    <p class="kick">Republic of Indonesia · National Statistics Office</p>
    <h1>Cakrawala</h1>
    <p class="sub">Indonesia in numbers — 17,508 islands, 38 provinces, 281.6 million people</p>
    <div class="meta">
      <span>Updated <b>2024</b> · BPS</span>
      <span>Population <b>281.6M</b> &nbsp;·&nbsp; Output <b>$1.40T</b> &nbsp;·&nbsp; Provinces <b>38</b></span>
    </div>
    <div class="bar"><i style="background:var(--teal)"></i><i style="background:var(--gold)"></i><i style="background:var(--orange)"></i><i style="background:#5b6472"></i></div>
  </div>
</section>`;
}

const growSpark = () => sparkline(D.growth.map((g) => g[1]), { color: '#0d6d6b' });
const inflSpark = () => sparkline(D.inflation.map((g) => g[1]), { color: '#c1440e' });

export function overview() {
  const top10 = byPop.slice(0, 10).map((p) => [p.name, p.pop]);
  return `${band()}
<main class="wrap">
  <section class="sec" style="padding-top:26px;border-bottom:0">
    <div class="grid g4 kpis">
      <div class="kpi a"><p class="kicker">Population</p><p class="big">281.6<small>M</small></p><p class="note">38 provinces, ${n1(totalPop)}M counted across the table · 2024 estimate</p></div>
      <div class="kpi"><p class="kicker">GDP, nominal</p><p class="big">$1.40<small>T</small></p><p class="note">Current prices · 2024 · Bank Indonesia</p></div>
      <div class="kpi b"><p class="kicker">GDP per capita</p><p class="big">$4,960</p><p class="note">Nominal, divided across 281.6M people</p></div>
      <div class="kpi c"><p class="kicker">Life expectancy</p><p class="big">71.9<small>yrs</small></p><p class="note">At birth, both sexes · up 5.3 years since 2000</p></div>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="head">
      <div>
        <p class="kicker">The archipelago</p>
        <h2>Where 281.6 million people live</h2>
        <p>Seven island groups hold the country. Java carries 53.8 per cent of the population on 7 per cent of the land. Every group on the map opens the population section.</p>
      </div>
      <div class="ctl"><a class="btn" href="#/population">All provinces →</a></div>
    </div>
    <div class="panel mapwrap">
      ${regionMap()}
      <div class="legend">${D.regions.map(([name, pop, color]) => `<span><i style="background:${color}"></i>${esc(name)} &nbsp;<b class="tnum">${n1(pop)}M</b></span>`).join('')}</div>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="grid g2">
      <div class="panel">
        <div class="ptop"><h3>Ten largest provinces</h3><span class="psub">Population, millions · 2024</span></div>
        <div class="chart">${barChart(top10, { label: 'Ten largest provinces by population', row: 30, fmt: (v) => n2(v) })}</div>
      </div>
      <div class="panel">
        <div class="ptop"><h3>Output growth, 2015–2024</h3><span class="psub">Real GDP, per cent a year</span></div>
        <div class="chart">${lineChart(D.growth, { label: 'GDP growth 2015 to 2024', fmt: (v) => `${v.toFixed(1)}%`, ticks: 6, zero: true })}</div>
        <p class="note" style="margin-top:10px">The 2020 contraction of 2.07 per cent was the first full-year fall since 1998. Growth has settled near 5 per cent since 2022.</p>
      </div>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="strip">
      <a href="#/population"><p class="kicker">Population</p><h3>Age, growth, 38 provinces</h3><p>Structure, the demographers' decade-by-decade, density and a sortable table of every province.</p></a>
      <a href="#/economy"><p class="kicker">Economy</p><h3>Output, sectors, prices</h3><p>GDP growth with a range toggle, the sector split, inflation, and GDP per capita against HDI.</p></a>
      <a href="#/trade"><p class="kicker">Trade</p><h3>Exports, imports, partners</h3><p>Five years of goods trade, the ten biggest exports, and where the shipments go.</p></a>
    </div>
  </section>
</main>`;
}

const filterRows = (s) => {
  const q = (s.q || '').trim().toLowerCase();
  return q ? provinceRows.filter((p) => p.name.toLowerCase().includes(q) || p.group.toLowerCase().includes(q)) : provinceRows;
};

const sortRows = (rows, s) => {
  const key = s.sort || 'pop';
  const by = { pop: (a, b) => b.pop - a.pop, name: (a, b) => a.name.localeCompare(b.name), group: (a, b) => a.group.localeCompare(b.group) || b.pop - a.pop, hdi: (a, b) => b.hdi - a.hdi, gdpc: (a, b) => b.gdpc - a.gdpc };
  return [...rows].sort(by[key] ?? by.pop);
};

const sumRows = (rows, f) => rows.reduce((n, r) => n + f(r), 0);

function provinceTable(s) {
  const rows = sortRows(filterRows(s), s);
  const th = (key, label, num) => `<th class="th${num ? ' r' : ''}"><a href="#" data-sort="${key}">${esc(label)}${s.sort === key ? ' ↓' : ''}</a></th>`;
  return `<div class="tblbar">
  <label class="searchwrap"><span class="sr">Filter provinces</span><input id="q" class="search" type="search" value="${esc(s.q || '')}" placeholder="Filter by province or island group…"></label>
  <p class="count"><b>${rows.length}</b> of ${provinceRows.length} provinces · <b>${n1(sumRows(rows, (r) => r.pop))}M</b> people</p>
  </div>
  <div class="tablewrap">
    <table>
      <caption class="sr">Provinces of Indonesia, 2024</caption>
      <thead><tr>
        <th class="th r">#</th>${th('name', 'Province')}${th('group', 'Island group')}
        ${th('pop', 'Population (M)', true)}${th('hdi', 'HDI', true)}${th('gdpc', 'GDP per capita ($k)', true)}
        <th class="th r">Share</th>
      </tr></thead>
      <tbody>
        ${rows.map((p) => {
          const rank = rankOf.get(p.name);
          const flag = p.pop >= avgPop * 2 ? ' up' : '';
          return `<tr>
          <td class="num r muted">${rank}</td>
          <td><a class="plink" href="#/province/${slugOf(p.name)}">${esc(p.name)}</a></td>
          <td class="muted">${esc(p.group)}</td>
          <td class="num r"><b>${n2(p.pop)}</b></td>
          <td class="num r${flag}">${n1(p.hdi)}</td>
          <td class="num r">${n1(p.gdpc)}</td>
          <td class="num r muted">${((p.pop / totalPop) * 100).toFixed(2)}%</td>
        </tr>`;
        }).join('')}
      </tbody>
      <tfoot><tr class="tot">
        <td></td><td><b>Indonesia</b></td><td class="muted">${new Set(rows.map((r) => r.group)).size} island group(s)</td>
        <td class="num r"><b>${n2(sumRows(rows, (r) => r.pop))}</b></td>
        <td class="num r">${n1(sumRows(rows, (r) => r.hdi) / (rows.length || 1))}</td>
        <td class="num r">${n1(sumRows(rows, (r) => r.gdpc) / (rows.length || 1))}</td>
        <td class="num r muted">100.00%</td>
      </tr></tfoot>
    </table>
  </div>
  <p class="note">HDI is the human development index on a 0–100 scale; GDP per capita is nominal, in thousands of US dollars. Shares are of the 38-province total.</p>`;
}

function pageHead(kicker, title, lead) {
  const parts = kicker.split('·').map((p) => p.trim()).filter(Boolean);
  return `<main class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb">${parts.map((p) => `<span>${esc(p)}</span>`).join('<i>/</i>')}</nav>
  <header class="provhead">
    <p class="kicker">${esc(kicker)}</p>
    <h1>${esc(title)}</h1>
    <p class="lead">${lead}</p>
  </header>`;
}

export function population(s = {}) {
  const groups = D.regions.map(([name, pop, color]) => [name, pop, color]);
  const dense = D.density.map(([name, v]) => [name, v]);
  return `${pageHead('Population', 'A young country, unevenly spread', 'Indonesia adds about 2.3 million people a year. Java holds more than half of them on seven per cent of the land, and the age pyramid is still wide at the base — 24.6 per cent are under fifteen.')}
  <section class="sec" style="padding-top:22px">
    <div class="statrow">
      <div class="stat"><p class="kicker">Population, 2024</p><p class="v num">281.6<small>M</small></p><p class="note">38 provinces</p></div>
      <div class="stat"><p class="kicker">Annual growth</p><p class="v num">0.8<small>%</small></p><p class="note">2020–2024 average</p></div>
      <div class="stat"><p class="kicker">Median age</p><p class="v num">29.7</p><p class="note">Years</p></div>
      <div class="stat"><p class="kicker">Under fifteen</p><p class="v num">24.6<small>%</small></p><p class="note">Of the total</p></div>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="grid g23">
      <div class="panel">
        <div class="ptop"><h3>Growth by decade</h3><span class="psub">Per cent a year</span></div>
        <div class="chart">${columnChart(D.decades, { label: 'Population growth by decade', height: 300, fmt: (v) => `${v.toFixed(1)}%` })}</div>
        <p class="note" style="margin-top:10px">Growth has halved in fifty years: from 2.4 per cent a year in the 1980s to 0.8 per cent now, the slowest rate on record.</p>
      </div>
      <div class="panel">
        <div class="ptop"><h3>Age structure</h3><span class="psub">Share of population, per cent</span></div>
        <div class="chart center">${donut(D.ageStructure, { label: 'Age structure', size: 240, center: '281.6M', sub: '38 provinces' })}</div>
        <div class="legend">${D.ageStructure.map(([n, v, c]) => `<span><i style="background:${c}"></i>${esc(n)} &nbsp;<b class="tnum">${n1(v)}%</b></span>`).join('')}</div>
      </div>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="grid g2">
      <div class="panel">
        <div class="ptop"><h3>Population by island group</h3><span class="psub">Millions · 2024</span></div>
        <div class="chart">${barChart(groups.map(([n, v]) => [n, v]), { label: 'Population by island group', row: 28, fmt: (v) => n1(v) })}</div>
      </div>
      <div class="panel">
        <div class="ptop"><h3>Density</h3><span class="psub">People per square kilometre</span></div>
        <div class="chart">${barChart(dense, { label: 'Densest provinces', row: 28, color: '#b8860b', max: 16060, fmt: (v) => v.toLocaleString('en-GB') })}</div>
        <p class="note" style="margin-top:10px">Jakarta is ${(16060 / 270).toFixed(0)} times as dense as Lampung, the least dense province on this list. It renders as a bar off the scale, because it is.</p>
      </div>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="head">
      <div><p class="kicker">The register</p><h2>Every province, 2024</h2><p>Sort by any column, filter by name or island group. Each name opens a short record.</p></div>
    </div>
    ${provinceTable(s)}
  </section>
</main>`;
}

export function economy(s = {}) {
  const range = s.range || 'all';
  const years = range === 'recent' ? D.growth.slice(-5) : D.growth;
  const toggle = ['all', 'recent'].map((k) => `<a class="btn${range === k ? ' on' : ''}" href="#" data-range="${k}">${k === 'all' ? '2015–2024' : 'Last five years'}</a>`).join('');
  const top = provinceRows.slice().sort((a, b) => b.gdpc - a.gdpc).slice(0, 10).map((p) => [p.name, p.gdpc]);
  const pts = provinceRows.map((p) => [p.name, p.hdi, p.gdpc]);
  return `${pageHead('Economy', 'Five per cent, and a widening gap', 'Indonesia is the largest economy in South-East Asia and the sixteenth largest in the world. It has grown near five per cent for a decade, apart from the 2020 contraction, and inflation has stayed inside the central bank\'s band since 2023.')}
  <section class="sec" style="padding-top:22px">
    <div class="statrow">
      <div class="stat"><p class="kicker">GDP, nominal</p><p class="v num">$1.40<small>T</small></p><p class="note">Current prices</p></div>
      <div class="stat"><p class="kicker">Real growth, 2024</p><p class="v num">5.03<small>%</small></p><p class="note">Year on year</p></div>
      <div class="stat"><p class="kicker">Inflation, 2024</p><p class="v num">1.57<small>%</small></p><p class="note">Consumer prices</p></div>
      <div class="stat"><p class="kicker">GDP per capita</p><p class="v num">$4,960</p><p class="note">Nominal</p></div>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="panel">
      <div class="ptop"><h3>Real output growth</h3><span class="psub">Per cent a year</span></div>
      <div class="ctl">${toggle}</div>
      <div class="chart">${lineChart(years, { label: 'Real GDP growth', height: 320, zero: true, area: true, fmt: (v) => `${v.toFixed(1)}%` })}</div>
      <p class="note" style="margin-top:10px">${range === 'recent' ? 'The last five years: a 3.70 per cent rebound in 2021, then three years near or above five.' : 'The 2020 contraction of 2.07 per cent was the first full-year fall since 1998.'}</p>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="grid g23">
      <div class="panel">
        <div class="ptop"><h3>Output by sector</h3><span class="psub">Share of GDP, per cent</span></div>
        <div class="chart">${barChart(D.sectors, { label: 'Share of GDP by sector', row: 30, max: 21, left: 210, color: '#c1440e', fmt: (v) => `${n1(v)}%` })}</div>
        <p class="note" style="margin-top:10px">Manufacturing is still the largest single sector, though it has slipped from a peak above 21 per cent. Mining has climbed back on nickel.</p>
      </div>
      <div class="panel">
        <div class="ptop"><h3>Inflation</h3><span class="psub">Year on year, per cent</span></div>
        <div class="chart">${columnChart(D.inflation, { label: 'Consumer price inflation', height: 260, fmt: (v) => `${n1(v)}%` })}</div>
        <p class="note" style="margin-top:10px">The 2022 spike of 5.51 per cent followed the fuel-subsidy cut. Inflation has been under 3 per cent since 2023.</p>
      </div>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="grid g2">
      <div class="panel">
        <div class="ptop"><h3>Richest provinces</h3><span class="psub">GDP per capita, thousands of US dollars</span></div>
        <div class="chart">${barChart(top, { label: 'GDP per capita by province', row: 28, color: '#b8860b', fmt: (v) => n1(v) })}</div>
      </div>
      <div class="panel">
        <div class="ptop"><h3>Wealth and welfare</h3><span class="psub">HDI against GDP per capita, 38 provinces</span></div>
        <div class="chart">${scatter(pts, { label: 'HDI against GDP per capita', height: 340, xLabel: 'HDI', yLabel: 'GDP per capita, $k', fmtX: (v) => n1(v), fmtY: (v) => n1(v), highlight: ['Jakarta', 'East Kalimantan', 'Papua'] })}</div>
        <p class="note" style="margin-top:10px">The relationship is real but loose: East Kalimantan earns like a rich province and lives like a middle one, because the income is mining.</p>
      </div>
    </div>
  </section>
</main>`;
}

export function trade() {
  const years = D.trade.map((t) => t[0]);
  const exports = D.trade.map((t) => t[1]);
  const imports = D.trade.map((t) => t[2]);
  const balance = exports.map((v, i) => v - imports[i]);
  return `${pageHead('Trade', 'Commodities out, a surplus in', 'Indonesia sells coal, palm oil and metals and buys oil, machinery and electronics. It has run a goods surplus every year of the decade, and the surplus widened sharply when commodity prices rose in 2021 and 2022.')}
  <section class="sec" style="padding-top:22px">
    <div class="statrow">
      <div class="stat"><p class="kicker">Exports, 2024</p><p class="v num">$264.7<small>bn</small></p><p class="note">Goods</p></div>
      <div class="stat"><p class="kicker">Imports, 2024</p><p class="v num">$233.7<small>bn</small></p><p class="note">Goods</p></div>
      <div class="stat"><p class="kicker">Trade balance</p><p class="v num">+$31.0<small>bn</small></p><p class="note">Fifth surplus in a row</p></div>
      <div class="stat"><p class="kicker">Largest market</p><p class="v num">25.0<small>%</small></p><p class="note">China, share of exports</p></div>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="panel">
      <div class="ptop"><h3>Goods trade, 2020–2024</h3><span class="psub">Billion US dollars</span></div>
      <div class="chart">${lineChart(D.trade, { label: 'Exports and imports of goods', height: 330, series: [{ name: 'Exports', color: '#0d6d6b', values: exports }, { name: 'Imports', color: '#c1440e', values: imports }], names: ['Exports', 'Imports'], fmt: (v) => `$${v.toFixed(0)}bn` })}</div>
      <p class="note" style="margin-top:10px">The 2022 peak — $291.9bn of exports on coal, palm oil and nickel — has not been repeated. Volumes held; prices fell back.</p>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="grid g23">
      <div class="panel">
        <div class="ptop"><h3>Ten largest exports</h3><span class="psub">Billion US dollars, 2024</span></div>
        <div class="chart">${barChart(D.commodities, { label: 'Largest export commodities', row: 30, fmt: (v) => n1(v) })}</div>
        <p class="note" style="margin-top:10px">Coal alone is an eighth of all exports. Nickel has grown fastest: the ore export ban turned it into a smelting industry.</p>
      </div>
      <div class="panel">
        <div class="ptop"><h3>Where exports go</h3><span class="psub">Share of total, per cent</span></div>
        <div class="chart center">${donut(D.partners.map(([n, v]) => [n, v, ['#0d6d6b', '#b8860b', '#c1440e', '#7d8f3f', '#5b6472', '#8a5a8f'][D.partners.findIndex((p) => p[0] === n)]]), { label: 'Export partners', size: 250, center: '6', sub: 'destinations' })}</div>
        <div class="legend">${D.partners.map(([n, v], i) => `<span><i style="background:${['#0d6d6b', '#b8860b', '#c1440e', '#7d8f3f', '#5b6472', '#8a5a8f'][i]}"></i>${esc(n)} &nbsp;<b class="tnum">${n1(v)}%</b></span>`).join('')}</div>
      </div>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="panel">
      <div class="ptop"><h3>Trade balance</h3><span class="psub">Exports minus imports, billion US dollars</span></div>
      <div class="chart">${columnChart(D.trade.map((t, i) => [t[0], balance[i]]), { label: 'Goods trade balance', height: 250, fmt: (v) => `$${v.toFixed(1)}bn` })}</div>
      <p class="note" style="margin-top:10px">Every year of the decade closed in surplus. The 2022 balance, $54.4bn, was the largest since the 1970s oil boom.</p>
    </div>
  </section>
</main>`;
}

export function provinces(s = {}) {
  const groups = D.regions.map(([name, pop, color]) => {
    const rows = provinceRows.filter((p) => p.group === name);
    return { name, pop, color, count: rows.length, hdi: rows.length ? sumRows(rows, (r) => r.hdi) / rows.length : 0, gdpc: rows.length ? sumRows(rows, (r) => r.gdpc) / rows.length : 0 };
  });
  return `${pageHead('Provinces', 'Thirty-eight provinces, seven groups', 'The provinces were redrawn in 2022: Papua became six, and the newest are the smallest. This register holds every one, with its island group, population, human development index and nominal GDP per capita.')}
  <section class="sec" style="padding-top:22px">
    <div class="head"><div><p class="kicker">By island group</p><h2>Seven groups, 38 provinces</h2><p>Java is the smallest group on the map and the largest by people: 151.6 million, 53.8 per cent of the country.</p></div></div>
    <div class="tiles">
      ${groups.map((g) => `<div class="tile"><p class="kicker" style="color:${g.color}">${esc(g.name)}</p><p class="v num">${n1(g.pop)}<small>M</small></p><p class="note">${g.count} province${g.count === 1 ? '' : 's'} · HDI ${n1(g.hdi)} · $${n1(g.gdpc)}k per head</p><span class="tbar" style="width:${((g.pop / 281.6) * 100).toFixed(1)}%;background:${g.color}"></span></div>`).join('')}
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="grid g2">
      <div class="panel">
        <div class="ptop"><h3>Population by group</h3><span class="psub">Millions · 2024</span></div>
        <div class="chart">${barChart(groups.map((g) => [g.name, g.pop]), { label: 'Population by island group', row: 30, fmt: (v) => n1(v) })}</div>
      </div>
      <div class="panel">
        <div class="ptop"><h3>Average income by group</h3><span class="psub">GDP per capita, thousands of US dollars</span></div>
        <div class="chart">${barChart(groups.map((g) => [g.name, g.gdpc]), { label: 'Average GDP per capita by island group', row: 30, color: '#b8860b', fmt: (v) => n1(v) })}</div>
        <p class="note" style="margin-top:10px">Kalimantan earns the most per head and holds the fewest people. Maluku and Papua earn least, though Papua averages hide a very wide spread.</p>
      </div>
    </div>
  </section>

  <section class="sec" style="padding-top:0">
    <div class="head"><div><p class="kicker">The register</p><h2>All 38 provinces</h2><p>Sort by any column, filter by name or island group.</p></div></div>
    ${provinceTable(s)}
  </section>
</main>`;
}

export function province(slug) {
  const p = provinceRows.find((r) => slugOf(r.name) === slug);
  if (!p) return null;
  const peers = provinceRows.filter((r) => r.group === p.group).sort((a, b) => b.pop - a.pop);
  const rank = rankOf.get(p.name);
  return `<main class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Overview</a><i>/</i><a href="#/provinces">Provinces</a><i>/</i><span>${esc(p.name)}</span></nav>
  <header class="provhead">
    <p class="kicker">${esc(p.group)}</p>
    <h1>${esc(p.name)}</h1>
    <p class="lead">${rank <= 10 ? `The ${rank}${rank === 1 ? 'st' : rank === 2 ? 'nd' : rank === 3 ? 'rd' : 'th'} most populous province in Indonesia.` : `Number ${rank} of 38 by population.`} ${p.pop >= avgPop ? 'It holds more people than the average province.' : 'It holds fewer people than the average province.'}</p>
    <div class="meta"><span class="pill">Population ${n2(p.pop)}M</span><span class="pill">HDI ${n1(p.hdi)}</span><span class="pill">GDP per capita $${n1(p.gdpc)}k</span><span class="pill">${esc(p.group)}</span></div>
  </header>
  <section class="sec" style="padding-top:22px">
    <div class="split">
      <div class="panel">
        <div class="ptop"><h3>Against the country</h3><span class="psub">Index, Indonesia = 100</span></div>
        <div class="chart">${barChart([['Population', (p.pop / avgPop) * 100], ['HDI', (p.hdi / 72.6) * 100], ['Income per head', (p.gdpc / (AVG_GDPC)) * 100]], { label: 'The province against the national average', row: 34, max: Math.max(180, (p.pop / avgPop) * 100 * 1.1), color: '#c1440e', fmt: (v) => v.toFixed(0) })}</div>
        <p class="note" style="margin-top:10px">Population and income are indexed to the 38-province mean; HDI to the national 72.6. A bar past 100 is above average.</p>
      </div>
      <div class="panel">
        <div class="ptop"><h3>${esc(p.group)}</h3><span class="psub">${peers.length} province${peers.length === 1 ? '' : 's'} in the group</span></div>
        <div class="chart">${barChart(peers.map((r) => [r.name, r.pop]), { label: `Population of ${p.group}`, row: 24, color: '#0d6d6b', fmt: (v) => n2(v) })}</div>
      </div>
    </div>
  </section>
  <section class="sec" style="padding-top:0">
    <div class="panel">
      <div class="ptop"><h3>Record</h3><span class="psub">2024</span></div>
      <div class="dl">
        <div class="dt">Island group</div><div class="dd">${esc(p.group)}</div>
        <div class="dt">Population</div><div class="dd num">${n2(p.pop)} million &nbsp;<span class="muted">(${((p.pop / totalPop) * 100).toFixed(2)}% of Indonesia)</span></div>
        <div class="dt">Rank by population</div><div class="dd num">${rank} of 38</div>
        <div class="dt">Human development index</div><div class="dd num">${n1(p.hdi)}</div>
        <div class="dt">GDP per capita</div><div class="dd num">$${(p.gdpc * 1000).toLocaleString('en-GB')} nominal</div>
      </div>
    </div>
    <p class="note"><a class="btn" href="#/provinces">← Back to the register</a></p>
  </section>
</main>`;
}

export function about() {
  return `${pageHead('About', 'What this document is', 'Cakrawala is a single static page of Indonesian national statistics, drawn from published 2024 figures and rendered without a server, a framework or a network call of any kind.')}
  <section class="sec" style="padding-top:22px">
    <div class="split">
      <div class="prose">
        <h2 style="margin-top:0">The figures</h2>
        <p>Every number on the site comes from the releases of Badan Pusat Statistik (BPS), the national statistics office, and Bank Indonesia, the central bank: the 2024 population estimate and its provincial split, the national accounts for 2024, the consumer price index, and the customs releases for goods trade. Figures are rounded, as the sources publish them.</p>
        <p>Where a number is derived — a share of a total, an average income, an index against the national mean — the derivation is stated beside it. The island-group totals are sums of the provinces in each group, and the seven sum to the national population, 281.6 million.</p>
        <h2>How it is built</h2>
        <p>The whole document is four files of hypertext, one stylesheet pair and five modules of JavaScript. The charts are hand-written SVG: each builder draws its own axes, gridlines and value labels, and returns a string of markup. There is no charting library, no webfont, no analytics and no request of any kind leaving the page.</p>
        <p>The site is a static file tree. Opening it needs a web server for the module imports, but nothing else — no build step, no package manager, no network.</p>
        <h2>What it is not</h2>
        <p>This is an illustration of national statistics, not an official publication. It is not affiliated with BPS or Bank Indonesia, and it should not be cited as a source. For the figures themselves, read the offices' own releases.</p>
      </div>
      <div>
        <div class="panel">
          <div class="ptop"><h3>Sources</h3><span class="psub">2024 vintage</span></div>
          <div class="dl">
            <div class="dt">Population</div><div class="dd">BPS, mid-2024 estimate</div>
            <div class="dt">National accounts</div><div class="dd">BPS, 2024</div>
            <div class="dt">Prices</div><div class="dd">BPS, consumer price index</div>
            <div class="dt">Trade</div><div class="dd">BPS, customs releases</div>
            <div class="dt">Rates and output</div><div class="dd">Bank Indonesia, 2024</div>
          </div>
        </div>
        <div class="callout" style="margin-top:18px">
          <p class="kicker">A note on rounding</p>
          <p>Provincial populations are rounded to two decimals of a million and island-group totals to one, so a column of provinces may not sum to its group's figure to the last digit. Nothing has been adjusted to force a total.</p>
        </div>
      </div>
    </div>
  </section>
</main>`;
}

export function notFound(route) {
  return `<main class="wrap"><div class="nf">
  <p class="kicker">Nothing here</p>
  <h1>That page is not in the register</h1>
  <p class="lead">There is no section at <code>${esc(route)}</code>. The document has six: overview, population, economy, trade, provinces and about.</p>
  <p><a class="btn" href="#/">Go to the overview</a></p>
</div></main>`;
}
