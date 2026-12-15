# Directory Indexing & Semantic Search

`aildb index DIRECTORY` creates and incrementally maintains a single-file semantic index at `DIRECTORY/.aildb` using the built-in `llama.cpp` embedding engine. Every piece of metadata — configuration, model path, prefixes, and tracked file manifest — is stored inside root sections of `.aildb`, so copying that file copies the entire index.

## Creating and refreshing an index

```bash
aildb index DIRECTORY \
  -m /path/to/nomic-embed-text-v1.5.Q4_K_M.gguf \
  --document-prefix "search_document: " \
  --query-prefix "search_query: "
```

On subsequent runs you can omit every option you already configured:

```bash
aildb index DIRECTORY
```

### Options

| Option | Default (new index) | Description |
|---|---|---|
| `-m, --model FILE` | Required once | Path to the GGUF embedding model file. |
| `--document-prefix TEXT` | `""` | Prefix prepended before each chunk when indexing. |
| `--query-prefix TEXT` | `""` | Prefix prepended before query words during `search --text`. |
| `--lines N` | `40` | Maximum lines per chunk (`>= 1`). |
| `--bytes N` | `1500` | Maximum UTF-8 bytes per chunk (`64..=65536`). |
| `--store on\|off` | `on` | Store raw chunk text as record `data`. |
| `--groups on\|off` | `on` | Cluster segments of `>= 1024` records into IVF groups. |
| `--int8 on\|off` | `off` | Store 8-bit quantized vectors alongside float32 for faster exact pruning. |
| `-t, --threads N` | `0` (all cores) | CPU threads for embedding (not persisted in `.aildb`). |
| `--gpu-layers N` | All layers | Number of model layers offloaded to GPU (`0` = CPU only). |
| `--device NAME` | Auto | Target device from `aildb devices`, or `cpu` / `gpu` / `igpu`. |

### Output JSON summary

```json
{"files":212,"records":1840,"added":2,"changed":1,"removed":0,"unchanged":209,"embedded":31,"passed_over":14,"rebuilt":false,"compacted":false,"git":true,"bytes":6120448,"partial":[{"path":"manuals/pump.pdf","pages":[2,17]}]}
```

## File discovery, text, and PDF support

- **Inside a Git work tree**: Uses `git ls-files --cached --others --exclude-standard`, indexing tracked files and untracked non-ignored files while respecting `.gitignore`.
- **Outside Git**: Walks all files below `DIRECTORY` except `.git/`.
- **Safety**: Symbolic links are never followed or indexed. Non-UTF-8 filenames are skipped. Paths are normalized with `/` on every OS.
- **Plain text**: Any valid UTF-8 text file (no control bytes below `0x20` except tab, LF, FF, CR, and no `0x7F`). Files larger than **1 MiB (1,048,576 bytes)** are streamed in 64 KiB parts so memory usage stays bounded regardless of file size.
- **PDF documents**: Files ending in `.pdf` starting with `%PDF-` are extracted page by page (`language="pdf"`, `start` and `end` set to the 1-based page number). Unreadable or image-only pages are safely skipped without aborting the document.
- **Partial PDF files** (aildb 0.3.2): a PDF file with a page that could not be read is reported under `partial`, with the numbers of the pages that were left out, in every run and by the MCP tool; its other pages are indexed and searched.

## Chunking rules & metadata fields

Chunks preserve whole lines up to `--lines` (default 40) and `--bytes` (default 1500). Once a chunk crosses half of either limit, aildb prefers ending at the next blank line so functions and paragraphs stay intact. Blank-only chunks are discarded.

Every chunk produces a record with:

| Field | Value |
|---|---|
| `name` | `PATH:START-END` (1-based line numbers or PDF page numbers) |
| `path` | Relative path using `/` separators |
| `start`, `end` | Integer start and end lines (or page numbers for PDF) |
| `language` | Detected from file extension (`rust`, `python`, `markdown`, `pdf`, or `text`) |
| `data` | Raw chunk text (unless `--store off`) |

## Incremental updates, batching & auto-compaction

- **Fast stat + SHA-256 tracking**: Unchanged files matching recorded size and mtime (outside the clock granularity window) are skipped without reading. Modified files are hashed with SHA-256 and only re-embedded if their bytes changed.
- **Crash-safe batched publishing**: Large runs append and publish a new segment every ~**1,024 chunks**. If you interrupt a long indexing run (`Ctrl+C` or desktop **Stop**), everything published so far stays valid and the next run embeds only the remaining files.
- **Automatic compaction**: Whenever an index exceeds **16 segments** or accumulates **more removed records than live records**, `aildb index` automatically compacts it into a single optimized segment (building IVF groups if `--groups on` and records `>= 1024`).
- **Configuration changes**: Changing the model bytes (by SHA-256), `--document-prefix`, `--lines`, `--bytes`, or `--store` triggers an automatic full rebuild (`"rebuilt":true`). Changing `--query-prefix`, `--groups`, `--int8`, or moving the same model file to another path does not require re-embedding existing records.

## Searching a directory in words

```bash
aildb search DIRECTORY --text "where is the file lock acquired?" -k 5 --data
```

- Automatically refreshes the directory index before searching so newly edited, uncommitted files appear immediately.
- Pass `--stale` to skip the refresh and query the currently published `.aildb` as-is (useful when another writer holds `.aildb.lock` or for read-only mounts).
- Combine with any [metadata filter](/docs/cli/custom-indexes#metadata-filters), `-r / --recall`, `-p / --probes`, `--device`, or `--threads`.
- `--min-score SCORE` (aildb 0.3.2) prints only the records of at least this score, for a cosine or dot-product index. It is opt-in and has no default: a score is a similarity that compares the results of one model and one collection, not a probability, and the engine's evaluation found no threshold that tells an unanswerable question from an answerable one.
