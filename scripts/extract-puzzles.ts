/**
 * scripts/extract-puzzles.ts
 *
 * PDF extraction pipeline for PuzzleVault.
 * Extracts ~300 mathematical puzzles from book.pdf into structured JSON
 * using pure regex/text parsing — no external AI CLI calls needed.
 *
 * Run with: npx tsx scripts/extract-puzzles.ts
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PDF_PATH = path.join(ROOT, 'book.pdf');
const CACHE_DIR = path.join(ROOT, 'data', '.cache');
const OUTPUT_DIR = path.join(ROOT, 'public', 'data');

const CACHE = {
  rawText: path.join(CACHE_DIR, 'raw-text.txt'),
  hints: path.join(CACHE_DIR, 'hints.json'),
  puzzleBodies: path.join(CACHE_DIR, 'puzzle-bodies.json'),
  solutions: path.join(CACHE_DIR, 'solutions.json'),
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface HintEntry {
  title: string;
  hint: string;
  chapter: number;
}

interface PuzzleBody {
  title: string;
  content: string;
  pageNumber: number;
}

interface SolutionEntry {
  title: string;
  solution: string;
  chapter: number;
}

interface Puzzle {
  id: string;
  categoryId: string;
  title: string;
  difficulty: number;
  content: string;
  hint: string;
  solution: string;
  solutionChapter: number;
  solutionChapterName: string;
  puzzleType: string;
  tags: string[];
  pageNumber: number;
}

// ---------------------------------------------------------------------------
// Static data
// ---------------------------------------------------------------------------

const CHAPTER_NAMES: Record<number, string> = {
  1: 'Out for the Count',
  2: 'Achieving Parity',
  3: 'Intermediate Math',
  4: 'Graphography',
  5: 'Algebra Too',
  6: 'Safety in Numbers',
  7: 'The Law of Small Numbers',
  8: 'Weighs and Means',
  9: 'The Power of Negative Thinking',
  10: 'In All Probability',
  11: 'Working for the System',
  12: 'The Pigeonhole Principle',
  13: 'Information, Please',
  14: 'Great Expectation',
  15: 'Brilliant Induction',
  16: 'Journey into Space',
  17: 'Nimbers and the Hamming Code',
  18: 'Unlimited Potentials',
  19: 'Hammer and Tongs',
  20: "Let's Get Physical",
  21: 'Back from the Future',
  22: 'Seeing Is Believing',
  23: 'Infinite Choice',
  24: 'Startling Transformation',
};

/**
 * Chapter → category mapping based on content knowledge of the book.
 * Chapter themes:
 * 1  Out for the Count         → counting
 * 2  Achieving Parity          → number-theory
 * 3  Intermediate Math         → algebra
 * 4  Graphography              → graphs-networks
 * 5  Algebra Too               → algebra
 * 6  Safety in Numbers         → number-theory
 * 7  The Law of Small Numbers  → tricks-insights
 * 8  Weighs and Means          → logic-deduction
 * 9  The Power of Negative Thinking → algebra
 * 10 In All Probability        → probability
 * 11 Working for the System    → strategy-games
 * 12 The Pigeonhole Principle  → counting
 * 13 Information, Please       → logic-deduction
 * 14 Great Expectation         → probability
 * 15 Brilliant Induction       → number-theory
 * 16 Journey into Space        → geometry
 * 17 Nimbers and the Hamming Code → strategy-games
 * 18 Unlimited Potentials      → infinity
 * 19 Hammer and Tongs          → geometry
 * 20 Let's Get Physical        → tricks-insights
 * 21 Back from the Future      → strategy-games
 * 22 Seeing Is Believing       → geometry
 * 23 Infinite Choice           → infinity
 * 24 Startling Transformation  → algebra
 */
const CHAPTER_CATEGORY: Record<number, string> = {
  1: 'counting',
  2: 'number-theory',
  3: 'algebra',
  4: 'graphs-networks',
  5: 'algebra',
  6: 'number-theory',
  7: 'tricks-insights',
  8: 'logic-deduction',
  9: 'algebra',
  10: 'probability',
  11: 'strategy-games',
  12: 'counting',
  13: 'logic-deduction',
  14: 'probability',
  15: 'number-theory',
  16: 'geometry',
  17: 'strategy-games',
  18: 'infinity',
  19: 'geometry',
  20: 'tricks-insights',
  21: 'strategy-games',
  22: 'geometry',
  23: 'infinity',
  24: 'algebra',
};

/**
 * Chapter → difficulty range mapping (1-5 scale).
 * Chapters later in the book tend to be harder.
 */
