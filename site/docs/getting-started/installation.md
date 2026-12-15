# Installation

The recommended way to install aildb is **`aildb-installer`**, which installs both the desktop client (`aildb-desktop`) and the command-line / MCP executable (`aildb`) into your user directory. It requires **no administrator privileges** and automatically selects the best GPU backend for your hardware.

## Download installer

<DownloadMatrix :embedded="true" />

## Guided installer (GUI)

Launch the downloaded installer to walk through five steps:

<ThemeImage
  dark="/images/shots/installer-welcome-dark.png"
  light="/images/shots/installer-welcome-light.png"
  alt="aildb-installer Welcome step"
  caption="The guided installer matches aildb-desktop's dark and light themes."
/>

1. **Welcome**: Summarizes what will be installed (or detects an existing installation to upgrade or uninstall).
2. **Licences**: Displays licenses for `aildb` / `aildb-desktop` (Apache-2.0), `llama.cpp` (MIT, in `NOTICE`), and all compiled Rust crates (`THIRD-PARTY`). Nothing is written before you agree.
3. **Graphics card**: Probes your machine on a background thread (`nvidia-smi -L` for NVIDIA CUDA and `aildb devices` for Vulkan/Metal) and pre-selects the best working variant:
   - `metal` on Apple Silicon macOS
   - `cuda` on Linux/Windows with an NVIDIA GPU (downloaded on demand with SHA-256 verification and NVIDIA CUDA EULA prompt, or loaded offline via a local payload file)
   - `vulkan` for discrete non-NVIDIA GPUs (integrated GPUs are offered as an option while CPU remains default)
   - `cpu` everywhere else
4. **Options**: Configure install directory, `PATH` integration, desktop shortcut, optional MCP registration for detected `claude` / `codex` CLIs, and the embedding model that is fetched, which follows the variant: `Qwen3-Embedding-0.6B-Q8_0.gguf` (639,150,592 bytes) with a variant for a graphics card, `nomic-embed-text-v1.5.Q4_K_M.gguf` (84,106,624 bytes) with the processor alone; both SHA-256 verified and Apache-2.0. A file already on disk, or no model, can be chosen instead.
5. **Install**: Unpacks the verified payload, confirms GPU execution via `aildb devices` (rolling back safely to CPU if a GPU build fails to start), optionally fetches the GGUF model with resume support, and launches `aildb-desktop`.

<ThemeImage
  dark="/images/shots/installer-cuda-dark.png"
  alt="aildb-installer Graphics card selection with CUDA"
  caption="Automatic hardware detection recommends the best backend and validates it after installation."
/>

## Silent & automated installation

For scripts, dotfiles, or CI runners, `aildb-installer` supports fully non-interactive execution:

```bash
# Inspect detected hardware and available variants without installing
./aildb-installer --detect

# Print all third-party and software licence texts
./aildb-installer --licences

# Silent install with automatic variant detection and default GGUF model
./aildb-installer --silent --accept-licences

# Silent install selecting a specific variant, local model, and MCP directory
./aildb-installer --silent --accept-licences \
  --variant vulkan \
  --model ~/models/nomic-embed-text-v1.5.Q4_K_M.gguf \
  --mcp ~/src/my-project

# Air-gapped CUDA installation using the offline payload archive
./aildb-installer --silent --accept-licences \
  --variant cuda \
  --payload ./aildb-payload-0.1.2-x86_64-linux-cuda.tar.gz \
  --no-model
```

## Where files are installed

Everything stays inside your user profile and is recorded in `installed.json` so uninstallation reverses every change cleanly.

| System | Binaries & manifest | Model directory | Commands / shortcuts |
|---|---|---|---|
| **Linux** | `~/.local/share/aildb` (or `$XDG_DATA_HOME/aildb`) | `<data>/models` | Symlinks in `~/.local/bin` (adds to `~/.profile` or `~/.zprofile` if missing); `.desktop` entry & SVG icon in `$XDG_DATA_HOME` |
| **Windows** | `%LOCALAPPDATA%\Programs\aildb` | `<data>\models` | Added to user `PATH`; Start Menu shortcut |
| **macOS** | `~/Applications/aildb.app/Contents/MacOS` | `~/Library/Application Support/aildb/models` | Symlinks in `~/.local/bin`; app bundle in `~/Applications` |

When the installer fetches a model, it also records the model file, its prefixes, its name and whether it was chosen for a graphics card in `gui.json`, so new directories in `aildb-desktop` work out of the box and the Index view says which model it offers and why. With `--model FILE`, the prefixes are chosen by what the GGUF file says it is (`general.architecture`, `general.name`), not by its filename; see [Embeddings & GPU](/docs/guides/embeddings-gpu) for the prefixes of each model.

## Uninstalling

Run the uninstaller kept inside your installation directory (or pass `--uninstall` to any copy of `aildb-installer`):

```bash
# Interactive removal window
~/.local/share/aildb/aildb-installer --uninstall

# Silent removal
~/.local/share/aildb/aildb-installer --uninstall --silent
```

Only files and entries recorded in `installed.json` are removed; user indexes (`.aildb` files) and models placed manually by you are untouched.

## Standalone CLI archives

If you only need the `aildb` CLI and MCP server without the desktop UI (for example on a headless server), download the standalone archive from [`nighttware/aildb/releases`](https://github.com/nighttware/aildb/releases):

```bash
sha256sum -c aildb-0.3.2-x86_64-linux.tar.gz.sha256
tar -xzf aildb-0.3.2-x86_64-linux.tar.gz
./aildb-0.3.2-x86_64-linux/aildb --version
```

## Building from source

Both repositories target **Rust 1.90+** (Edition 2024) and compile `llama.cpp` from source via `llama-cpp-2`. You need **CMake**, a **C++ compiler**, and **libclang** (plus system window libraries for `aildb-desktop`).

::: code-group

```bash [aildb-desktop]
git clone https://github.com/nighttware/aildb-desktop.git
cd aildb-desktop
make                         # builds target/release/aildb-desktop (CPU)
cargo build --release --features vulkan  # or cuda, metal
```

```bash [aildb CLI]
git clone https://github.com/nighttware/aildb.git
cd aildb
make                         # builds target/release/aildb (CPU)
cargo build --release --features vulkan  # or cuda, metal
```

:::

See [Embeddings & GPU](/docs/guides/embeddings-gpu) for Vulkan (`glslc`, `libvulkan-dev`, `spirv-headers`) and CUDA toolkit build prerequisites.
