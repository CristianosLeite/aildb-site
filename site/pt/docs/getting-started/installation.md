# Instalação

A forma recomendada de instalar o aildb é usando o **`aildb-installer`**, que instala tanto o cliente desktop (`aildb-desktop`) quanto o executável de linha de comando e servidor MCP (`aildb`) na pasta do seu usuário. Ele **não exige permissões de administrador** e escolhe automaticamente o melhor backend de GPU para o seu hardware.

## Baixar o instalador

<DownloadMatrix :embedded="true" />

## Instalador guiado (GUI)

Execute o instalador baixado para passar por cinco etapas simples:

<ThemeImage
  dark="/images/shots/installer-welcome-dark.png"
  light="/images/shots/installer-welcome-light.png"
  alt="Tela inicial do aildb-installer"
  caption="O instalador guiado segue exatamente os temas escuro e claro do aildb-desktop."
/>

1. **Welcome**: Resume o que será instalado (ou detecta uma instalação existente para atualizar ou remover).
2. **Licences**: Mostra as licenças do `aildb` / `aildb-desktop` (Apache-2.0), do `llama.cpp` (MIT, em `NOTICE`) e de todas as crates Rust compiladas (`THIRD-PARTY`). Nada é gravado antes do aceite.
3. **Graphics card**: Analisa o hardware em segundo plano (`nvidia-smi -L` para NVIDIA CUDA e `aildb devices` para Vulkan/Metal) e pré-seleciona a melhor variante funcional:
   - `metal` no macOS com Apple Silicon
   - `cuda` no Linux/Windows com GPU NVIDIA (baixado sob demanda com verificação SHA-256 e aceite da licença NVIDIA CUDA, ou carregado offline via arquivo local)
   - `vulkan` para GPUs dedicadas não-NVIDIA (GPUs integradas aparecem como opção, mantendo CPU como padrão)
   - `cpu` nos demais casos
4. **Options**: Define diretório de instalação, integração no `PATH`, atalho no sistema, registro opcional de MCP para `claude` / `codex` detectados e o modelo de embedding que é baixado, que acompanha a variante: `Qwen3-Embedding-0.6B-Q8_0.gguf` (639.150.592 bytes) com uma variante para placa de vídeo, `nomic-embed-text-v1.5.Q4_K_M.gguf` (84.106.624 bytes) só com o processador; ambos validados por SHA-256 e Apache-2.0. Também é possível escolher um arquivo que já está no disco, ou nenhum modelo.
5. **Install**: Extrai o payload verificado, valida a execução em GPU via `aildb devices` (fazendo rollback seguro para CPU caso a variante de GPU falhe ao iniciar), baixa opcionalmente o modelo GGUF com retomada de download e permite abrir o `aildb-desktop`.

<ThemeImage
  dark="/images/shots/installer-cuda-dark.png"
  alt="Seleção de placa de vídeo com CUDA no aildb-installer"
  caption="Detecção automática de hardware recomenda o melhor backend e valida o funcionamento após a instalação."
/>

## Instalação silenciosa e automatizada

Para scripts, dotfiles ou pipelines de CI, o `aildb-installer` opera totalmente sem interface gráfica:

```bash
# Inspecionar hardware detectado e variantes disponíveis sem instalar
./aildb-installer --detect

# Exibir todos os textos de licença
./aildb-installer --licences

# Instalação silenciosa com detecção automática de variante e modelo GGUF padrão
./aildb-installer --silent --accept-licences

# Instalação silenciosa escolhendo variante, modelo local e diretório MCP
./aildb-installer --silent --accept-licences \
  --variant vulkan \
  --model ~/models/nomic-embed-text-v1.5.Q4_K_M.gguf \
  --mcp ~/src/my-project

# Instalação CUDA offline usando o pacote de payload local
./aildb-installer --silent --accept-licences \
  --variant cuda \
  --payload ./aildb-payload-0.1.2-x86_64-linux-cuda.tar.gz \
  --no-model
```

## Onde os arquivos são instalados

Tudo fica dentro do perfil do usuário e é registrado em `installed.json` para que a desinstalação reverta cada alteração de forma limpa.

| Sistema | Binários e manifesto | Pasta de modelos | Comandos / atalhos |
|---|---|---|---|
| **Linux** | `~/.local/share/aildb` (ou `$XDG_DATA_HOME/aildb`) | `<data>/models` | Links simbólicos em `~/.local/bin` (adiciona ao `~/.profile` ou `~/.zprofile` se faltar); entrada `.desktop` e ícone SVG em `$XDG_DATA_HOME` |
| **Windows** | `%LOCALAPPDATA%\Programs\aildb` | `<data>\models` | Adicionado ao `PATH` do usuário; atalho no Menu Iniciar |
| **macOS** | `~/Applications/aildb.app/Contents/MacOS` | `~/Library/Application Support/aildb/models` | Links simbólicos em `~/.local/bin`; app bundle em `~/Applications` |

Quando o instalador baixa um modelo, ele também grava no `gui.json` o arquivo do modelo, seus prefixos, seu nome e se foi escolhido para uma placa de vídeo, para que novas pastas funcionem imediatamente no `aildb-desktop` e a tela Index diga qual modelo oferece e por quê. Com `--model ARQUIVO`, os prefixos são escolhidos pelo que o arquivo GGUF diz ser (`general.architecture`, `general.name`), não pelo nome do arquivo; veja [Embeddings e GPU](/pt/docs/guides/embeddings-gpu) para os prefixos de cada modelo.

## Desinstalação

Execute o desinstalador mantido na pasta de instalação (ou passe `--uninstall` para qualquer cópia do `aildb-installer`):

```bash
# Janela interativa de remoção
~/.local/share/aildb/aildb-installer --uninstall

# Remoção silenciosa
~/.local/share/aildb/aildb-installer --uninstall --silent
```

Apenas arquivos e registros criados em `installed.json` são removidos; seus arquivos `.aildb` e modelos colocados manualmente permanecem intactos.

## Binários CLI avulsos (sem Desktop)

Se você precisa apenas do executável `aildb` (CLI e servidor MCP) em servidores headless, baixe o pacote standalone em [`nighttware/aildb/releases`](https://github.com/nighttware/aildb/releases):

```bash
sha256sum -c aildb-0.3.2-x86_64-linux.tar.gz.sha256
tar -xzf aildb-0.3.2-x86_64-linux.tar.gz
./aildb-0.3.2-x86_64-linux/aildb --version
```

## Compilando a partir do código-fonte

Ambos os repositórios exigem **Rust 1.90+** (Edition 2024) e compilam o `llama.cpp` via `llama-cpp-2`. São necessários **CMake**, **compilador C++** e **libclang** (além das bibliotecas de janela do sistema para o `aildb-desktop`).

::: code-group

```bash [aildb-desktop]
git clone https://github.com/nighttware/aildb-desktop.git
cd aildb-desktop
make                         # compila target/release/aildb-desktop (CPU)
cargo build --release --features vulkan  # ou cuda, metal
```

```bash [aildb CLI]
git clone https://github.com/nighttware/aildb.git
cd aildb
make                         # compila target/release/aildb (CPU)
cargo build --release --features vulkan  # ou cuda, metal
```

:::

Consulte [Embeddings e GPU](/pt/docs/guides/embeddings-gpu) para os pré-requisitos de compilação com Vulkan e CUDA.
