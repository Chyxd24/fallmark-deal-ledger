// black-friday-deal-finder-01 entry (Node 22, stdlib only): hands in the site this
// repository holds. app/ is a static, offline deal ledger -- 450 deals read from
// twenty-nine stores' own product endpoints, each with its sale price, the store's
// compare-at price, the discount, the read time and the endpoint it was read from --
// and the page renders it from a local module with no network request of any kind.
//
// This program does three things and nothing else: copy app/ and screenshots/ into
// the output directory, then write dossier.json with the vendored buildDossier from
// vendor/makefun-frontend.ts, which is byte for byte the kit's copy. The scorer builds
// the dossier again with its own copy and compares the two, so the arguments here
// mirror the starter's and vendor/ is never edited.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (reference/gate.json): text_max_bytes shapes the dossier text;
// the rest refuse an entry the scorer would refuse.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
