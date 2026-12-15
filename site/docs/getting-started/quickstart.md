# Quick Start

Go from zero to local semantic search and MCP agent integration in five minutes.

## Path A: Desktop App

1. **Launch `aildb-desktop`** from your application menu or terminal. It opens directly on the **Search** canvas.
2. **Open a project folder**: Click **Open folder** (or paste an existing folder path directly into the composer and press Enter).
3. **Index the folder**: Switch to the **Index** tab in the left sidebar.
   - If you let `aildb-installer` download the default GGUF model, the model path and its prefixes are already filled in, and a line above them says which model it is (Qwen3-Embedding-0.6B with a graphics card, nomic-embed-text v1.5 with the processor alone).
   - Otherwise, click **Browse** to select any local GGUF embedding model.
   - Click **Index directory** and watch live progress as files are chunked and embedded into `YOUR_FOLDER/.aildb`.
4. **Search in plain words**: Return to **Search**, type a question (for example `"how does crash recovery work?"`), and press Enter.
   - Click any result card to open the full document preview panel on the right.
   - Open **Options** inside the composer to adjust the result limit (`-k`), add metadata filters (e.g. `language=rust`), set a `recall` target, or toggle `No refresh`.
5. **Connect an AI agent**: Switch to the **MCP** tab in the sidebar and click **Copy** on the **Claude Code**, **Codex**, or **JSON (`mcpServers`)** card.

## Path B: Command Line

### 1. Index a directory

Point `aildb index` at any code repository or document folder and specify your GGUF model once:

```bash
aildb index ~/src/project \
  -m ~/.local/share/aildb/models/nomic-embed-text-v1.5.Q4_K_M.gguf \
  --document-prefix "search_document: " \
  --query-prefix "search_query: "
```

Output is a single JSON summary line:

```json
{"files":212,"records":1840,"added":212,"changed":0,"removed":0,"unchanged":0,"embedded":1840,"passed_over":14,"rebuilt":false,"compacted":false,"git":true,"bytes":6120448}
```

The index is stored in `~/src/project/.aildb`, including the model path, prefixes, and tracked file hashes.

### 2. Search in natural language

You do not need to pass the model path again. Every search automatically refreshes modified or new files before scoring:

```bash
aildb search ~/src/project \
  --text "what happens when a build is interrupted" \
  -k 5 --data
```

Filter results by language, path prefix, or line range using `-f`:

```bash
aildb search ~/src/project \
  --text "atomic rename durability" \
  -f "language=rust" \
  -f "path^=src/store/" \
  -k 5 --data
```

Each hit is printed as JSON Lines:

```json
{"rank":1,"score":0.8731268,"name":"src/store/writer.rs:41-80","fields":{"end":80,"language":"rust","path":"src/store/writer.rs","start":41},"data":"..."}
```

### 3. Verify integrity

Check every header, segment, and CRC-32 checksum inside your `.aildb` file:

```bash
aildb check ~/src/project/.aildb
```

### 4. Expose to Claude Code or Codex via MCP

Connect the same indexed directory to your AI coding agent with zero extra setup:

::: code-group

```bash [Claude Code]
claude mcp add aildb -- aildb mcp -d ~/src/project
```

```toml [Codex (~/.codex/config.toml)]
[mcp_servers.aildb]
command = "aildb"
args = ["mcp", "-d", "/home/you/src/project"]
```

:::

## Where to go next

- Explore all five views in the [Desktop Views Guide](/docs/desktop/views).
- Learn how chunking, PDFs, and incremental refreshes work in [Directory Indexing](/docs/cli/directory-indexing).
- Build custom non-text vector databases with [Custom Indexes & Filters](/docs/cli/custom-indexes).
- Tune [MCP Integration](/docs/guides/mcp-integration) and [GPU Acceleration](/docs/guides/embeddings-gpu).