const CHAPTER_DIFFICULTY: Record<number, number> = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 2, 6: 3, 7: 2, 8: 3,
  9: 3, 10: 3, 11: 4, 12: 3, 13: 4, 14: 4, 15: 4,
  16: 4, 17: 5, 18: 4, 19: 3, 20: 3, 21: 4, 22: 4,
  23: 5, 24: 4,
};

/**
 * Puzzle type by category.
 */
const CATEGORY_TYPE: Record<string, string> = {
  'counting': 'combinatorial',
  'number-theory': 'numerical',
  'algebra': 'algebraic',
  'graphs-networks': 'logical',
  'probability': 'probabilistic',
  'logic-deduction': 'logical',
  'tricks-insights': 'logical',
  'strategy-games': 'strategic',
  'geometry': 'geometric',
  'infinity': 'proof',
};

const CATEGORIES = [
  { id: 'logic-deduction', name: 'Logic & Deduction', description: 'Truth-tellers, liars, and deductive reasoning puzzles', icon: 'brain', color: '#6366F1' },
  { id: 'probability', name: 'Probability & Chance', description: 'Randomness, expected values, and probabilistic reasoning', icon: 'dice', color: '#EC4899' },
  { id: 'counting', name: 'Counting & Combinatorics', description: 'Permutations, combinations, and clever counting arguments', icon: 'hash', color: '#F59E0B' },
  { id: 'geometry', name: 'Geometry & Space', description: 'Shapes, spatial reasoning, and geometric proofs', icon: 'triangle', color: '#10B981' },
  { id: 'number-theory', name: 'Number Theory', description: 'Divisibility, primes, and properties of integers', icon: 'function', color: '#3B82F6' },
  { id: 'strategy-games', name: 'Strategy & Games', description: 'Winning strategies, game theory, and competitive puzzles', icon: 'gamepad', color: '#EF4444' },
  { id: 'algebra', name: 'Algebra & Patterns', description: 'Equations, sequences, and algebraic structures', icon: 'sigma', color: '#8B5CF6' },
  { id: 'tricks-insights', name: 'Tricks & Insights', description: 'Clever observations and surprising mathematical facts', icon: 'lightbulb', color: '#F97316' },
  { id: 'graphs-networks', name: 'Graphs & Networks', description: 'Graph theory, connectivity, and network problems', icon: 'network', color: '#06B6D4' },
  { id: 'infinity', name: 'Infinity & Limits', description: 'Infinite processes, limits, and transfinite reasoning', icon: 'infinity', color: '#84CC16' },
];

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

function log(msg: string) {
  console.log(`[${new Date().toISOString().slice(11, 19)}] ${msg}`);
}

function ensureDirs() {
  [CACHE_DIR, OUTPUT_DIR].forEach((d) => fs.mkdirSync(d, { recursive: true }));
}

function readCache<T>(file: string): T | null {
  if (fs.existsSync(file)) {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf-8')) as T;
    } catch { return null; }
  }
  return null;
}

function writeCache(file: string, data: unknown) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
}

