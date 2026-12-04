// Entry for make.fun bounty boost-x-daily-20261204-0800 (Node 22, standard
// library only). The entry is the X posts themselves: up to 4 quote posts by
// @0xchio, each answering a different post by @makefunai, with make.fun and
// the entrant's play code in each post's own words. This program only copies
// POSTS.json from the repository root to /output/POSTS.json and exits 0;
// nothing it writes is scored — the house reads POSTS.json from the repo and
// the posts' reposts, quotes and likes from X.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate POSTS.json before copying: 1-4 posts, all from one X account.
const posts = JSON.parse(readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8')).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('POSTS.json must list 1-4 posts');
  process.exit(1);
}
const handles = new Set(posts.map((u: string) => u.split('/')[3]));
if (handles.size !== 1) {
  console.error('All posts must come from one X account');
  process.exit(1);
}
// Each address must be a real X status URL: https://x.com/<handle>/status/<digits>.
for (const u of posts) {
  if (!/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(u)) {
    console.error(`Not an X status URL: ${u}`);
    process.exit(1);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
