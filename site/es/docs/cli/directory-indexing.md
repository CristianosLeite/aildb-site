# Indexación de Directorios y Búsqueda Semántica

`aildb index DIRECTORIO` crea y mantiene incrementalmente un índice semántico en un único archivo `DIRECTORIO/.aildb` usando el motor `llama.cpp` integrado. Toda la configuración — ruta del modelo, prefijos y manifiesto de archivos — vive en las secciones raíz de `.aildb`, por lo que copiar el archivo copia todo el índice.

## Crear y actualizar un índice

```bash
aildb index DIRECTORIO \
  -m /ruta/a/nomic-embed-text-v1.5.Q4_K_M.gguf \
  --document-prefix "search_document: " \
  --query-prefix "search_query: "
```

En ejecuciones posteriores puedes omitir todas las opciones ya guardadas:

```bash
aildb index DIRECTORIO
```

### Opciones

| Opción | Por defecto (índice nuevo) | Descripción |
|---|---|---|
| `-m, --model ARCHIVO` | Obligatorio la 1ª vez | Ruta al archivo de modelo GGUF. |
| `--document-prefix TEXTO` | `""` | Prefijo antepuesto a cada fragmento al indexar. |
| `--query-prefix TEXTO` | `""` | Prefijo antepuesto a las consultas en `search --text`. |
| `--lines N` | `40` | Máximo de líneas por fragmento (`>= 1`). |
| `--bytes N` | `1500` | Máximo de bytes UTF-8 por fragmento (`64..=65536`). |
| `--store on\|off` | `on` | Guarda el texto del fragmento en `data`. |
| `--groups on\|off` | `on` | Agrupa segmentos de `>= 1024` registros en clusters IVF. |
| `--int8 on\|off` | `off` | Almacena vectores cuantizados de 8 bits para poda exacta más rápida. |
| `-t, --threads N` | `0` (todos los núcleos) | Hilos de CPU para embeddings (no se guarda en `.aildb`). |
| `--gpu-layers N` | Todas las capas | Capas enviadas a la GPU (`0` = solo CPU). |
| `--device NOMBRE` | Automático | Dispositivo de `aildb devices`, o `cpu` / `gpu` / `igpu`. |

### Resumen JSON de salida

```json
{"files":212,"records":1840,"added":2,"changed":1,"removed":0,"unchanged":209,"embedded":31,"passed_over":14,"rebuilt":false,"compacted":false,"git":true,"bytes":6120448,"partial":[{"path":"manuals/pump.pdf","pages":[2,17]}]}
```

## Descubrimiento de archivos, texto y PDFs

- **Dentro de un repositorio Git**: Usa `git ls-files --cached --others --exclude-standard`, indexando archivos rastreados y no rastreados que respeten `.gitignore`.
- **Fuera de Git**: Recorre todos los archivos bajo `DIRECTORIO` excepto `.git/`.
- **Seguridad**: Nunca sigue enlaces simbólicos. Omite nombres no UTF-8. Normaliza rutas con `/` en todos los sistemas.
- **Texto UTF-8**: Cualquier archivo de texto UTF-8 válido. Archivos mayores de **1 MiB (1,048,576 bytes)** se leen en streaming en bloques de 64 KiB manteniendo la memoria acotada.
- **Documentos PDF**: Los archivos `.pdf` que empiezan por `%PDF-` se extraen página por página (`language="pdf"`, `start` y `end` con el número de página desde 1). Las páginas ilegibles o sin texto se omiten de forma segura.
- **PDF parciales** (aildb 0.3.2): un PDF con una página que no se pudo leer aparece en `partial`, con los números de las páginas que quedaron fuera, en cada ejecución y en la herramienta MCP; sus otras páginas se indexan y se buscan.

## Reglas de fragmentación y metadatos

Cada fragmento respeta líneas completas hasta `--lines` (40) y `--bytes` (1500). Al superar la mitad de cualquiera de ambos límites, aildb prefiere cortar en la siguiente línea en blanco para no partir funciones o párrafos.

Cada fragmento produce un registro con:

| Campo | Valor |
|---|---|
| `name` | `RUTA:INICIO-FIN` (líneas o páginas PDF desde 1) |
| `path` | Ruta relativa usando `/` |
| `start`, `end` | Líneas inicial y final enteras (o número de página en PDF) |
| `language` | Detectado por extensión (`rust`, `python`, `markdown`, `pdf` o `text`) |
| `data` | Texto del fragmento (salvo con `--store off`) |

## Actualización incremental, lotes y compactación automática

- **Seguimiento stat + SHA-256**: Archivos sin cambios de tamaño y fecha se omiten sin leerlos. Los modificados se verifican con SHA-256 y solo se re-embedan si cambian sus bytes.
- **Publicación por lotes tolerante a fallos**: Ejecuciones largas publican un segmento cada ~**1,024 fragmentos**. Si interrumpes (`Ctrl+C` o **Stop**), lo publicado queda válido y la siguiente ejecución continúa con lo pendiente.
- **Compactación automática**: Si el índice supera **16 segmentos** o tiene **más registros eliminados que vivos**, `aildb index` lo compacta automáticamente a un único segmento optimizado.
- **Cambios de configuración**: Cambiar los bytes del modelo (SHA-256), `--document-prefix`, `--lines`, `--bytes` o `--store` reconstruye el índice (`"rebuilt":true`). Cambiar `--query-prefix`, `--groups`, `--int8` o mover el mismo modelo de ruta no requiere re-embedar.

## Buscar en un directorio con palabras

```bash
aildb search DIRECTORIO --text "where is the file lock acquired?" -k 5 --data
```

- Actualiza automáticamente el índice antes de buscar para incluir cambios aún sin commit.
- Usa `--stale` para omitir la actualización y consultar el `.aildb` publicado tal cual.
- Combina con [filtros de metadatos](/es/docs/cli/custom-indexes#filtros-de-metadatos--f), `-r / --recall`, `-p / --probes`, `--device` o `--threads`.
- `--min-score PUNTUACIÓN` (aildb 0.3.2) imprime solo los registros con al menos esa puntuación, para índices de coseno o producto interno. Es opcional y no tiene valor por defecto: la puntuación es una similitud que compara resultados de un mismo modelo y una misma colección, no una probabilidad, y la evaluación del motor no encontró un umbral que separe una pregunta sin respuesta de una con respuesta.
