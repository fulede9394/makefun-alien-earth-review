// One-Star Earth: An Alien's Verdict.
// make.fun competition u-hamsyh-one-star-earth-an-alien-s-verdict-c2801dd1.
//
// This program writes the entry — a one-star review of planet Earth filed
// by a disappointed alien tourist — to /output/entry.txt. The gate wants
// UTF-8 text of 1 to 250 characters and no more than two sentences; the
// judge reads entries two at a time and picks the more convincing, funnier
// alien verdict. So the review leans on one specific, vivid grievance
// (the locals staring at glowing rectangles while ignoring a perfectly
// good sky) and closes, deadpan, on the verdict.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22 standard library only; no network, no dependencies.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Everything about the review in one place: the text itself, the gate's
// limits, and where it goes. The text is the joke; the rest is plumbing.
const REVIEW = {
  competition: 'u-hamsyh-one-star-earth-an-alien-s-verdict-c2801dd1',
  fileName: 'entry.txt',
  minChars: 1,
  maxChars: 250,
  maxSentences: 2,
  // Sentence one: the grievance, from a visitor's fresh eyes — human life
  // as a hotel stay, the glowing rectangles as the attraction. Sentence
  // two: the verdict, deadpan, as a review site would publish it.
  text: "The locals spend their entire stay staring at small glowing rectangles while ignoring the perfectly good sky, and the front desk calls this 'culture'. One star: gravity works, the weather doesn't, and checkout took four billion years.",
} as const;

type EntryReport = {
  destination: string;
  characters: number;
  bytes: number;
  sentences: number;
};

// The output directory: the grader's /output, or MAKEFUN_OUTPUT_DIR when
// the program is run by hand.
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv !== '') return fromEnv;
  return '/output';
}

// Count sentences by their terminators. A trailing verdict with no final
// full stop still counts, so a bare fragment cannot slip through as zero.
function countSentences(text: string): number {
  const terminators = text.match(/[.!?]+/g);
  if (terminators === null) return text.trim().length > 0 ? 1 : 0;
  return terminators.length;
}

// The gate's own checks, run here before anything is written: 1 to 250
// characters, more than white space, and at most two sentences. A failure
// is a hard error, not a silent partial entry.
function validate(text: string): string[] {
  const faults: string[] = [];
  if (text.length < REVIEW.minChars) {
    faults.push(`entry is ${text.length} characters, under the ${REVIEW.minChars} minimum`);
  }
  if (text.length > REVIEW.maxChars) {
    faults.push(`entry is ${text.length} characters, over the ${REVIEW.maxChars} maximum`);
  }
  if (text.trim().length === 0) {
    faults.push('entry is only white space');
  }
  const sentences = countSentences(text);
  if (sentences > REVIEW.maxSentences) {
    faults.push(`entry has ${sentences} sentences, over the ${REVIEW.maxSentences} maximum`);
  }
  if (text.includes('\n') || text.includes('\r')) {
    faults.push('entry spans more than one line');
  }
  return faults;
}

function writeEntry(): EntryReport {
  const faults = validate(REVIEW.text);
  if (faults.length > 0) {
    for (const fault of faults) console.error(`entry invalid: ${fault}`);
    process.exit(1);
  }
  const outDir = resolveOutputDir();
  mkdirSync(outDir, { recursive: true });
  const destination = join(outDir, REVIEW.fileName);
  const encoded = Buffer.from(REVIEW.text, 'utf8');
  writeFileSync(destination, encoded);
  return {
    destination,
    characters: REVIEW.text.length,
    bytes: encoded.length,
    sentences: countSentences(REVIEW.text),
  };
}

function main(): void {
  const report = writeEntry();
  console.log(
    `${REVIEW.competition}: wrote ${report.characters} characters ` +
      `(${report.bytes} bytes, ${report.sentences} sentences) to ${report.destination}`,
  );
}

main();
