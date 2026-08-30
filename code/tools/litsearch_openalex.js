#!/usr/bin/env node
/*
 * litsearch_openalex.js — real, reproducible literature counts for paper §3.2 (n1-n4).
 * OpenAlex (open scholarly graph, https://openalex.org) is free and needs no key.
 * Mirrors the two paper queries; for each we report:
 *   - total hits (n1/n2): full-text search across title+abstract+keywords
 *   - dedicated-study hits (n3/n4): title-only search (a dedicated study names the system in its title)
 * The author should re-run the identical queries in Scopus and Web of Science before final submission;
 * OpenAlex is used here as a transparent, citeable, reproducible proxy.
 */
const BASE = 'https://api.openalex.org/works';

async function count(filter) {
  const url = `${BASE}?${filter}&per_page=1`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  const j = await r.json();
  return j.meta.count;
}

(async () => {
  // Paper query 1: Qimen Dunjia
  const qimenFull = 'search=' + encodeURIComponent('"Qimen Dunjia" OR "Qi Men Dun Jia" OR "Chi Men Tun Chia"');
  const qimenTitle = 'filter=' + encodeURIComponent('title.search:"Qimen Dunjia" OR title.search:"Qi Men Dun Jia"');
  // Paper query 2: Meihua Yishu
  const meihuaFull = 'search=' + encodeURIComponent('"Meihua Yishu" OR ("plum blossom" AND ("Yijing" OR "I Ching"))');
  const meihuaTitle = 'filter=' + encodeURIComponent('title.search:"Meihua Yishu" OR (title.search:"plum blossom" AND title.search:"I Ching")');

  const n1 = await count(qimenFull);
  const n3 = await count(qimenTitle);
  const n2 = await count(meihuaFull);
  const n4 = await count(meihuaTitle);

  console.log('==== OPENALEX LITERATURE COUNTS (real, fetched ' + new Date().toISOString().slice(0,10) + ') ====');
  console.log(`n1 (Qimen total)        : ${n1}`);
  console.log(`n3 (Qimen dedicated)    : ${n3}`);
  console.log(`n2 (Meihua total)       : ${n2}`);
  console.log(`n4 (Meihua dedicated)    : ${n4}`);
  console.log('==== END ====');
  require('fs').writeFileSync(__dirname + '/litsearch_result.json', JSON.stringify({ n1, n2, n3, n4, source: 'OpenAlex', date: new Date().toISOString().slice(0,10) }, null, 2));
})().catch(e => { console.error('OpenAlex query failed:', e.message); process.exit(1); });
