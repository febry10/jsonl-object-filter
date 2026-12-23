# JSONL Object Filter

[![make.fun · u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/febry10/jsonl-object-filter/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/febry10/jsonl-object-filter/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

A Node 22 program that filters a JSON Lines file, keeping only the lines that
parse (per RFC 8259) as a single JSON value whose top level is an object.
Each kept line is written with its original bytes unchanged, followed by one
LF. Everything else is dropped: arrays, strings, numbers, booleans, null,
malformed JSON, and blank or whitespace-only lines.

## How it runs

The grader starts the program with no argument. It reads the single input
file from the input directory (`MAKEFUN_INPUT_DIR`, default `/input`) and
writes the answer to the output directory (`MAKEFUN_OUTPUT_DIR`, default
`/output`), as `<id>.out`. The output file is always written, even when no
line passes (empty file) and even for a 0-byte input. Exit code 0 on success.

As a fallback (the brief's original interface), `node main.ts <path>` reads
that file and writes the result to stdout.

## Rules honoured

- A line ends at LF (`0x0A`) only. A CR (`0x0D`) is a byte of its line, never
  a line end. A last line with no trailing LF is still a line; a file ending
  in LF has no extra line after it.
- A line passes iff `JSON.parse` of the line text succeeds and the value is
  a non-null, non-array object. `JSON.parse` matches the RFC 8259 grammar
  exactly: lone-surrogate escapes like `\ud800`, huge numbers like `1e400`,
  duplicate keys, `__proto__` keys and empty keys all pass; `01`, `NaN`,
  single quotes, trailing commas, two values on one line and raw control
  characters inside strings all fail.
- Leading/trailing spaces, tabs and CRs of kept lines are preserved byte for
  byte; nothing is reformatted or re-escaped.
- Performance: the file is read once as a buffer, split at LF, and only
  lines whose first non-whitespace byte is `{` are handed to `JSON.parse`.
  Kept line byte-ranges are collected and written once. About 0.8 s on a
  20 MB / 100,000-line file on this machine (10 s cap on the largest tests).

## Files

- `main.ts` — the whole program (plain JavaScript, Node.js standard library
  only, no network, deterministic).
- `LICENSE` — MIT.
