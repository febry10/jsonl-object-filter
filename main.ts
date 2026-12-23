// JSONL object filter — keeps only lines that parse (RFC 8259) as a single
// JSON value whose top level is an object, writing each kept line's original
// bytes unchanged followed by one LF.
//
// File mode (what the grader uses): started with no argument, reads the only
// file in MAKEFUN_INPUT_DIR (default /input) and writes <id>.out into
// MAKEFUN_OUTPUT_DIR (default /output). Argv mode (the brief's original
// interface, kept as a fallback): node main.ts <path> reads that file and
// writes the result to stdout.
//
// A line ends at LF (0x0A) only. A CR (0x0D) is a byte of its line. The last
// line without a trailing LF is still a line; a trailing LF adds no line.
// The output file is always written, even when nothing passes (empty file)
// and even for a 0-byte input. Exit code 0 on success.
//
// Node.js JSON.parse matches the RFC 8259 grammar exactly (lone-surrogate
// escapes like \ud800, huge numbers like 1e400, duplicate keys, __proto__
// keys all parse), so a line passes iff JSON.parse succeeds and the value
// is a non-null, non-array object.

const fs = require('node:fs');
const path = require('node:path');

const LF = 0x0a;
const LF_BUF = Buffer.from([LF]);
const SPACE = 0x20;
const TAB = 0x09;
const CR = 0x0d;
const OPEN_BRACE = 0x7b; // '{'

// JSON whitespace bytes that may appear beside a value: space, tab, CR.
// (LF cannot occur inside a line: lines are split at LF.)
function isJsonWhitespace(byte) {
  return byte === SPACE || byte === TAB || byte === CR;
}

// Return the bytes to write for the given input bytes: every passing line's
// original bytes followed by one LF each, concatenated.
function filterLines(data) {
  const kept = [];
  let start = 0;
  const len = data.length;

  while (start < len) {
    // Find the end of this line: the next LF, or the end of the file.
    let end = data.indexOf(LF, start);
    const hasLf = end !== -1;
    if (!hasLf) end = len;

    // The line is data[start..end) (LF excluded). Skip a JSON.parse unless
    // the line's first non-whitespace byte is '{': only an object can pass,
    // and every object starts with '{'.
    let i = start;
    while (i < end && isJsonWhitespace(data[i])) i++;
    if (i < end && data[i] === OPEN_BRACE) {
      let value;
      try {
        value = JSON.parse(data.toString('utf8', start, end));
      } catch {
        value = undefined;
      }
      if (
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value)
      ) {
        kept.push(data.subarray(start, end));
        kept.push(LF_BUF);
      }
    }

    if (!hasLf) break;
    start = end + 1;
  }

  return Buffer.concat(kept);
}

function main() {
  const argPath = process.argv[2];

  if (argPath !== undefined) {
    // Argv/stdout fallback mode from the brief.
    const data = fs.readFileSync(argPath);
    process.stdout.write(filterLines(data));
    return;
  }

  // File mode: read the only file in the input dir, write <id>.out.
  const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

  const names = fs
    .readdirSync(inputDir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name);
  if (names.length === 0) {
    throw new Error('no input file in ' + inputDir);
  }
  const inputName = names[0];
  const id = inputName.endsWith('.in')
    ? inputName.slice(0, -3)
    : path.parse(inputName).name;

  const data = fs.readFileSync(path.join(inputDir, inputName));
  const out = filterLines(data);

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, id + '.out'), out, { mode: 0o644 });
}

main();
