# Master Prompt: Build Full Credit Card Benefits Scraper + Migration Plan

Copy/paste everything below into Claude/Cursor/another coding agent.

---

You are a senior scraping + data-engineering agent.  
Your task is to **design and implement a full credit-card benefits scraping system** that can be reused in a new app, based on this existing codebase.

## Context

This project is a credit-card recommendation app with:
- `public/cards.csv` as a key source of truth
- existing crawler tooling for card verification and benefits checks
- a dev UX page for running crawler operations

Primary folders and files to inspect first:
- `app/dev-ux/page.tsx`
- `app/api/dev-ux/run-benefits/route.ts`
- `app/api/dev-ux/run-card-crawler/route.ts`
- `app/api/dev-ux/update-calculator-benefits/route.ts`
- `scripts/fetch-calculator-cards-grok.ts`
- `scripts/CRAWLER_PLAN.md`
- `public/cards.csv`
- any `scripts/crawlers/*` or crawler-related scripts

## Goal

Build a robust, reusable system that:

1. Scrapes **every bank / every card URL** in scope.
2. Extracts and normalizes:
   - annual fee
   - reward earn structure (e.g. 3x dining, 5x portal, etc.)
   - recurring credits (hotel, rideshare, dining, streaming, travel, etc.)
   - lounge benefits
   - notable protections/perks (if valuated or categorically relevant)
3. Detects:
   - deleted benefits (was in prior dataset, no longer present)
   - changed benefits (label/value/terms changed)
   - newly added benefits
4. Produces output in machine-usable format:
   - CSV for tabular operations
   - JSON for app/API integration
5. Includes a clean pathway to repurpose this in a **new websocket-driven app**.

## What to implement

### A) Scraper core (modular architecture)

Create a modular architecture with:
- shared pipeline runner
- per-bank adapters/parsers
- normalization layer
- diff/comparison layer
- exporters (CSV + JSON)

Use this shape:
- `scraper/core/*` (shared runtime, fetching, normalization, diffing)
- `scraper/banks/*` (issuer-specific parsing logic)
- `scraper/config/*` (card source registry, selector overrides, parser rules)
- `scraper/output/*` (generated artifacts)

If this repo already has equivalent structure, extend rather than duplicate.

### B) Canonical normalized data model

Define a strict schema like:

```ts
type BenefitCategory = "travel" | "dining" | "lifestyle" | "lounge" | "insurance" | "other";

interface NormalizedBenefit {
  id: string;                // stable slug
  label: string;             // human-readable
  category: BenefitCategory;
  value_usd_annual?: number; // normalized annual value if known
  value_text?: string;       // raw value phrase if uncertain
  cadence?: "monthly" | "semiannual" | "annual" | "one-time" | "unknown";
  source_text: string;       // evidence snippet
  source_url: string;
  confidence: number;        // 0-1
}

interface NormalizedCardSnapshot {
  card_id: string;           // internal stable id
  card_name: string;
  issuer: string;
  product_url: string;
  annual_fee_usd?: number;
  rewards_summary: string[]; // normalized reward bullets
  benefits: NormalizedBenefit[];
  scraped_at: string;        // ISO timestamp
}
```

### C) LLM-assisted enrichment (optional but integrated)

Use LLM only for:
- cleaning noisy text
- mapping raw perk language to normalized categories
- converting benefit text into annualized value where possible
- generating “change summary”

Never rely on LLM alone when deterministic extraction is possible.
Keep source evidence snippets for every output record.

### D) Full change detection

Given a previous snapshot and current snapshot:
- `added_benefits[]`
- `removed_benefits[]`
- `changed_benefits[]` (label/value/cadence/description changes)
- fee changes
- rewards-structure changes

Export:
- `benefits_diff.json`
- `benefits_diff.csv`
- optional markdown summary report

### E) One-command execution

Implement one command that runs the whole flow:

```bash
npm run scraper:benefits:all
```

And optional scoped runs:

```bash
npm run scraper:benefits -- --issuer "Chase"
npm run scraper:benefits -- --card-id "amex-business-platinum"
```

### F) Dev UX integration

Extend existing `/dev-ux` page to support:
- Run all benefits refresh
- Run selected cards
- Add temporary custom card URL
- Preview diff before write
- Approve/apply changes
- show counts: added/removed/changed by card
- export links to latest JSON/CSV

### G) Write-back support (safe mode)

