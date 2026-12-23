#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────
// build-content.mjs — pipeline contenu (spec v2 §A.2)
// Lit les banques sources (content/banks/*.json à la racine du monorepo),
// vérifie la forme minimale, puis émet apps/web/public/content/<theme>.v<n>.json
// (immutables, servis en clair — F-9).
// La VALIDATION MÉTIER complète (mêmes règles que l'exécution) est assurée
// par tests/banks.test.ts via engine/validateBanks — CI bloquante.
// ─────────────────────────────────────────────────────────────
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const webRoot = join(here, '..');
const repoRoot = join(webRoot, '..', '..');
const srcDir = join(repoRoot, 'content', 'banks');
const i18nDir = join(repoRoot, 'content', 'i18n', 'banks'); // banques traduites (EN, ES) : hors validateur FR
const outDir = join(webRoot, 'public', 'content');

if (!existsSync(srcDir)) {
  console.error(`✗ Répertoire source introuvable : ${srcDir}`);
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });

let count = 0;
const files = [
  ...readdirSync(srcDir).filter((f) => f.endsWith('.json')).map((f) => join(srcDir, f)),
  ...(existsSync(i18nDir) ? readdirSync(i18nDir).filter((f) => f.endsWith('.json')).map((f) => join(i18nDir, f)) : []),
];
for (const src of files) {
  const file = src.split('/').pop();
  const raw = JSON.parse(readFileSync(src, 'utf8'));
  if (typeof raw.theme !== 'string' || !Number.isInteger(raw.contentVersion)) {
    console.error(`✗ ${file} : theme/contentVersion invalides`);
    process.exit(1);
  }
  if (!Array.isArray(raw.prompts) || typeof raw.sheets !== 'object' || raw.sheets === null) {
    console.error(`✗ ${file} : prompts/sheets invalides`);
    process.exit(1);
  }
  const out = join(outDir, `${raw.theme}.v${raw.contentVersion}.json`);
  writeFileSync(out, JSON.stringify(raw)); // sans espaces : moitié moins lourd à lire sur un téléphone
  // Manifeste pour le chargeur (theme → version courante)
  const manifestPath = join(outDir, 'manifest.json');
  const manifest = existsSync(manifestPath)
    ? JSON.parse(readFileSync(manifestPath, 'utf8'))
    : {};
  manifest[raw.theme] = { contentVersion: raw.contentVersion, prompts: raw.prompts.length };
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`✓ ${file} → public/content/${raw.theme}.v${raw.contentVersion}.json (${raw.prompts.length} prompts)`);
  count++;
}
console.log(`\n${count} banque(s) publiée(s).`);

// ── Fichier léger pour À l'envers (express-<langue>.v1.json) ──
// Par question : le texte sans « Nomme », jusqu'à 3 réponses par palier de la
// plus rare à la plus connue, et les questions trop proches pour servir de
// mauvaise réponse (elles acceptent aussi au moins deux de ces réponses).
// Une réponse qui reprend un mot de la question (« Bataille de Verdun » pour
// « Une bataille de… ») donnerait la solution : elle est écartée.
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
for (const [lang, file] of [['fr', 'general'], ['en', 'general-en'], ['es', 'general-es']]) {
  const manifest = JSON.parse(readFileSync(join(outDir, 'manifest.json'), 'utf8'));
  const bank = JSON.parse(readFileSync(join(outDir, `${file}.v${manifest[file].contentVersion}.json`), 'utf8'));
  const picked = bank.prompts.filter((p) => p.difficulty !== 'hard').flatMap((p) => {
    const entries = bank.sheets[p.id].entries;
    const text = p.text.replace(/^(Nomme|Name|Nombra a|Nombra) /, '').replace(/ \([^)]*\)/g, '');
    const stems = (s) => s.split(/[\s'’-]+/).map(norm).filter((w) => w.length >= 4).map((w) => w.slice(0, 5));
    const given = new Set(stems(text));
    const of = (tier) => entries.filter((e) => e.tier === tier && !stems(e.answer).some((s) => given.has(s))).slice(0, 3).map((e) => e.answer[0].toUpperCase() + e.answer.slice(1));
    const clues = [of('t5').length ? of('t5') : of('t6'), of('t4'), of('t3'), of('t2'), of('t1')];
    if (clues.some((c) => c.length === 0)) return [];
    const known = new Set(entries.flatMap((e) => [e.answer, ...e.aliases].map(norm)));
    return [{ id: p.id, text: text[0].toUpperCase() + text.slice(1), clues, known }];
  }).filter((p, i, all) => all.findIndex((o) => o.text === p.text) === i); // la banque a quelques questions en double
  const prompts = picked.map(({ known, ...p }, i) => ({
    ...p,
    near: picked.flatMap((o, j) => (j !== i && p.clues.flat().filter((a) => o.known.has(norm(a))).length >= 2 ? [j] : [])),
  }));
  writeFileSync(join(outDir, `express-${lang}.v1.json`), JSON.stringify(prompts));
  console.log(`✓ express-${lang}.v1.json (${prompts.length} questions)`);
}
