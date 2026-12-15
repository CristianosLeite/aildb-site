# Embedding Engine, Models & GPU Acceleration

aildb compiles `llama.cpp` from source and links it directly into the executable. It never spawns an inference server or makes network calls during indexing or search — all embeddings are computed locally from a **GGUF** file on disk.

## Choosing a GGUF model

Any GGUF embedding model supported by `llama.cpp` works. Since aildb-desktop 0.1.2, `aildb-installer` offers a model by the device that computes:

| Installed variant | Model | File | Size | Dimensions | Document prefix | Query prefix |
|---|---|---|---|---|---|---|
| `cpu` | nomic-embed-text v1.5, 4-bit | `nomic-embed-text-v1.5.Q4_K_M.gguf` | 84,106,624 bytes | 768 | `search_document: ` | `search_query: ` |
| `vulkan`, `cuda`, `metal` | Qwen3-Embedding-0.6B, 8-bit | `Qwen3-Embedding-0.6B-Q8_0.gguf` | 639,150,592 bytes | 1024 | none | `Instruct: Given a web search query, retrieve relevant passages that answer the query` then, on its own line, `Query:` |

Both are Apache-2.0 and are verified by SHA-256 (`d4e388894e09cf3816e8b0896d81d265b55e7a9fff9ab03fe8bf4ef5e11295ac` and `06507c7b42688469c4e7298b0a1e16deff06caf291cf0a5b278c308249c3e439`). In the engine's evaluation on Portuguese questions phrased in other words than the text, Qwen3-Embedding found 7 of 24 at the first place and 19 within ten where nomic-embed-text found 3 and 12, and a query took it 151.7 ms on the processor against 17.1 ms (`docs/evaluation.md` of aildb, 2026-12-15) — which is why it is offered where a graphics card computes.

- **Model identity**: aildb tracks a model by the **SHA-256 hash of its bytes**, not its filename. Moving a model to a different folder does not trigger re-indexing.
- **Document & query prefixes**: Many embedding models expect task prefixes (see the table above). aildb adds no implicit prefix — supply them with `--document-prefix` and `--query-prefix` once when creating the index.
- **Context length & batching**: Texts longer than the model's context window are truncated at the start. Consecutive texts are batched together (up to 32 texts fitting within one context window) for higher throughput.

## Standalone embeddings (`aildb embed`)

Generate raw embeddings from shell scripts or data pipelines:

```bash
# Positional arguments
aildb embed -m ~/models/nomic-embed-text-v1.5.Q4_K_M.gguf \
  -p "search_document: " \
  "first document" "second document"

# One text per line from stdin
cat lines.txt | aildb embed -m ~/models/nomic-embed-text-v1.5.Q4_K_M.gguf -p "search_document: "
```

## Discovering and selecting devices

List every CPU and GPU device available to your binary:

```bash
aildb devices
```

Example output on a Vulkan-enabled build:

```json
{"name":"Vulkan0","kind":"igpu","backend":"Vulkan","description":"Intel(R) Iris(R) Xe Graphics (ADL GT2)","memory":49558093824,"memory_free":44602228736}
{"name":"Vulkan1","kind":"gpu","backend":"Vulkan","description":"NVIDIA GeForce RTX 3050 Laptop GPU","memory":4294967296,"memory_free":3965911040}
{"name":"CPU","kind":"cpu","backend":"CPU","description":"12th Gen Intel(R) Core(TM) i7-12700H","memory":66077458432,"memory_free":66077458432}
```

Select a device per command with `--device`, or set a machine-wide default via `AILDB_DEVICE`:

```bash
export AILDB_DEVICE=gpu          # or cpu, igpu, Vulkan1, CUDA0, MTL0
aildb index ~/src/project
```

- `--device cpu` is equivalent to `--gpu-layers 0` (no layers offloaded to GPU).
- Device names are **never stored inside `.aildb`** so your index stays portable across machines.
- Because floating-point rounding differs slightly across GPU drivers and quantizations, it is best to index and search using the same model file and device.

## GPU backends & build features

`aildb-installer` automatically installs the best pre-built GPU variant for your machine. If you build from source, enable one of the Cargo features:

| Feature | Target hardware | Build prerequisites |
|---|---|---|
| *(default: `llama`)* | CPU (all OSes) | Rust 1.90+, CMake, C++ compiler, libclang |
| `--features vulkan` | AMD, Intel, NVIDIA GPUs via Vulkan | `glslc`, `libvulkan-dev`, `spirv-headers` (Linux) or LunarG Vulkan SDK (Windows) |
| `--features cuda` | NVIDIA GPUs via CUDA | Matching NVIDIA CUDA Toolkit (`CUDA_PATH`, `CUDACXX`) |
| `--features metal` | Apple Silicon macOS | Xcode Command Line Tools |
| `--features static-stdcxx` | Portable Linux binaries | Links C++ stdlib statically |

## Measured GPU vs CPU timings

Measured on **2026-12-06** (`time`, Intel Core i7-12700H with 20 threads + NVIDIA GeForce RTX 3050 Laptop GPU 4 GB, Linux, indexing a copy of `docs/` and `src/` at revision `a0d3c3b`, 55 files / 381 chunks, `nomic-embed-text v1.5`):

| Build & Device | Time (381 chunks) | Notes |
|---|---|---|
| **Vulkan (`gpu` / auto)** | **5.9 – 6.0 s** *(11.7 s first shader compile)* | 60 MB binary; ~0.2 s single warm text query |
| **CUDA (`gpu`)** | **8.2 – 8.6 s** | Peak 448 MiB VRAM; ~729 MB binary with bundled CUDA libs |
| **Vulkan (`igpu`)** | **58.4 – 59.1 s** | Intel Iris Xe integrated GPU |
| **CPU (`--gpu-layers 0`)** | **75.8 – 78.1 s** | 25 MB binary; ~0.06 s single CLI query load |

::: tip Single-query CLI vs MCP server on GPU
Initializing a CUDA or Vulkan context adds ~0.2–0.4 s per process invocation on one-off CLI queries. Use `aildb mcp` or `aildb-desktop` to keep the model loaded on GPU between searches.
:::