Add a controlled write-back mode for updating app datasets:
- preview-only default
- explicit apply step
- backup prior file before write
- log changed card IDs

### H) Resilience requirements

Implement:
- retries + backoff
- per-domain rate limiting
- robust HTML parsing fallback
- JS-render fallback strategy (Playwright only when needed)
- noisy content filtering (cookie banners, nav text)
- detailed error codes:
  - FETCH_ERROR
  - PARSE_ERROR
  - VALIDATION_ERROR
  - LLM_ERROR

### I) Output requirements

Produce these at minimum:
- `scraper/output/cards_benefits_snapshot.json`
- `scraper/output/cards_benefits_snapshot.csv`
- `scraper/output/cards_benefits_diff.json`
- `scraper/output/cards_benefits_diff.csv`
- `scraper/output/run_summary.md`

## Migration instructions for “next app” (websocket app)

Design this scraper so it can be reused as a standalone package:

1. Extract reusable logic into a portable module (`packages/card-benefits-scraper` or equivalent).
2. Expose a programmatic API:
   - `runScrapeAll()`
   - `runScrapeByIssuer(issuer)`
   - `runScrapeByCardId(cardId)`
3. Emit structured progress events suitable for websocket streaming:
   - `run_started`
   - `card_started`
   - `card_completed`
   - `card_failed`
   - `diff_computed`
   - `run_completed`
4. Include an adapter for websocket server integration:
   - event payloads with card ID, issuer, status, elapsed time, errors.
5. Document exact migration steps:
   - files to copy
   - env vars needed
   - command examples
   - data contracts

## Important business rules

1. **Do not hardcode stale annual fees from old snapshots.**  
   Fee extraction should come from a trusted source hierarchy:
   - explicit canonical config override (if present)
   - issuer price/terms page
   - structured page data
   - never random guessed value

2. **Do not double count overlapping credits** (e.g., hotel credit split into sub-lines that overlap).

3. Keep both:
   - raw extracted source text
   - normalized interpreted output

4. Every normalized benefit must carry source evidence.

## Acceptance criteria

The task is complete only when:

- A full all-cards run succeeds with machine-readable output.
- Diff output clearly lists added/removed/changed benefits per card.
- Dev UX can trigger runs and show result summaries.
- At least one migration document exists for next app websocket integration.
- Commands and outputs are documented.
- Build passes and lint passes.

## Deliverables expected from you

Return:
1. Architecture summary
2. Files created/modified
3. Commands to run
4. Sample output excerpts
5. Migration checklist for next app
6. Known limitations and next improvements

Do the implementation directly in the codebase, do not stop at planning.

---

## Optional add-on prompt (for stricter quality)

After implementation, run a self-audit:
- Which cards had suspiciously low benefit counts after scrape?
- Which cards likely require JS rendering?
- Which benefits could be duplicates?
- Where confidence < 0.7 and why?

Generate `scraper/output/quality_audit.md` with recommendations.

---

## Included Starter Scraping Code (copy/paste)

Use this section when you want the coding agent to generate files immediately with minimal interpretation.

### 1) Suggested file tree

```text
scraper/
  core/
    types.ts
    fetcher.ts
    normalize.ts
    diff.ts
    exporters.ts
    runner.ts
  banks/
    chase.ts
    amex.ts
    citi.ts
    capitalone.ts
  config/
    cards.ts
  output/
scripts/
  run-benefits-scraper.ts
```

### 2) `scraper/core/types.ts`

```ts
export type BenefitCategory =
  | "travel"
  | "dining"
  | "lifestyle"
  | "lounge"
  | "insurance"
  | "other";

export interface SourceCard {
  card_id: string;
  card_name: string;
  issuer: string;
  product_url: string;
  annual_fee_override_usd?: number;
}

export interface RawScrapeResult {
  card: SourceCard;
  html: string;
  text: string;
  fetched_at: string;
}

export interface NormalizedBenefit {
  id: string;
  label: string;
  category: BenefitCategory;
  value_usd_annual?: number;
  value_text?: string;
  cadence?: "monthly" | "semiannual" | "annual" | "one-time" | "unknown";
  source_text: string;
  source_url: string;
  confidence: number;
}

export interface NormalizedCardSnapshot {
  card_id: string;
  card_name: string;
  issuer: string;
  product_url: string;
  annual_fee_usd?: number;
  rewards_summary: string[];
  benefits: NormalizedBenefit[];
  scraped_at: string;
}

export interface CardDiff {
  card_id: string;
  card_name: string;
  added_benefits: NormalizedBenefit[];
  removed_benefits: NormalizedBenefit[];
  changed_benefits: Array<{
    id: string;
    before: NormalizedBenefit;
    after: NormalizedBenefit;
    changed_fields: string[];
  }>;
  annual_fee_before?: number;
  annual_fee_after?: number;
}
```