/** Normalize a puzzle title for fuzzy comparison. */
function normalizeTitle(t: string): string {
  return t
    .toLowerCase()
    .replace(/[''""]/g, "'")
    .replace(/[^a-z0-9 ']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extra-normalize a title by removing all spaces, hyphens, and apostrophes.
 * Used for fuzzy matching where "Nonrepeating" should match "Non-repeating".
 */
function compactTitle(t: string): string {
  return t
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/** Create a URL-safe slug from a title. */
function slugify(t: string): string {
  return t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Fix common PDF text artifacts:
 * - Rejoin words split across lines with a hyphen
 * - Collapse excessive blank lines
 * - Normalize Unicode hyphens and quotes
 */
function cleanText(raw: string): string {
  return raw
    .replace(/\u2019/g, "'").replace(/\u2018/g, "'")
    .replace(/\u201C/g, '"').replace(/\u201D/g, '"')
    .replace(/\u2013/g, '-').replace(/\u2014/g, '--')
    .replace(/-\n([a-z])/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ---------------------------------------------------------------------------
// Step 1: Extract raw PDF text
// ---------------------------------------------------------------------------

function extractRawText(): string {
  if (fs.existsSync(CACHE.rawText)) {
    log('Step 1: Using cached raw PDF text.');
    return fs.readFileSync(CACHE.rawText, 'utf-8');
  }
  log('Step 1: Extracting full PDF text (may take ~10 seconds)...');
  const text = execSync(`npx pdf-parse text "${PDF_PATH}"`, {
    encoding: 'utf-8',
    maxBuffer: 50 * 1024 * 1024,
    timeout: 120_000,
  });
  fs.writeFileSync(CACHE.rawText, text, 'utf-8');
  log(`Step 1: Extracted ${text.length.toLocaleString()} characters.`);
  return text;
}

/** Split raw text into a Map<pageNumber, pageText>. */
function splitByPage(rawText: string): Map<number, string> {
  const pages = new Map<number, string>();
  const parts = rawText.split(/\n?-- (\d+) of \d+ --\n?/);
  for (let i = 1; i < parts.length; i += 2) {
    const pageNum = parseInt(parts[i], 10);
    const content = cleanText(parts[i + 1] ?? '');
    pages.set(pageNum, content);
  }
  return pages;
}

/** Collect contiguous pages into a single text block. */
function getPageRange(pages: Map<number, string>, from: number, to: number): string {
  const parts: string[] = [];
  for (let p = from; p <= to; p++) {
    const text = pages.get(p);
    if (text) parts.push(text);
  }
  return parts.join('\n\n');
}

// ---------------------------------------------------------------------------
// Step 2: Parse hints section (pages 70–82) — gives authoritative puzzle list
// ---------------------------------------------------------------------------

function parseHints(pages: Map<number, string>): HintEntry[] {
  const cached = readCache<HintEntry[]>(CACHE.hints);
  if (cached) {
    log(`Step 2: Using cached hints (${cached.length} entries).`);
    return cached;
  }

  log('Step 2: Parsing hints section (pages 70-82)...');
  const hintsText = getPageRange(pages, 70, 82);

  // Flatten multi-line entries: join lines that don't look like new entries
  // An entry always starts with "Title: " where Title begins with a capital letter.
  const flatText = hintsText
    .replace(/-\n([a-z])/g, '$1')
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ');

  // Pattern: "Title With Words: hint sentence here. (Chapter N)"
  // Title can contain letters, spaces, commas, apostrophes, hyphens, ampersands, digits
  // but must start with an uppercase letter.
  const entryPattern = /([A-Z][A-Za-z0-9 ,''&\-/?!]+?):\s+(.+?)\s*\(Chapter\s+(\d+)\)/g;
  const entries: HintEntry[] = [];
  const seen = new Set<string>();

  let match: RegExpExecArray | null;
  while ((match = entryPattern.exec(flatText)) !== null) {
    const title = match[1].trim();
    const hint = match[2].trim().replace(/\.\s*$/, '');
    const chapter = parseInt(match[3], 10);

    if (chapter < 1 || chapter > 24) continue;
    // Skip lines that are clearly section headers or noise
    if (title.length > 80) continue;
    if (title.startsWith('Below') || title.startsWith('Note')) continue;

    // Deduplicate
    const key = normalizeTitle(title);
    if (seen.has(key)) continue;
    seen.add(key);

    entries.push({ title, hint, chapter });
  }

  log(`Step 2: Parsed ${entries.length} hint entries.`);
  writeCache(CACHE.hints, entries);
  return entries;
}

// ---------------------------------------------------------------------------
// Step 3: Extract puzzle bodies from the Puzzles section (pages 8–69)
// ---------------------------------------------------------------------------

/**
 * Parse puzzle bodies from pages 8-69.
 *
 * The puzzle section has this structure:
 * - "The Puzzles" header on page 8
 * - Each puzzle: Title (short line) followed by body paragraphs
 * - Puzzle bodies end when the next title begins (or at a page break)
 * - Page numbers appear at the bottom of each PDF page (standalone digit or "N\n")
 * - Chapter section breaks don't occur in this section
 *
 * Strategy:
 * 1. Collect all text from pages 8-69 with [PAGE N] markers
 * 2. Use the known hint titles to identify where each puzzle starts
 * 3. Extract from each puzzle title to the next
 */
function extractPuzzleBodies(
  pages: Map<number, string>,
  hintTitles: string[]
): PuzzleBody[] {
  const cached = readCache<PuzzleBody[]>(CACHE.puzzleBodies);
  if (cached) {
    log(`Step 3: Using cached puzzle bodies (${cached.length} puzzles).`);
    return cached;
  }

  log('Step 3: Extracting puzzle bodies from pages 8-69...');

  // Build a combined text with page markers
  const lines: Array<{ page: number; line: string }> = [];
  for (let p = 8; p <= 69; p++) {
    const text = pages.get(p) ?? '';
    const textLines = text.split('\n');
    for (const line of textLines) {
      lines.push({ page: p, line });
    }
    // Add an empty separator between pages
    lines.push({ page: p, line: '' });
  }

  // Build a set of normalized known titles for fast lookup
  const normalizedTitles = new Set(hintTitles.map(normalizeTitle));

  // We'll walk through lines and detect puzzle boundaries.
  // A puzzle title is a line that:
  //   (a) matches a known hint title (normalized), OR
  //   (b) is a short (2-8 words) capitalized phrase that isn't a page number
  //       and follows an empty line or page break
  // We then collect all subsequent lines as the body until the next title.

  // First pass: identify which lines are titles
  interface LineInfo { page: number; line: string; isTitleOf: string | null }
  const tagged: LineInfo[] = lines.map(({ page, line }) => ({
    page, line, isTitleOf: null,
  }));

  // Build a mapping from normalized title -> original title (from hints)
  const normToOriginal = new Map<string, string>();
  for (const t of hintTitles) normToOriginal.set(normalizeTitle(t), t);

  // Also build a compact title mapping for fuzzy matching (handles hyphen differences)
  const compactToOriginal = new Map<string, string>();
  for (const t of hintTitles) compactToOriginal.set(compactTitle(t), t);

  for (let i = 0; i < tagged.length; i++) {
    const { line } = tagged[i];
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Skip standalone page numbers (e.g. "1", "14", "62")
    if (/^\d+$/.test(trimmed)) continue;

    const norm = normalizeTitle(trimmed);

    // Check exact match against known titles
    if (normalizedTitles.has(norm)) {
      tagged[i].isTitleOf = normToOriginal.get(norm) ?? trimmed;
      continue;
    }

    // Check compact match (handles "Nonrepeating" vs "Non-repeating" etc.)
    const compact = compactTitle(trimmed);
    if (compact.length >= 5 && compactToOriginal.has(compact)) {
      tagged[i].isTitleOf = compactToOriginal.get(compact) ?? trimmed;
      continue;
    }

    // Check if this line is a close partial match to a known title
    // (handles cases where OCR/PDF extraction introduces minor differences)
    for (const [nt, orig] of normToOriginal) {
      if (norm.length >= 5 && nt.startsWith(norm) && nt.length - norm.length <= 5) {
        tagged[i].isTitleOf = orig;
        break;
      }
      if (norm.length >= 5 && norm.startsWith(nt) && norm.length - nt.length <= 5) {
        tagged[i].isTitleOf = orig;
        break;
      }
    }
  }

  // Second pass: collect body text between consecutive titles
  const results: PuzzleBody[] = [];
  let currentTitle: string | null = null;
  let currentPage = 8;
  const bodyLines: string[] = [];

  const flush = () => {
    if (!currentTitle) return;
    const content = bodyLines
      .join('\n')
      .replace(/^\d+\s*$/mg, '') // strip standalone page numbers
      .replace(/^The Puzzles\s*$/m, '') // strip section header
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (content.length > 15) {
      results.push({ title: currentTitle, content, pageNumber: currentPage });
    }
    bodyLines.length = 0;
  };

  for (const { page, line, isTitleOf } of tagged) {
    if (isTitleOf) {
      flush();
      currentTitle = isTitleOf;
      currentPage = page;
    } else if (currentTitle) {
      bodyLines.push(line);
    }
  }
  flush();

  log(`Step 3: Extracted ${results.length} puzzle bodies.`);
  writeCache(CACHE.puzzleBodies, results);
  return results;
}

// ---------------------------------------------------------------------------
// Step 4: Extract solutions from solution chapters (pages 84–410)
// ---------------------------------------------------------------------------

/**
 * Detect chapter start pages by requiring "Chapter N" to appear very near
 * the start of the page text, followed closely by the chapter title.
 * This avoids false positives from cross-references mid-solution.
 */
function detectChapterPages(pages: Map<number, string>): Map<number, number> {
  const result = new Map<number, number>(); // chapter -> start page

  for (let p = 84; p <= 412; p++) {
    const text = pages.get(p) ?? '';
    // Only consider first 400 characters of page for header detection
    const top = text.slice(0, 400);

    for (let ch = 1; ch <= 24; ch++) {
      if (result.has(ch)) continue; // already found

      const name = CHAPTER_NAMES[ch];
      // Must match "Chapter N" followed by name within 100 chars
      const chNum = `Chapter ${ch}`;
      const chIdx = top.indexOf(chNum);
      if (chIdx === -1) continue;

      // After "Chapter N", look for at least 6 chars of the chapter name
      const afterChNum = top.slice(chIdx + chNum.length, chIdx + chNum.length + 120);
      const namePrefix = name.slice(0, 8).replace(/['']/g, '.');
      if (new RegExp(namePrefix, 'i').test(afterChNum)) {
        result.set(ch, p);
      }
    }
  }

  return result;
}

/**
 * Try to match a line (or multi-line candidate) against known chapter titles.
 * Returns the matched known title or null.
 */
function matchLineToTitle(
  candidate: string,
  titlesInChapter: string[],
): string | null {
  const normCand = normalizeTitle(candidate);
  if (normCand.length < 4) return null;
  const compactCand = compactTitle(candidate);

  // Don't try to match very long lines as titles (likely body text)
  const candidateTooLong = normCand.length > 80;

  // Pass 1: exact and compact matches take priority over fuzzy matches.
  // This prevents "Life Isn't a Bowl of Cherries?" from matching "Life Is a Bowl of Cherries"
  // due to word overlap before the exact match is considered.
  for (const knownTitle of titlesInChapter) {
    const normKnown = normalizeTitle(knownTitle);
    if (normCand === normKnown) return knownTitle;
  }
  for (const knownTitle of titlesInChapter) {
    const compactKnown = compactTitle(knownTitle);
    if (compactCand.length >= 8 && compactCand === compactKnown) return knownTitle;
  }

  // Pass 2: fuzzy matches (only if no exact match was found)
  if (candidateTooLong) return null;

  for (const knownTitle of titlesInChapter) {
    const normKnown = normalizeTitle(knownTitle);

    // Cand is a superset (includes extra words around the title)
    // Require title to be at least 40% of the candidate to avoid false positives
    if (normCand.includes(normKnown) && normKnown.length >= 8 && normKnown.length >= normCand.length * 0.4) {
      return knownTitle;
    }

    // Known contains cand (multi-line title split)
    if (normKnown.includes(normCand) && normCand.length >= 8) return knownTitle;

    // Word overlap >= 75%
    const wk = normKnown.split(' ').filter((w) => w.length > 2);
    const wc = normCand.split(' ').filter((w) => w.length > 2);
    if (wk.length === 0 || wc.length === 0) continue;
    const inter = wk.filter((w) => wc.includes(w));
    const unionSize = new Set([...wk, ...wc]).size;
    if (unionSize > 0 && inter.length / unionSize >= 0.75 && inter.length >= 2) {
      return knownTitle;
    }
  }
  return null;
}

/**
 * Parse solutions from the 24 solution chapters.
 *
 * Strategy (forward-scanning):
 * 1. Detect chapter page boundaries
 * 2. For each chapter, collect its text as an array of lines
 * 3. Forward-scan to find all known puzzle title positions and "Solution:" positions
 * 4. Match each "Solution:" to the closest preceding puzzle title
 * 5. Extract solution text from "Solution:" up to the next puzzle title or "Solution:"
 */
function extractSolutions(
  pages: Map<number, string>,
  hints: HintEntry[]
): SolutionEntry[] {
  const cached = readCache<SolutionEntry[]>(CACHE.solutions);
  if (cached) {
    log(`Step 4: Using cached solutions (${cached.length} entries).`);
    return cached;
  }

  log('Step 4: Extracting solutions from chapters (pages 84-410)...');

  const chapterStartPages = detectChapterPages(pages);
  log(`  Detected ${chapterStartPages.size} chapter start pages.`);

  // Log detected boundaries for debugging
  const sortedBoundaries = Array.from(chapterStartPages.entries()).sort((a, b) => a[1] - b[1]);
  sortedBoundaries.forEach(([ch, pg]) => {
    log(`    Ch ${ch} "${CHAPTER_NAMES[ch]}": page ${pg}`);
  });

  // Build ordered chapter ranges
  // Note: last chapter can extend well beyond page 411 (up to ~417) since it
  // includes final solution content before "Notes & Sources" on page 418
  const orderedChapters = sortedBoundaries.map(([ch, start], i) => {
    const nextStart = i + 1 < sortedBoundaries.length ? sortedBoundaries[i + 1][1] : 418;
    return { chapter: ch, start, end: nextStart - 1 };
  });

  // Known hint titles grouped by chapter
  const titlesByChapter = new Map<number, string[]>();
  for (const h of hints) {
    if (!titlesByChapter.has(h.chapter)) titlesByChapter.set(h.chapter, []);
    titlesByChapter.get(h.chapter)!.push(h.title);
  }

  const allSolutions: SolutionEntry[] = [];

  for (const { chapter, start, end } of orderedChapters) {
    const titlesInChapter = titlesByChapter.get(chapter) ?? [];
    if (titlesInChapter.length === 0) continue;

    // Collect chapter text as lines
    const chapterText = getPageRange(pages, start, end);
    const lines = chapterText.split('\n');

    // Forward scan: identify title positions and Solution: positions
    interface Marker {
      type: 'title' | 'solution';
      lineIndex: number;
      title?: string; // only for type === 'title'
    }
    const markers: Marker[] = [];

    for (let i = 0; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      if (!trimmed) continue;

      // Check for "Solution:" marker
      if (/^\s*Solution:\s*$/.test(lines[i]) || /^\s*Solution:\s*$/m.test(trimmed)) {
        markers.push({ type: 'solution', lineIndex: i });
        continue;
      }

      // Skip standalone page numbers
      if (/^\d+$/.test(trimmed)) continue;
      // Skip chapter headers
      if (/^Chapter\s+\d+/.test(trimmed)) continue;

      // Try single-line title match
      let matched = matchLineToTitle(trimmed, titlesInChapter);
      if (matched) {
        markers.push({ type: 'title', lineIndex: i, title: matched });
        continue;
      }

      // Try 2-line title match (title might span two lines)
      if (i + 1 < lines.length) {
        const nextTrimmed = lines[i + 1]?.trim();
        if (nextTrimmed && nextTrimmed.length < 60 && !/^\d+$/.test(nextTrimmed) && !/^Solution:/.test(nextTrimmed)) {
          matched = matchLineToTitle(`${trimmed} ${nextTrimmed}`, titlesInChapter);
          if (matched) {
            markers.push({ type: 'title', lineIndex: i, title: matched });
            continue;
          }
        }
      }
    }

    // Now match Solution: markers to closest preceding title.
    // Also use a backward-search fallback: look up to 20 lines before
    // a Solution: marker for unmatched titles.
    const foundTitles = new Set<string>();

    for (let mi = 0; mi < markers.length; mi++) {
      const marker = markers[mi];
      if (marker.type !== 'solution') continue;

      // Find closest preceding title marker
      let matchedTitle: string | null = null;
      for (let mj = mi - 1; mj >= 0; mj--) {
        if (markers[mj].type === 'title' && markers[mj].title) {
          matchedTitle = markers[mj].title!;
          break;
        }
        // Don't look past another Solution: marker
        if (markers[mj].type === 'solution') break;
      }

      // Fallback: backward line scan if forward-scan didn't find a title marker.
      // This handles cases where the title appears but wasn't detected by
      // exact matching, or where there's a lot of text between title and Solution:
      if (!matchedTitle) {
        const solLineIdx = marker.lineIndex;
        const candidates: string[] = [];
        let accumulated = '';
        for (let j = solLineIdx - 1; j >= Math.max(0, solLineIdx - 25); j--) {
          const line = lines[j].trim();
          if (!line) continue;
          if (/^\d+$/.test(line)) continue;
          if (/^Chapter\s+\d+/.test(line)) break;
          if (line.length > 120) break;

          // Try the line itself
          const singleMatch = matchLineToTitle(line, titlesInChapter);
          if (singleMatch) { matchedTitle = singleMatch; break; }

          // Try accumulated multi-line
          accumulated = accumulated ? `${line} ${accumulated}` : line;
          if (accumulated.length > 120) break;
          const multiMatch = matchLineToTitle(accumulated, titlesInChapter);
          if (multiMatch) { matchedTitle = multiMatch; break; }
        }
      }

      if (!matchedTitle) continue;

      // Determine solution text: from the line after "Solution:" to the next
      // title marker or next "Solution:" marker (whichever comes first)
      const solStartLine = marker.lineIndex + 1;
      let solEndLine = lines.length;

      // Find the next title or solution marker
      for (let mj = mi + 1; mj < markers.length; mj++) {
        if (markers[mj].type === 'title') {
          solEndLine = markers[mj].lineIndex;
          break;
        }
        if (markers[mj].type === 'solution') {
          // The solution extends up to the puzzle title preceding the next Solution:
          // Walk backwards from the next Solution: to find where the next puzzle starts
          const nextSolLine = markers[mj].lineIndex;
          // Find the title marker preceding the next solution
          let nextTitleLine = nextSolLine;
          for (let mk = mj - 1; mk > mi; mk--) {
            if (markers[mk].type === 'title') {
              nextTitleLine = markers[mk].lineIndex;
              break;
            }
          }
          solEndLine = nextTitleLine;
          break;
        }
      }

      const solutionLines = lines.slice(solStartLine, solEndLine);
      const solutionText = solutionLines
        .join('\n')
        .replace(/^\d+\s*$/mg, '')  // strip standalone page numbers
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      // Deduplicate
      const normMatched = normalizeTitle(matchedTitle);
      if (!foundTitles.has(normMatched)) {
        foundTitles.add(normMatched);
        allSolutions.push({ title: matchedTitle, solution: solutionText, chapter });
      }
    }

    const found = allSolutions.filter((s) => s.chapter === chapter).length;
    log(`  Chapter ${chapter} "${CHAPTER_NAMES[chapter]}" (pp ${start}-${end}): ${found}/${titlesInChapter.length} solutions`);
  }

  log(`Step 4: Total solutions extracted: ${allSolutions.length}`);
  writeCache(CACHE.solutions, allSolutions);
  return allSolutions;
}

// ---------------------------------------------------------------------------
// Step 5: Match bodies and solutions, assign metadata
// ---------------------------------------------------------------------------

function matchBody(title: string, bodies: PuzzleBody[]): PuzzleBody | null {
  const norm = normalizeTitle(title);
  const compact = compactTitle(title);
  // Exact
  let m = bodies.find((b) => normalizeTitle(b.title) === norm);
  if (m) return m;
  // Compact match (handles hyphens, e.g. "Non-repeating" vs "Nonrepeating")
  m = bodies.find((b) => compact.length >= 8 && compactTitle(b.title) === compact);
  if (m) return m;
  // Prefix ≥8 chars
  m = bodies.find((b) => {
    const bn = normalizeTitle(b.title);
    return (norm.startsWith(bn) || bn.startsWith(norm)) && Math.min(norm.length, bn.length) >= 8;
  });
  if (m) return m;
  // Word overlap ≥70%
  const wordsNorm = norm.split(' ');
  m = bodies.find((b) => {
    const bn = normalizeTitle(b.title).split(' ');
    const inter = wordsNorm.filter((w) => bn.includes(w));
    const union = new Set([...wordsNorm, ...bn]).size;
    return union > 0 && inter.length / union >= 0.7 && inter.length >= 2;
  });
  return m ?? null;
}

function matchSolution(title: string, chapter: number, solutions: SolutionEntry[]): SolutionEntry | null {
  const norm = normalizeTitle(title);
  const compact = compactTitle(title);
  // Same chapter, exact
  let m = solutions.find((s) => s.chapter === chapter && normalizeTitle(s.title) === norm);
  if (m) return m;
  // Same chapter, compact match
  m = solutions.find((s) => s.chapter === chapter && compact.length >= 8 && compactTitle(s.title) === compact);
  if (m) return m;
  // Same chapter, prefix
  m = solutions.find((s) => {
    if (s.chapter !== chapter) return false;
    const sn = normalizeTitle(s.title);
    return (norm.startsWith(sn) || sn.startsWith(norm)) && Math.min(norm.length, sn.length) >= 8;
  });
  if (m) return m;
  // Cross-chapter fallback, exact
  m = solutions.find((s) => normalizeTitle(s.title) === norm);
  if (m) return m;
  // Cross-chapter fallback, compact
  m = solutions.find((s) => compact.length >= 8 && compactTitle(s.title) === compact);
  return m ?? null;
}

/**
 * Derive tags from the hint text and puzzle title.
 * This is a simple keyword-based approach.
 */
function deriveTags(title: string, hint: string, categoryId: string): string[] {
  const combined = `${title} ${hint}`.toLowerCase();
  const tags: string[] = [];

  // Category-based default tag
  const catTag = categoryId.replace(/-/g, '-');
  tags.push(catTag);

  // Topic keywords
  const topicMap: [string[], string][] = [
    [['probability', 'random', 'chance', 'coin', 'flip', 'expected'], 'expected-value'],
    [['parity', 'odd', 'even'], 'parity'],
    [['graph', 'network', 'vertex', 'edge', 'path', 'connect'], 'graph-theory'],
    [['geometry', 'circle', 'square', 'triangle', 'polygon', 'area', 'perimeter'], 'geometry'],
    [['prime', 'divisib', 'modular', 'integer'], 'number-theory'],
    [['induction', 'inductiv'], 'induction'],
    [['pigeonhole'], 'pigeonhole-principle'],
    [['game', 'strategy', 'win', 'player', 'nim'], 'game-theory'],
    [['information', 'bit', 'code', 'signal'], 'information-theory'],
    [['infinite', 'infinity', 'limit', 'sequence', 'series'], 'infinite-processes'],
    [['combinatori', 'permut', 'combin', 'counting'], 'combinatorics'],
    [['polynomial', 'algebra', 'equation', 'factor'], 'algebra'],
    [['hat', 'prisoner', 'logic', 'truth', 'liar', 'deduc'], 'logic-puzzle'],
    [['weight', 'scale', 'balance', 'measure'], 'measurement'],
    [['color', 'colour', 'chessboard', 'grid'], 'coloring'],
    [['invariant', 'monovariant', 'invariance'], 'invariants'],
    [['misdirection', 'trick', 'surprise', 'obvious'], 'misdirection'],
  ];

  for (const [keywords, tag] of topicMap) {
    if (keywords.some((kw) => combined.includes(kw)) && !tags.includes(tag)) {
      tags.push(tag);
    }
  }

  return tags.slice(0, 5);
}

// ---------------------------------------------------------------------------
// Main pipeline
// ---------------------------------------------------------------------------

function main() {
  log('=== PuzzleVault Extraction Pipeline ===');
  ensureDirs();

  // Step 1: Extract PDF text
  const rawText = extractRawText();
  const pages = splitByPage(rawText);
  log(`  Pages indexed: ${pages.size}`);

  // Step 2: Parse hints (authoritative puzzle list)
  const hints = parseHints(pages);
  const hintTitles = hints.map((h) => h.title);
  log(`  Known puzzle titles: ${hintTitles.length}`);

  // Step 3: Extract puzzle bodies
  const bodies = extractPuzzleBodies(pages, hintTitles);

  // Step 4: Extract solutions
  const solutions = extractSolutions(pages, hints);

  // Step 5: Assemble final puzzles
  log('Assembling final puzzle dataset...');
  const puzzles: Puzzle[] = [];

  for (const hint of hints) {
    const body = matchBody(hint.title, bodies);
    const sol = matchSolution(hint.title, hint.chapter, solutions);
    const categoryId = CHAPTER_CATEGORY[hint.chapter] ?? 'tricks-insights';
    const difficulty = CHAPTER_DIFFICULTY[hint.chapter] ?? 3;
    const puzzleType = CATEGORY_TYPE[categoryId] ?? 'logical';
    const tags = deriveTags(hint.title, hint.hint, categoryId);

    puzzles.push({
      id: slugify(hint.title),
      categoryId,
      title: hint.title,
      difficulty,
      content: body?.content ?? '',
      hint: hint.hint,
      solution: sol?.solution ?? '',
      solutionChapter: hint.chapter,
      solutionChapterName: CHAPTER_NAMES[hint.chapter] ?? '',
      puzzleType,
      tags,
      pageNumber: body?.pageNumber ?? 0,
    });
  }

  // Trim solutions: remove trailing content where the next puzzle's title
  // appears at the end of a solution block (common artifact of split-by-Solution: approach).
  const allTitleNorms = puzzles.map((p) => normalizeTitle(p.title));
  let trimmedCount = 0;
  for (const puzzle of puzzles) {
    if (!puzzle.solution) continue;
    const lines = puzzle.solution.split('\n');
    const cutoff = Math.max(3, Math.floor(lines.length * 0.55));
    let cutLine = -1;
    for (let i = cutoff; i < lines.length; i++) {
      const ln = normalizeTitle(lines[i]);
      if (ln.length < 4) continue;
      // Check if this line matches any known puzzle title
      for (const norm of allTitleNorms) {
        if (norm.length >= 6 && (ln === norm || ln.startsWith(norm) || norm.startsWith(ln))) {
          cutLine = i;
          break;
        }
      }
      if (cutLine !== -1) break;
    }
    if (cutLine !== -1) {
      puzzle.solution = lines.slice(0, cutLine).join('\n').trim();
      trimmedCount++;
    }
  }
  log(`  Trimmed ${trimmedCount} solution bodies.`);

  // Stats
  const withBody = puzzles.filter((p) => p.content.length > 20).length;
  const withSolution = puzzles.filter((p) => p.solution.length > 20).length;
  log(`  Assembled ${puzzles.length} puzzles.`);
  log(`  - With body text: ${withBody}/${puzzles.length}`);
  log(`  - With solution:  ${withSolution}/${puzzles.length}`);

  // Write outputs
  const puzzlesOut = { puzzles };
  fs.writeFileSync(path.join(OUTPUT_DIR, 'puzzles.json'), JSON.stringify(puzzlesOut, null, 2), 'utf-8');
  fs.writeFileSync(path.join(OUTPUT_DIR, 'categories.json'), JSON.stringify(CATEGORIES, null, 2), 'utf-8');

  log('=== Done! ===');
  log(`Written: public/data/puzzles.json (${puzzles.length} puzzles)`);
  log(`Written: public/data/categories.json (${CATEGORIES.length} categories)`);

  // Print a quick sample
  const sample = puzzles.find((p) => p.content && p.solution);
  if (sample) {
    log('\nSample puzzle:');
    log(`  Title:      ${sample.title}`);
    log(`  Category:   ${sample.categoryId}`);
    log(`  Difficulty: ${sample.difficulty}`);
    log(`  Tags:       ${sample.tags.join(', ')}`);
    log(`  Content:    ${sample.content.slice(0, 80)}...`);
    log(`  Solution:   ${sample.solution.slice(0, 80)}...`);
  }
}

main();
