# Motor de Embeddings, Modelos y GPU

aildb compila `llama.cpp` desde el código fuente y lo enlaza directamente al ejecutable. Nunca inicia un servidor de inferencia ni realiza llamadas de red durante la indexación o búsqueda — todos los embeddings se calculan localmente a partir de un archivo **GGUF** en disco.

## Elegir un modelo GGUF

Funciona cualquier modelo GGUF de embeddings soportado por `llama.cpp`. Desde aildb-desktop 0.1.2, `aildb-installer` ofrece un modelo según el dispositivo que calcula:

| Variante instalada | Modelo | Archivo | Tamaño | Dimensiones | Prefijo de documento | Prefijo de consulta |
|---|---|---|---|---|---|---|
| `cpu` | nomic-embed-text v1.5, 4 bits | `nomic-embed-text-v1.5.Q4_K_M.gguf` | 84,106,624 bytes | 768 | `search_document: ` | `search_query: ` |
| `vulkan`, `cuda`, `metal` | Qwen3-Embedding-0.6B, 8 bits | `Qwen3-Embedding-0.6B-Q8_0.gguf` | 639,150,592 bytes | 1024 | ninguno | `Instruct: Given a web search query, retrieve relevant passages that answer the query` y, en una línea propia, `Query:` |

Ambos son Apache-2.0 y se verifican por SHA-256 (`d4e388894e09cf3816e8b0896d81d265b55e7a9fff9ab03fe8bf4ef5e11295ac` y `06507c7b42688469c4e7298b0a1e16deff06caf291cf0a5b278c308249c3e439`). En la evaluación del motor con preguntas en portugués escritas con otras palabras que las del texto, Qwen3-Embedding encontró 7 de 24 en el primer lugar y 19 entre los diez primeros, frente a 3 y 12 de nomic-embed-text, y una consulta le tomó 153.8 ms en el procesador frente a 16.9 ms (`docs/evaluation.md` de aildb, 2026-12-15) — por eso se ofrece donde calcula una tarjeta gráfica.

- **Identidad del modelo**: aildb identifica un modelo por el **hash SHA-256 de sus bytes**, no por su nombre de archivo. Mover el archivo a otra carpeta no obliga a re-indexar.
- **Prefijos de documento y consulta**: Muchos modelos requieren prefijos específicos (ver la tabla anterior). aildb no añade prefijos implícitos — proporciónalos con `--document-prefix` y `--query-prefix` al crear el índice.
- **Longitud de contexto y batching**: Los textos que superan la ventana del modelo se truncan por el inicio. Los textos consecutivos se procesan en lotes de hasta 32 textos dentro de una ventana de contexto para mayor rendimiento.

## Embeddings independientes (`aildb embed`)

Genera embeddings desde scripts o pipelines de datos:

```bash
# Argumentos posicionales
aildb embed -m ~/models/nomic-embed-text-v1.5.Q4_K_M.gguf \
  -p "search_document: " \
  "primer documento" "segundo documento"

# Un texto por línea desde stdin
cat lines.txt | aildb embed -m ~/models/nomic-embed-text-v1.5.Q4_K_M.gguf -p "search_document: "
```

## Descubrir y seleccionar dispositivos

Lista todas las CPUs y GPUs disponibles para tu binario:

```bash
aildb devices
```

Ejemplo en una compilación con Vulkan:

```json
{"name":"Vulkan0","kind":"igpu","backend":"Vulkan","description":"Intel(R) Iris(R) Xe Graphics (ADL GT2)","memory":49558093824,"memory_free":44602228736}
{"name":"Vulkan1","kind":"gpu","backend":"Vulkan","description":"NVIDIA GeForce RTX 3050 Laptop GPU","memory":4294967296,"memory_free":3965911040}
{"name":"CPU","kind":"cpu","backend":"CPU","description":"12th Gen Intel(R) Core(TM) i7-12700H","memory":66077458432,"memory_free":66077458432}
```

Selecciona por comando con `--device`, o define un valor predeterminado con `AILDB_DEVICE`:

```bash
export AILDB_DEVICE=gpu          # o cpu, igpu, Vulkan1, CUDA0, MTL0
aildb index ~/src/project
```

- `--device cpu` equivale a `--gpu-layers 0` (ninguna capa en GPU).
- El dispositivo **nunca se guarda dentro de `.aildb`**, preservando la portabilidad entre equipos.
- Dado que el redondeo en punto flotante varía ligeramente entre drivers GPU y cuantizaciones, conviene indexar y consultar con el mismo modelo y dispositivo.

## Backends de GPU y features de compilación

`aildb-installer` instala automáticamente la mejor variante precompilada. Si compilas desde el código fuente, activa la feature correspondiente:

| Feature | Hardware objetivo | Prerrequisitos de compilación |
|---|---|---|
| *(por defecto: `llama`)* | CPU (todos los SO) | Rust 1.90+, CMake, compilador C++, libclang |
| `--features vulkan` | GPUs AMD, Intel y NVIDIA vía Vulkan | `glslc`, `libvulkan-dev`, `spirv-headers` (Linux) o LunarG Vulkan SDK (Windows) |
| `--features cuda` | GPUs NVIDIA vía CUDA | NVIDIA CUDA Toolkit compatible (`CUDA_PATH`, `CUDACXX`) |
| `--features metal` | macOS Apple Silicon | Xcode Command Line Tools |
| `--features static-stdcxx` | Binarios portátiles en Linux | Enlaza la librería estándar C++ estáticamente |

## Tiempos medidos: GPU vs CPU

Medido el **2026-12-06** (`time`, Intel Core i7-12700H de 20 hilos + NVIDIA GeForce RTX 3050 Laptop GPU 4 GB, Linux, indexando una copia de `docs/` y `src/` en la revisión `a0d3c3b`, 55 archivos / 381 fragmentos, `nomic-embed-text v1.5`):

| Build y Dispositivo | Tiempo (381 fragmentos) | Notas |
|---|---|---|
| **Vulkan (`gpu` / auto)** | **5.9 – 6.0 s** *(11.7 s en la 1ª compilación de shaders)* | Binario de 60 MB; ~0.2 s por consulta aislada warm |
| **CUDA (`gpu`)** | **8.2 – 8.6 s** | Pico de 448 MiB VRAM; binario ~729 MB con librerías CUDA |
| **Vulkan (`igpu`)** | **58.4 – 59.1 s** | GPU integrada Intel Iris Xe |
| **CPU (`--gpu-layers 0`)** | **75.8 – 78.1 s** | Binario de 25 MB; ~0.06 s en consulta CLI puntual |

::: tip Consulta CLI puntual vs servidor MCP en GPU
Inicializar el contexto CUDA o Vulkan añade ~0.2–0.4 s por ejecución en consultas CLI sueltas. Usa `aildb mcp` o `aildb-desktop` para mantener el modelo residente en GPU entre búsquedas.
:::
