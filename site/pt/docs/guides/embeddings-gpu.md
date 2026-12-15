# Motor de Embeddings, Modelos e GPU

O aildb compila o `llama.cpp` a partir do código-fonte e o embute diretamente no executável. Ele nunca sobe um servidor de inferência nem faz chamadas de rede durante indexação ou busca — todos os embeddings são calculados localmente a partir de um arquivo **GGUF** no disco.

## Escolhendo um modelo GGUF

Qualquer modelo GGUF de embeddings suportado pelo `llama.cpp` funciona. Desde o aildb-desktop 0.1.2, o `aildb-installer` oferece um modelo conforme o dispositivo que calcula:

| Variante instalada | Modelo | Arquivo | Tamanho | Dimensões | Prefixo de documento | Prefixo de consulta |
|---|---|---|---|---|---|---|
| `cpu` | nomic-embed-text v1.5, 4 bits | `nomic-embed-text-v1.5.Q4_K_M.gguf` | 84.106.624 bytes | 768 | `search_document: ` | `search_query: ` |
| `vulkan`, `cuda`, `metal` | Qwen3-Embedding-0.6B, 8 bits | `Qwen3-Embedding-0.6B-Q8_0.gguf` | 639.150.592 bytes | 1024 | nenhum | `Instruct: Given a web search query, retrieve relevant passages that answer the query` e, em uma linha própria, `Query:` |

Os dois são Apache-2.0 e validados por SHA-256 (`d4e388894e09cf3816e8b0896d81d265b55e7a9fff9ab03fe8bf4ef5e11295ac` e `06507c7b42688469c4e7298b0a1e16deff06caf291cf0a5b278c308249c3e439`). Na avaliação do motor com perguntas em português escritas com outras palavras que as do texto, o Qwen3-Embedding achou 7 de 24 na primeira posição e 19 entre as dez primeiras, contra 3 e 12 do nomic-embed-text, e uma consulta levou 153,8 ms no processador contra 16,9 ms (`docs/evaluation.md` do aildb, 2026-12-15) — por isso ele é oferecido onde uma placa de vídeo calcula.

- **Identidade do modelo**: O aildb identifica modelos pelo **hash SHA-256 dos bytes**, não pelo nome do arquivo. Mover o modelo de pasta não dispara re-indexação.
- **Prefixos de documento e consulta**: Muitos modelos exigem prefixos específicos (veja a tabela acima). O aildb não adiciona prefixos implícitos — passe-os com `--document-prefix` e `--query-prefix` na criação do índice.
- **Janela de contexto e batching**: Textos acima do limite de tokens são truncados pelo início. Textos consecutivos são agrupados em lotes de até 32 itens dentro da janela do modelo para maior vazão.

## Embeddings avulsos (`aildb embed`)

Gere embeddings diretamente de scripts ou pipelines de dados:

```bash
# Argumentos posicionais
aildb embed -m ~/models/nomic-embed-text-v1.5.Q4_K_M.gguf \
  -p "search_document: " \
  "primeiro documento" "segundo documento"

# Um texto por linha via stdin
cat lines.txt | aildb embed -m ~/models/nomic-embed-text-v1.5.Q4_K_M.gguf -p "search_document: "
```

## Listando e selecionando dispositivos

Liste todas as CPUs e GPUs reconhecidas pelo seu executável:

```bash
aildb devices
```

Exemplo em um binário compilado com Vulkan:

```json
{"name":"Vulkan0","kind":"igpu","backend":"Vulkan","description":"Intel(R) Iris(R) Xe Graphics (ADL GT2)","memory":49558093824,"memory_free":44602228736}
{"name":"Vulkan1","kind":"gpu","backend":"Vulkan","description":"NVIDIA GeForce RTX 3050 Laptop GPU","memory":4294967296,"memory_free":3965911040}
{"name":"CPU","kind":"cpu","backend":"CPU","description":"12th Gen Intel(R) Core(TM) i7-12700H","memory":66077458432,"memory_free":66077458432}
```

Escolha por comando com `--device`, ou defina um padrão na máquina com `AILDB_DEVICE`:

```bash
export AILDB_DEVICE=gpu          # ou cpu, igpu, Vulkan1, CUDA0, MTL0
aildb index ~/src/project
```

- `--device cpu` equivale a `--gpu-layers 0` (nenhuma camada na GPU).
- O dispositivo **nunca é salvo dentro do `.aildb`**, preservando a portabilidade entre máquinas.
- Como o arredondamento em ponto flutuante varia levemente entre drivers de GPU e quantizações, prefira indexar e pesquisar com o mesmo arquivo de modelo e dispositivo.

## Backends de GPU e features de compilação

O `aildb-installer` escolhe automaticamente a melhor variante pré-compilada. Ao compilar do código-fonte, habilite a feature correspondente:

| Feature | Hardware alvo | Pré-requisitos de compilação |
|---|---|---|
| *(padrão: `llama`)* | CPU (todos os SOs) | Rust 1.90+, CMake, compilador C++, libclang |
| `--features vulkan` | GPUs AMD, Intel e NVIDIA via Vulkan | `glslc`, `libvulkan-dev`, `spirv-headers` (Linux) ou LunarG Vulkan SDK (Windows) |
| `--features cuda` | GPUs NVIDIA via CUDA | NVIDIA CUDA Toolkit compatível (`CUDA_PATH`, `CUDACXX`) |
| `--features metal` | macOS Apple Silicon | Xcode Command Line Tools |
| `--features static-stdcxx` | Binários portáteis no Linux | Liga a biblioteca padrão C++ estaticamente |

## Tempos medidos: GPU vs CPU

Medido em **2026-12-06** (`time`, Intel Core i7-12700H com 20 threads + NVIDIA GeForce RTX 3050 Laptop GPU 4 GB, Linux, indexando cópia de `docs/` e `src/` na revisão `a0d3c3b`, 55 arquivos / 381 chunks, `nomic-embed-text v1.5`):

| Build e Dispositivo | Tempo (381 chunks) | Observações |
|---|---|---|
| **Vulkan (`gpu` / auto)** | **5,9 – 6,0 s** *(11,7 s na 1ª compilação de shaders)* | Binário de 60 MB; ~0,2 s por consulta avulsa warm |
| **CUDA (`gpu`)** | **8,2 – 8,6 s** | Pico de 448 MiB VRAM; binário ~729 MB com libs CUDA |
| **Vulkan (`igpu`)** | **58,4 – 59,1 s** | GPU integrada Intel Iris Xe |
| **CPU (`--gpu-layers 0`)** | **75,8 – 78,1 s** | Binário de 25 MB; ~0,06 s em consulta CLI isolada |

::: tip Consulta CLI isolada vs servidor MCP na GPU
Inicializar o contexto CUDA ou Vulkan adiciona ~0,2–0,4 s em chamadas CLI isoladas. Use `aildb mcp` ou `aildb-desktop` para manter o modelo residente na GPU entre buscas.
:::
