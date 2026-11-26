// Entry for make.fun "Sum up 26 November's world news in one image".
//
// The picture itself is the whole entry: a one-page newspaper front sheet
// for Thursday 26 November 2026, drawn headline by headline so that a
// reader who sees nothing else can still tell what happened in the world
// that day.
//
//   - Lead: Washington proposes tariffs of up to 25% on Indian goods under
//     a Section 301 probe of excess manufacturing capacity, with 17% on
//     offer if Delhi signs a trade deal; fourteen economies are targeted
//     in all, China facing up to 20%.
//   - Pyongyang shuts Switzerland's diplomatic office weeks after Bern
//     reopened it, in a row over sanctions on a children's camp, and
//     orders its envoy Sylvain Astier to leave within 48 hours.
//   - Two oil tankers hit naval mines and burn in the Strait of Hormuz;
//     Tehran keeps the strait shut until the US lifts its blockade, and
//     the Houthis claim a strike on Ras Tanura, Saudi Arabia's largest
//     refinery; Brent jumps 3.5% on oil fears.
//   - A South African court rules the impeachment report against
//     President Ramaphosa unlawful, over the $500,000 in stolen cash.
//   - A fuel tanker overturns on Cairo's ring road and bursts into
//     flames, killing at least 31 people and injuring 21.
//   - Bangladeshi garment workers win a 36% rise in the minimum wage
//     after weeks of protests, though workers say it is still not
//     enough.
//   - Also today: Ukraine hits a Russian airbase and damages five jets,
//     Kim vows a wider tactical nuclear deployment, NATO steps up air
//     patrols after missiles crash in Poland, and the WHO urges an end
//     to the US fuel blockade on Cuba. In sport, Liverpool beat Club
//     Brugge 3-0 and the IPL 2027 auction draws 1,220 players.
//
// The image lives beside this file as entry.png (1024 x 1024, under
// 1 MiB). This program's only job is to deliver those exact bytes,
// unchanged, to the grader's output file, so the run is fully
// deterministic: no clock, no randomness, no network, nothing read
// except the bundled picture.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// The picture bundled with this repository, resolved relative to this
// file so the program works no matter which directory it is launched
// from.
const sourceImage = new URL("./entry.png", import.meta.url);

// The grader writes to /output; a local run may point elsewhere instead.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputImage = join(outputDir, "entry.png");

// Make sure the destination exists, then copy the bytes across
// verbatim. copyFileSync preserves the file exactly, so two runs always
// produce byte-identical output, as the contest rules require.
mkdirSync(outputDir, { recursive: true });
copyFileSync(sourceImage, outputImage);

// Sanity check the copy that was just written: it must be a non-empty
// file no larger than the contest's 1 MiB cap, and its first bytes must
// be the PNG signature, since the gate tells PNG and JPEG apart by
// their first bytes. Failing loudly here is better than handing the
// grader a truncated or empty picture.
const written = statSync(outputImage);
if (written.size === 0 || written.size > 1_048_576) {
  throw new Error(`entry.png has an invalid size: ${written.size} bytes`);
}
const signature = readFileSync(outputImage).subarray(0, 8);
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!signature.equals(pngSignature)) {
  throw new Error("entry.png does not start with the PNG signature");
}

// Also confirm the dimensions from the PNG header: the contest caps
// the image at 1024 by 1024 pixels, and this entry is drawn at exactly
// that size. The width and height sit at bytes 16..24 of the file.
const header = readFileSync(outputImage).subarray(0, 24);
const width = header.readUInt32BE(16);
const height = header.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is too large: ${width}x${height}`);
}
