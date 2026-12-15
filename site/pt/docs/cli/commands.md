# Referência da CLI

`aildb` é um único executável. Todos os comandos imprimem **JSON Lines** (um objeto JSON por linha) em `stdout` e nada além disso. Erros gravam uma única linha `aildb: <motivo>` em `stderr` e retornam um código de saída estruturado.

## Sinopse de comandos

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

## Códigos de saída

| Código | Significado |
|---:|---|
| `0` | Sucesso. |
| `2` | Argumentos inválidos ou erro de uso (uso impresso em `stderr`). |
| `3` | Arquivo `.aildb` inválido, JSONL corrompido, vetor inválido ou incompatibilidade de dimensão. |
| `4` | Erro de sistema/I/O: arquivo inexistente, permissão negada, disco cheio ou pipe fechado. |
| `5` | Contenção de lock: outro processo está escrevendo no mesmo índice (`<index>.lock`). |
| `6` | Durabilidade não confirmada: o índice foi escrito, mas o SO não confirmou a sincronização em disco. |
| `7` | Erro no motor de embeddings: arquivo GGUF ausente/inválido, `--device` desconhecido ou falha no `llama.cpp`. |

## Formatos de saída

### `aildb build`

```json
{"records":1200,"dimension":768,"measure":"cosine","bytes":3781120}
```

### `aildb search`

Uma linha por resultado, do mais próximo ao mais distante (`rank` começa em `1`):

```json
{"rank":1,"score":0.8731268,"name":"src/store/reader.rs:41-80","fields":{"end":80,"language":"rust","path":"src/store/reader.rs","start":41},"data":"..."}
```

- `data` só é incluído com `--data` (e vale `null` se o índice não guardar texto ou o conteúdo não for UTF-8).
- As pontuações usam a menor representação decimal que volta ao mesmo `binary32` IEEE-754.

### `aildb index`

```json
{"files":212,"records":1840,"added":2,"changed":1,"removed":0,"unchanged":209,"embedded":31,"passed_over":14,"rebuilt":false,"compacted":false,"git":true,"bytes":6120448,"partial":[{"path":"manuals/pump.pdf","pages":[2,17]}]}
```

`partial` (aildb 0.3.2) lista os PDFs do índice que têm páginas que não puderam ser lidas, cada um com seu `path` e os números dessas `pages`; é uma lista vazia quando todas as páginas foram lidas.

### `aildb check`

```json
{"version":1,"dimension":768,"measure":"cosine","records":1200,"removed":40,"segments":2,"groups":35,"int8":0,"sequence":3,"bytes":3904512,"tail":0,"sections":{"config":212,"manifest":4810}}
```

- `tail` informa bytes residuais após a última raiz válida deixados por uma escrita interrompida. Não é erro; o próximo escritor remove automaticamente.

### `aildb compact`

```json
{"records":1200,"bytes_before":3904512,"bytes_after":3781120}
```

### `aildb embed`

```json
{"vector":[0.024301,-0.0118,...]}
```

Lê argumentos posicionais `TEXT` ou uma linha por texto de `stdin`. Retorna vetores float32 brutos (não normalizados) na mesma ordem.

### `aildb devices`

```json
{"name":"Vulkan1","kind":"gpu","backend":"Vulkan","description":"NVIDIA GeForce RTX 3050 Laptop GPU","memory":4294967296,"memory_free":3965911040}
```

## Variáveis de ambiente

| Variável | Efeito |
|---|---|
| `AILDB_DEVICE` | Dispositivo padrão para `embed`, `index`, `search --text` e `mcp` quando `--device` não é informado (ex.: `gpu`, `cpu`, `Vulkan1`, `CUDA0`). |
