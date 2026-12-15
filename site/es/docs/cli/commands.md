# Referencia de CLI

`aildb` es un único ejecutable. Cada comando imprime **JSON Lines** (un objeto JSON por línea) en `stdout` y nada más. Los errores imprimen una única línea `aildb: <motivo>` en `stderr` y finalizan con un código de salida estructurado.

## Sinopsis de comandos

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

## Códigos de salida

| Código | Significado |
|---:|---|
| `0` | Éxito. |
| `2` | Argumentos inválidos o error de uso (uso enviado a `stderr`). |
| `3` | Archivo `.aildb` inválido, JSONL corrupto, vector inválido o dimensión incompatible. |
| `4` | Error del sistema/I/O: archivo inexistente, permiso denegado, disco lleno o pipe cerrado. |
| `5` | Contención de bloqueo: otro proceso está escribiendo el mismo índice (`<index>.lock`). |
| `6` | Durabilidad sin confirmar: el índice se escribió, pero el SO no confirmó la sincronización en disco. |
| `7` | Error del motor de embeddings: archivo GGUF inválido/ausente, `--device` desconocido o fallo de `llama.cpp`. |

## Esquemas de salida

### `aildb build`

```json
{"records":1200,"dimension":768,"measure":"cosine","bytes":3781120}
```

### `aildb search`

Una línea por resultado, del más cercano al más lejano (`rank` empieza en `1`):

```json
{"rank":1,"score":0.8731268,"name":"src/store/reader.rs:41-80","fields":{"end":80,"language":"rust","path":"src/store/reader.rs","start":41},"data":"..."}
```

- `data` solo aparece con `--data` (y es `null` si el índice no guarda texto o no es UTF-8).
- Las puntuaciones usan la representación decimal más corta que vuelve exactamente al mismo `binary32` IEEE-754.

### `aildb index`

```json
{"files":212,"records":1840,"added":2,"changed":1,"removed":0,"unchanged":209,"embedded":31,"passed_over":14,"rebuilt":false,"compacted":false,"git":true,"bytes":6120448,"partial":[{"path":"manuals/pump.pdf","pages":[2,17]}]}
```

`partial` (aildb 0.3.2) lista los PDF del índice con páginas que no se pudieron leer, cada uno con su `path` y los números de esas `pages`; es una lista vacía cuando se leyeron todas las páginas.

### `aildb check`

```json
{"version":1,"dimension":768,"measure":"cosine","records":1200,"removed":40,"segments":2,"groups":35,"int8":0,"sequence":3,"bytes":3904512,"tail":0,"sections":{"config":212,"manifest":4810}}
```

- `tail` indica bytes posteriores a la última raíz válida dejados por una escritura interrumpida. No constituye un fallo; el siguiente escritor los recorta automáticamente.

### `aildb compact`

```json
{"records":1200,"bytes_before":3904512,"bytes_after":3781120}
```

### `aildb embed`

```json
{"vector":[0.024301,-0.0118,...]}
```

Lee argumentos posicionales `TEXT` o una línea por texto desde `stdin`. Devuelve vectores float32 sin normalizar en el orden de entrada.

### `aildb devices`

```json
{"name":"Vulkan1","kind":"gpu","backend":"Vulkan","description":"NVIDIA GeForce RTX 3050 Laptop GPU","memory":4294967296,"memory_free":3965911040}
```

## Variables de entorno

| Variable | Efecto |
|---|---|
| `AILDB_DEVICE` | Dispositivo predeterminado para `embed`, `index`, `search --text` y `mcp` cuando no se indica `--device` (ej. `gpu`, `cpu`, `Vulkan1`, `CUDA0`). |
