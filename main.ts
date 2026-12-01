// Entry program for the make.fun boost-x-daily bounty (Node 22, standard
// library only). The entry itself is the four quote posts on X listed in
// POSTS.json; this program only hands that list to the house. It reads
// POSTS.json from the repository root, checks it is a well-formed list of
// 1 to 4 post addresses, and writes the exact same bytes to /output.
// It runs twice and must finish with exit code 0 both times.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POST_PATTERN = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+$/;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const sourcePath = join(BOT_DIR, 'POSTS.json');
let raw: Buffer;
try {
  raw = readFileSync(sourcePath);
} catch (err) {
  fail(`could not read ${sourcePath}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw!.toString('utf8'));
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
  fail('POSTS.json must be a JSON object with a "posts" array');
}
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail('"posts" must be an array of 1 to 4 post addresses');
}
for (const post of posts) {
  if (typeof post !== 'string' || !POST_PATTERN.test(post)) {
    fail(`not a valid post address: ${String(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  fail('"posts" names the same post twice');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw!);
} catch (err) {
  fail(`could not write ${join(OUTPUT_DIR, 'POSTS.json')}: ${(err as Error).message}`);
}
