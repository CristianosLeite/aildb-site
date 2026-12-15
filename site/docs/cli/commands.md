# CLI Reference

`aildb` is a single executable. Every command prints **JSON Lines** (one JSON object per line) to `stdout` and nothing else. Errors print a single `aildb: <reason>` line to `stderr` and exit with a structured status code.

## Command synopsis

```text
aildb build FILE -r RECORDS [-v VECTORS] [-d N] [-m MEASURE] [--int8] [-g [N]]
aildb search FILE (-q QUERY | -x NUMBERS) [-k N] [-f FILTER]... [-p N | -r SHARE] [-t N] [--no-int8] [--data]
aildb index DIRECTORY [-m MODEL] [--document-prefix TEXT] [--query-prefix TEXT]
                      [--lines N] [--bytes N] [--store on|off] [--groups on|off]
                      [--int8 on|off] [-t N] [--gpu-layers N] [--device NAME]
aildb search DIRECTORY --text WORDS [--stale] [-k N] [-f FILTER]... [-p N | -r SHARE]
                       [-t N] [--no-int8] [--data] [--gpu-layers N] [--device NAME]
aildb mcp (-d DIRECTORY [--stale] | -s FILE [-m MODEL [--query-prefix TEXT]])
          [-t N] [--gpu-layers N] [--device NAME]
aildb embed -m MODEL [-p PREFIX] [--query] [-t N] [--gpu-layers N] [--device NAME] [TEXT]...
aildb devices
aildb check FILE
aildb compact FILE
aildb --version
aildb --help
```

## Exit statuses

| Code | Meaning |
|---:|---|
| `0` | Success. |
| `2` | Invalid arguments or usage error (usage written to `stderr`). |
| `3` | Invalid `.aildb` file, corrupt input JSONL, invalid vector, or dimension mismatch. |
| `4` | OS / I/O error: missing file, permission denied, disk full, or broken pipe. |
| `5` | Lock contention: another process is currently writing the same index (`<index>.lock`). |
| `6` | Unconfirmed durability: the index was written, but the OS did not confirm sync to disk. |
| `7` | Embedding engine error: missing/invalid GGUF file, unknown `--device`, or `llama.cpp` failure. |

## Output schemas

### `aildb build`

```json
{"records":1200,"dimension":768,"measure":"cosine","bytes":3781120}
```

### `aildb search`

One line per hit, ordered nearest-first (`rank` starts at `1`):

```json
{"rank":1,"score":0.8731268,"name":"src/store/reader.rs:41-80","fields":{"end":80,"language":"rust","path":"src/store/reader.rs","start":41},"data":"..."}
```

- `data` is included only with `--data` (and is `null` if the index stores no text or the payload is not valid UTF-8).
- Scores are formatted with the shortest decimal representation that round-trips identically to IEEE-754 `binary32`.

### `aildb index`

```json
{"files":212,"records":1840,"added":2,"changed":1,"removed":0,"unchanged":209,"embedded":31,"passed_over":14,"rebuilt":false,"compacted":false,"git":true,"bytes":6120448,"partial":[{"path":"manuals/pump.pdf","pages":[2,17]}]}
```

`partial` (aildb 0.3.2) lists the PDF files of the index of which pages could not be read, each with its `path` and the numbers of those `pages`; it is an empty list when every page was read.

### `aildb check`

```json
{"version":1,"dimension":768,"measure":"cosine","records":1200,"removed":40,"segments":2,"groups":35,"int8":0,"sequence":3,"bytes":3904512,"tail":0,"sections":{"config":212,"manifest":4810}}
```

- `tail` reports trailing bytes left after the last valid root by an interrupted writer. Non-zero `tail` is not an error; the next writer truncates it automatically.

### `aildb compact`

```json
{"records":1200,"bytes_before":3904512,"bytes_after":3781120}
```

### `aildb embed`

```json
{"vector":[0.024301,-0.0118,...]}
```

Reads positional `TEXT` arguments or one text per line from `stdin` when omitted. Outputs unnormalized float32 vectors in input order.

### `aildb devices`

```json
{"name":"Vulkan1","kind":"gpu","backend":"Vulkan","description":"NVIDIA GeForce RTX 3050 Laptop GPU","memory":4294967296,"memory_free":3965911040}
```

## Environment variables

| Variable | Effect |
|---|---|
| `AILDB_DEVICE` | Default compute device for `embed`, `index`, `search --text`, and `mcp` when `--device` is not passed (e.g. `gpu`, `cpu`, `Vulkan1`, `CUDA0`). |