### 3) `scraper/core/fetcher.ts`

```ts
import axios from "axios";
import * as cheerio from "cheerio";
import type { RawScrapeResult, SourceCard } from "./types";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36";

export async function fetchCardPage(card: SourceCard): Promise<RawScrapeResult> {
  const res = await axios.get<string>(card.product_url, {
    timeout: 45000,
    headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" },
    maxRedirects: 5,
  });
  const $ = cheerio.load(res.data);
  $("script,style,noscript,svg").remove();
  const text = $("body").text().replace(/\s+/g, " ").trim();
  return {
    card,
    html: res.data,
    text,
    fetched_at: new Date().toISOString(),
  };
}
```

### 4) `scraper/core/normalize.ts`

```ts
import type { NormalizedBenefit, NormalizedCardSnapshot, RawScrapeResult } from "./types";

function slug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function extractAnnualFee(text: string): number | undefined {
  const m = text.match(/\$([0-9]{2,4})\s+annual fee/i);
  return m ? Number(m[1]) : undefined;
}

export function normalizeCard(result: RawScrapeResult): NormalizedCardSnapshot {
  const t = result.text;
  const benefits: NormalizedBenefit[] = [];

  // Example deterministic extraction rules (expand per issuer adapters).
  const simpleRules: Array<{ label: string; regex: RegExp; category: NormalizedBenefit["category"] }> = [
    { label: "$300 Annual Travel Credit", regex: /\$300[^.]{0,120}travel credit/i, category: "travel" },
    { label: "Global Entry/TSA PreCheck Credit", regex: /\$120[^.]{0,120}(global entry|tsa precheck)/i, category: "travel" },
    { label: "Priority Pass / Lounge Access", regex: /(priority pass|lounge)/i, category: "lounge" },
  ];

  for (const rule of simpleRules) {
    const m = t.match(rule.regex);
    if (!m) continue;
    benefits.push({
      id: slug(rule.label),
      label: rule.label,
      category: rule.category,
      source_text: m[0],
      source_url: result.card.product_url,
      confidence: 0.7,
    });
  }

  const annualFee =
    result.card.annual_fee_override_usd ??
    extractAnnualFee(t);

  return {
    card_id: result.card.card_id,
    card_name: result.card.card_name,
    issuer: result.card.issuer,
    product_url: result.card.product_url,
    annual_fee_usd: annualFee,
    rewards_summary: [],
    benefits,
    scraped_at: new Date().toISOString(),
  };
}
```

### 5) `scraper/core/diff.ts`

```ts
import type { CardDiff, NormalizedBenefit, NormalizedCardSnapshot } from "./types";

function byId(benefits: NormalizedBenefit[]): Map<string, NormalizedBenefit> {
  return new Map(benefits.map((b) => [b.id, b]));
}

export function diffCard(before: NormalizedCardSnapshot, after: NormalizedCardSnapshot): CardDiff {
  const b = byId(before.benefits);
  const a = byId(after.benefits);

  const added = [...a.values()].filter((x) => !b.has(x.id));
  const removed = [...b.values()].filter((x) => !a.has(x.id));
  const changed = [...a.values()]
    .filter((x) => b.has(x.id))
    .map((x) => {
      const prev = b.get(x.id)!;
      const fields = ["label", "category", "value_usd_annual", "value_text"].filter(
        (f) => JSON.stringify((prev as any)[f]) !== JSON.stringify((x as any)[f])
      );
      return fields.length
        ? { id: x.id, before: prev, after: x, changed_fields: fields }
        : null;
    })
    .filter(Boolean) as CardDiff["changed_benefits"];

  return {
    card_id: after.card_id,
    card_name: after.card_name,
    added_benefits: added,
    removed_benefits: removed,
    changed_benefits: changed,
    annual_fee_before: before.annual_fee_usd,
    annual_fee_after: after.annual_fee_usd,
  };
}
```

### 6) `scraper/core/exporters.ts`

