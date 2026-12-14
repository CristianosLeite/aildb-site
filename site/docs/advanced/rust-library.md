# Rust Library API

`aildb` is designed as a clean Rust 2024 library (minimum Rust `1.90`). Nothing in the library prints to stdout/stderr or terminates the process — every operation returns `aildb::error::Result<T>`. `aildb-desktop` itself is built entirely on top of these public modules.

## Adding `aildb` to `Cargo.toml`

Reference the `aildb` repository by release tag:

```toml
[dependencies]
aildb = { git = "https://github.com/CristianosLeite/aildb", tag = "v0.3.1" }
```

### Feature flags

| Feature | Default | Description |
|---|---|---|
| `llama` | Yes | Compiles and links `llama.cpp` for local GGUF embeddings. Disable with `default-features = false` for a vector-only build with no C++/CMake dependency. |
| `vulkan` | No | Enables Vulkan GPU offloading for `llama.cpp`. |
| `cuda` | No | Enables NVIDIA CUDA GPU offloading. |
| `metal` | No | Enables Apple Metal GPU offloading on macOS. |
| `static-stdcxx` | No | Statically links the C++ standard library on Linux. |

## Core modules

- `aildb::store` — Memory-mapped `Index` reader, `verify()`, atomic `Writer`, and `compact()`.
- `aildb::search` — Exact and recall-tuned `search()`, `Query`, `Hit`, and `filter::Filter`.
- `aildb::build` — Streaming index builder (`build()`, `Input`, `Built`) from JSONL and optional binary32 vectors.
- `aildb::index` — Directory indexer (`run()`, `run_with()`, `Options`, `Progress`, `Summary`).
- `aildb::embed` — `Embedder` trait, `open()`, `devices()`, `Options`, and `Kind`.
- `aildb::format` — Binary format v1 types (`Header`, `Measure`, `Record`, `Value`).

## Example 1: Open, verify & search an index

```rust
use std::path::Path;
use aildb::error::Result;
use aildb::search::{self, Query, filter::Filter};
use aildb::store::Index;

fn search_index(path: &Path, query_vec: &[f32]) -> Result<()> {
    let index = Index::open(path)?;

    // Optional full CRC-32 verification
    let report = index.verify()?;
    println!("records={}, dimension={}", report.records, index.header().dimension);

    let filters = vec![
        Filter::parse("language=rust")?,
        Filter::parse("path^=src/")?,
    ];

    let hits = search::search(
        &index,
        &Query {
            vector: query_vec,
            limit: 5,
            filters: &filters,
            integers: true,  // use int8 pruning when present
            probes: None,
            recall: None,    // exact search
            threads: 0,      // use all CPU cores
        },
    )?;

    let segments = index.segments();
    for (rank, hit) in hits.iter().enumerate() {
        let seg = &segments[hit.segment];
        let records = index.records(seg)?;
        let rec = records.get(hit.record as usize)?;
        let text = index
            .data(seg)?
            .and_then(|blobs| blobs.get(hit.record as usize).ok())
            .and_then(|bytes| std::str::from_utf8(bytes).ok())
            .unwrap_or("");
        println!("#{} ({:.4}) {} -> {} bytes", rank + 1, hit.score, rec.name, text.len());
    }
    Ok(())
}
```

## Example 2: Build an index from JSONL

```rust
use std::path::Path;
use aildb::build::{self, Input};
use aildb::error::Result;
use aildb::format::Measure;

fn build_from_jsonl() -> Result<()> {
    let built = build::build(
        Path::new("index.aildb"),
        &Input {
            records: Path::new("records.jsonl"),
            vectors: None,        // vectors inline in JSONL
            dimension: None,      // inferred from first record
            measure: Measure::Cosine,
            integers: true,       // store int8 quantization
            groups: Some(0),      // auto sqrt(N) IVF groups
        },
    )?;
    println!("built {} records ({} bytes)", built.records, built.bytes);
    Ok(())
}
```

## Example 3: Index a directory with live progress & cancellation

```rust
use std::path::Path;
use std::sync::{Arc, atomic::AtomicBool};
use aildb::error::Result;
use aildb::index::{self, Options, Progress};

fn index_folder(dir: &Path, model_path: &str, stop: Arc<AtomicBool>) -> Result<()> {
    let options = Options {
        model: Some(model_path.to_string()),
        document_prefix: Some("search_document: ".to_string()),
        query_prefix: Some("search_query: ".to_string()),
        groups: Some(true),
        integers: Some(false),
        stop: Some(stop),
        ..Default::default()
    };

    let summary = index::run(dir, &options, &mut |p: Progress| {
        eprintln!("indexed {}/{} files ({} chunks)", p.files_done, p.files, p.embedded);
    })?;

    println!("done: {} records, {} bytes", summary.records, summary.bytes);
    Ok(())
}
```

## Example 4: Compute embeddings directly

```rust
use aildb::embed::{self, Kind, Options};
use aildb::error::Result;

fn embed_query(model_path: &str, query: &str) -> Result<Vec<f32>> {
    let mut embedder = embed::open(model_path, &Options::default())?;
    let prefixed = format!("search_query: {query}");
    let mut vecs = embedder.embed(&[prefixed.as_str()], Kind::Query)?;
    Ok(vecs.remove(0))
}
```
