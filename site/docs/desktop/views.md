# Desktop Views Guide

`aildb-desktop` organizes every workflow into five dedicated views accessible from the left sidebar.

## 1. Search

The primary conversational search canvas.

<ThemeImage
  dark="/images/shots/search-feed-dark.png"
  light="/images/shots/search-feed-light.png"
  alt="aildb-desktop Search view with document preview"
  caption="Search view in dark and light modes, showing ranked result cards and the collapsible preview pane."
/>

- **Directory targets**: Enter plain words in the floating composer. By default, `aildb-desktop` refreshes changed files in the directory before scoring (matching `aildb search DIRECTORY --text`) and keeps the GGUF model loaded in memory between searches of the same directory.
- **File targets (`.aildb`)**: Enter a comma-separated query vector such as `0.25, -1.0, 0.5`.
- **Collapsible Options row**: Toggle the sliders button inside the composer to configure:
  - **Limit (`-k`)**: Maximum hits returned.
  - **Filters (`-f`)**: One or more metadata filter expressions (e.g. `language=rust`, `path^=src/`).
  - **Recall (`-r`)**: Optional recall share `(0, 1]` for grouped indexes.
  - **No refresh (`--stale`)**: Skip filesystem checks and search the existing `.aildb` immediately.
- **Interactive results & preview**: Each query appends a turn to the feed with rank, score badge, metadata pills, and a two-line text snippet. Click any card to open or update the right-hand preview pane with the full record text.
- **Re-run with updated options**: Submit an empty composer after modifying options to re-run your last query.

## 2. Index

Configure and run incremental directory indexing.

<ThemeImage
  dark="/images/shots/index-dark.png"
  alt="aildb-desktop Index view"
  caption="Index view with GGUF model settings, chunking parameters, and post-run stats grid."
/>

- **Embedding Model**: Enter or **Browse** for a GGUF model file, plus optional `Document prefix` and `Query prefix` (e.g. `search_document: ` and `search_query: ` for `nomic-embed-text`).
- **Chunking & Storage**:
  - `Lines per chunk` (default `40`) and `Bytes per chunk` (default `1500`).
  - **Keep text** (`--store`), **Groups** (`--groups`), and **8-bit integers** (`--int8`).
- **Live progress & resumable Stop**: Click **Index directory** to embed files with a live progress bar and file/chunk counters. Clicking **Stop** halts cleanly before the next 1,024-chunk batch; everything already published remains valid in `.aildb`, and the next run resumes from the remaining files.
- **Run summary**: Once complete, a stats grid displays files scanned, added, changed, removed, unchanged, chunks embedded, whether the index was rebuilt or compacted, and final byte size.

## 3. Browser

Verify file integrity and inspect every record inside an index.

<ThemeImage
  dark="/images/shots/browser-dark.png"
  alt="aildb-desktop Browser view"
  caption="Browser view displaying full CRC-32 validation stats alongside paginated record inspection."
/>

- Runs the exact same full-file validation as `aildb check`, displaying dimension, measure, active/removed records, segment count, groups, `int8` segments, sequence number, file bytes, tail bytes, and root section sizes.
- Lists records **200 per page** with chevron navigation controls that page smoothly without re-running the integrity check.
- Click any record to inspect its fields and stored text in the right-hand preview pane. Click **Check file** to re-verify on demand.

## 4. Build

Create standalone `.aildb` files from precomputed vectors and JSON Lines metadata.

<ThemeImage
  dark="/images/shots/build-dark.png"
  alt="aildb-desktop Build view"
  caption="Build view for compiling portable .aildb files from JSONL records and optional binary32 vectors."
/>

- Choose a **Records (JSON Lines)** file, an optional **Vectors (binary32)** file, and the **Output index file** path using file picker buttons.
- Select vector **Dimension** (inferred from records when inline vectors are present), distance **Measure** (`cosine`, `l2`, or `dot`), and enable **8-bit integers** and/or **Groups**.
- Once built, the new `.aildb` file automatically becomes the active target in the sidebar.

## 5. MCP

Connect the active directory or index file to AI coding agents without typing paths by hand.

<ThemeImage
  dark="/images/shots/mcp-dark.png"
  light="/images/shots/mcp-light.png"
  alt="aildb-desktop MCP view"
  caption="MCP view generates shell-safe copyable configurations for Claude Code, Codex, and generic MCP clients."
/>

Provides three ready-to-copy cards with instant check confirmation:

1. **Claude Code**: A shell-escaped `claude mcp add` command (POSIX single quotes on Linux/macOS; PowerShell-safe single quotes on Windows so backslashes and `$` are preserved).
2. **Codex (`~/.codex/config.toml`)**: Ready-to-paste TOML block.
3. **JSON (`mcpServers`)**: Standard JSON configuration block for other MCP-compatible clients.

The generated command automatically resolves the sibling `aildb` executable installed next to `aildb-desktop` when present, falling back to `aildb` on `PATH`.
