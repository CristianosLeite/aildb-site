# Instalación

La forma recomendada de instalar aildb es mediante **`aildb-installer`**, que instala tanto la aplicación de escritorio (`aildb-desktop`) como el ejecutable de línea de comandos y servidor MCP (`aildb`) en tu directorio de usuario. **No requiere permisos de administrador** y selecciona automáticamente el mejor backend de GPU para tu hardware.

## Descargar instalador

<DownloadMatrix :embedded="true" />

## Instalador guiado (GUI)

Ejecuta el instalador descargado para completar cinco pasos:

<ThemeImage
  dark="/images/shots/installer-welcome-dark.png"
  light="/images/shots/installer-welcome-light.png"
  alt="Paso de bienvenida de aildb-installer"
  caption="El instalador guiado sigue exactamente los temas oscuro y claro de aildb-desktop."
/>

1. **Welcome**: Resume lo que se instalará (o detecta una instalación previa para actualizar o desinstalar).
2. **Licences**: Muestra las licencias de `aildb` / `aildb-desktop` (Apache-2.0), `llama.cpp` (MIT, en `NOTICE`) y todos los crates Rust compilados (`THIRD-PARTY`). No se escribe nada antes de aceptar.
3. **Graphics card**: Analiza el hardware en segundo plano (`nvidia-smi -L` para NVIDIA CUDA y `aildb devices` para Vulkan/Metal) y preselecciona la mejor variante funcional:
   - `metal` en macOS con Apple Silicon
   - `cuda` en Linux/Windows con GPU NVIDIA (descargado bajo demanda con verificación SHA-256 y licencia NVIDIA CUDA, o cargado sin conexión desde un archivo local)
   - `vulkan` para GPUs dedicadas no-NVIDIA (las GPUs integradas se ofrecen como opción manteniendo CPU por defecto)
   - `cpu` en el resto de casos
4. **Options**: Configura el directorio de instalación, integración en `PATH`, acceso directo, registro MCP opcional para `claude` / `codex` detectados y el modelo de embeddings que se descarga, que sigue a la variante: `Qwen3-Embedding-0.6B-Q8_0.gguf` (639,150,592 bytes) con una variante para tarjeta gráfica, `nomic-embed-text-v1.5.Q4_K_M.gguf` (84,106,624 bytes) solo con el procesador; ambos verificados por SHA-256 y Apache-2.0. También se puede elegir un archivo que ya está en el disco, o ningún modelo.
5. **Install**: Desempaqueta el paquete verificado, comprueba la ejecución en GPU con `aildb devices` (revirtiendo de forma segura a CPU si la variante GPU falla), descarga opcionalmente el modelo GGUF con reanudación y permite lanzar `aildb-desktop`.

<ThemeImage
  dark="/images/shots/installer-cuda-dark.png"
  alt="Selección de tarjeta gráfica con CUDA en aildb-installer"
  caption="La detección automática de hardware recomienda el mejor backend y valida su funcionamiento tras instalar."
/>

## Instalación silenciosa y automatizada

Para scripts, dotfiles o runners CI, `aildb-installer` admite ejecución sin ventana:

```bash
# Inspeccionar el hardware detectado y variantes sin instalar
./aildb-installer --detect

# Imprimir todos los textos de licencias
./aildb-installer --licences

# Instalación silenciosa con detección automática y modelo GGUF predeterminado
./aildb-installer --silent --accept-licences

# Instalación silenciosa seleccionando variante, modelo local y directorio MCP
./aildb-installer --silent --accept-licences \
  --variant vulkan \
  --model ~/models/nomic-embed-text-v1.5.Q4_K_M.gguf \
  --mcp ~/src/my-project

# Instalación CUDA sin conexión usando el paquete local
./aildb-installer --silent --accept-licences \
  --variant cuda \
  --payload ./aildb-payload-0.1.2-x86_64-linux-cuda.tar.gz \
  --no-model
```

## Dónde se instalan los archivos

Todo permanece dentro de tu perfil de usuario y queda registrado en `installed.json` para que la desinstalación revierta cada cambio limpiamente.

| Sistema | Binarios y manifiesto | Directorio de modelos | Comandos / accesos |
|---|---|---|---|
| **Linux** | `~/.local/share/aildb` (o `$XDG_DATA_HOME/aildb`) | `<data>/models` | Enlaces en `~/.local/bin` (añade a `~/.profile` o `~/.zprofile` si falta); entrada `.desktop` e icono SVG en `$XDG_DATA_HOME` |
| **Windows** | `%LOCALAPPDATA%\Programs\aildb` | `<data>\models` | Añadido al `PATH` de usuario; acceso directo en el Menú Inicio |
| **macOS** | `~/Applications/aildb.app/Contents/MacOS` | `~/Library/Application Support/aildb/models` | Enlaces en `~/.local/bin`; paquete `.app` en `~/Applications` |

Cuando el instalador descarga un modelo, también guarda en `gui.json` el archivo del modelo, sus prefijos, su nombre y si se eligió para una tarjeta gráfica, para que las carpetas nuevas funcionen de inmediato en `aildb-desktop` y la vista Index diga qué modelo ofrece y por qué. Con `--model ARCHIVO`, los prefijos se eligen por lo que el archivo GGUF dice ser (`general.architecture`, `general.name`), no por su nombre; consulta [Embeddings y GPU](/es/docs/guides/embeddings-gpu) para los prefijos de cada modelo.

## Desinstalación

Ejecuta el desinstalador guardado en tu directorio de instalación (o pasa `--uninstall` a cualquier copia de `aildb-installer`):

```bash
# Ventana interactiva de desinstalación
~/.local/share/aildb/aildb-installer --uninstall

# Desinstalación silenciosa
~/.local/share/aildb/aildb-installer --uninstall --silent
```

Solo se eliminan los archivos y entradas registrados en `installed.json`; tus índices `.aildb` y modelos colocados manualmente permanecen intactos.

## Binarios CLI independientes (sin Escritorio)

Si solo necesitas el ejecutable `aildb` (CLI y servidor MCP) para servidores sin entorno gráfico, descarga el archivo independiente en [`nighttware/aildb/releases`](https://github.com/nighttware/aildb/releases):

```bash
sha256sum -c aildb-0.3.2-x86_64-linux.tar.gz.sha256
tar -xzf aildb-0.3.2-x86_64-linux.tar.gz
./aildb-0.3.2-x86_64-linux/aildb --version
```

## Compilación desde el código fuente

Ambos repositorios requieren **Rust 1.90+** (Edition 2024) y compilan `llama.cpp` vía `llama-cpp-2`. Necesitas **CMake**, un **compilador C++** y **libclang** (además de las librerías de ventana del sistema para `aildb-desktop`).

::: code-group

```bash [aildb-desktop]
git clone https://github.com/nighttware/aildb-desktop.git
cd aildb-desktop
make                         # compila target/release/aildb-desktop (CPU)
cargo build --release --features vulkan  # o cuda, metal
```

```bash [aildb CLI]
git clone https://github.com/nighttware/aildb.git
cd aildb
make                         # compila target/release/aildb (CPU)
cargo build --release --features vulkan  # o cuda, metal
```

:::

Consulta [Embeddings y GPU](/es/docs/guides/embeddings-gpu) para los requisitos de compilación con Vulkan y CUDA.