```ts
import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import type { CardDiff, NormalizedCardSnapshot } from "./types";

const OUT_DIR = path.join(process.cwd(), "scraper", "output");

export function ensureOutDir() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

export function writeSnapshot(snapshots: NormalizedCardSnapshot[]) {
  ensureOutDir();
  fs.writeFileSync(
    path.join(OUT_DIR, "cards_benefits_snapshot.json"),
    JSON.stringify(snapshots, null, 2),
    "utf8"
  );

  const flat = snapshots.flatMap((s) =>
    s.benefits.map((b) => ({
      card_id: s.card_id,
      card_name: s.card_name,
      issuer: s.issuer,
      annual_fee_usd: s.annual_fee_usd ?? "",
      benefit_id: b.id,
      label: b.label,
      category: b.category,
      value_usd_annual: b.value_usd_annual ?? "",
      value_text: b.value_text ?? "",
      confidence: b.confidence,
      source_url: b.source_url,
      source_text: b.source_text,
    }))
  );
  fs.writeFileSync(
    path.join(OUT_DIR, "cards_benefits_snapshot.csv"),
    Papa.unparse(flat),
    "utf8"
  );
}

export function writeDiff(diffs: CardDiff[]) {
  ensureOutDir();
  fs.writeFileSync(
    path.join(OUT_DIR, "cards_benefits_diff.json"),
    JSON.stringify(diffs, null, 2),
    "utf8"
  );

  const flat = diffs.map((d) => ({
    card_id: d.card_id,
    card_name: d.card_name,
    added_count: d.added_benefits.length,
    removed_count: d.removed_benefits.length,
    changed_count: d.changed_benefits.length,
    annual_fee_before: d.annual_fee_before ?? "",
    annual_fee_after: d.annual_fee_after ?? "",
  }));

  fs.writeFileSync(path.join(OUT_DIR, "cards_benefits_diff.csv"), Papa.unparse(flat), "utf8");
}
```

### 7) `scraper/config/cards.ts`

```ts
import type { SourceCard } from "../core/types";

// Replace this with full registry from your app/cards.csv mapping.
export const SOURCE_CARDS: SourceCard[] = [
  {
    card_id: "csr",
    card_name: "Chase Sapphire Reserve",
    issuer: "Chase",
    product_url: "https://account.chase.com/sapphire/reserve/benefits",
    annual_fee_override_usd: 795,
  },
  {
    card_id: "amex-business-platinum",
    card_name: "The Business Platinum Card from American Express",
    issuer: "American Express",
    product_url:
      "https://www.americanexpress.com/us/credit-cards/business/business-credit-cards/american-express-business-platinum-credit-card-amex/",
    annual_fee_override_usd: 895,
  },
];
```

### 8) `scraper/core/runner.ts`

```ts
import { fetchCardPage } from "./fetcher";
import { normalizeCard } from "./normalize";
import { writeSnapshot } from "./exporters";
import type { SourceCard } from "./types";

export async function runScrape(cards: SourceCard[]) {
  const snapshots = [];
  for (const card of cards) {
    const raw = await fetchCardPage(card);
    const normalized = normalizeCard(raw);
    snapshots.push(normalized);
  }
  writeSnapshot(snapshots);
  return snapshots;
}
```

### 9) `scripts/run-benefits-scraper.ts`

```ts
#!/usr/bin/env tsx
import { SOURCE_CARDS } from "../scraper/config/cards";
import { runScrape } from "../scraper/core/runner";

async function main() {
  const issuerArgIdx = process.argv.indexOf("--issuer");
  const issuer = issuerArgIdx > -1 ? process.argv[issuerArgIdx + 1] : undefined;
  const cards = issuer
    ? SOURCE_CARDS.filter((c) => c.issuer.toLowerCase() === issuer.toLowerCase())
    : SOURCE_CARDS;

  if (cards.length === 0) {
    console.error("No cards matched.");
    process.exit(1);
  }

  const out = await runScrape(cards);
  console.log(`Scraped ${out.length} cards.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
```

### 10) `package.json` scripts

```json
{
  "scripts": {
    "scraper:benefits:all": "tsx scripts/run-benefits-scraper.ts",
    "scraper:benefits": "tsx scripts/run-benefits-scraper.ts"
  }
}
```

---

## Notes for the coding agent using this code

- Start with deterministic extraction and evidence capture.
- Add per-bank parser files under `scraper/banks/`.
- Use LLM only as enrichment/normalization, not as sole extraction source.
- Keep canonical fee overrides in config for cards where benefit pages omit clear pricing.
- Add preview/apply workflow before writing production app files.

