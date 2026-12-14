# O que é o aildb?

O **aildb** é um banco de dados vetorial local baseado em arquivo, distribuído em um único executável portátil. Ele calcula embeddings localmente com `llama.cpp` compilado diretamente no binário, armazena vetores, metadados e texto em um único arquivo `.aildb` resistente a falhas e retorna os registros mais próximos em milissegundos — com **zero daemons em segundo plano** e **nenhum servidor externo**.

## Princípios centrais

1. **Um único arquivo portátil**: Tudo o que compõe um índice — vetores, campos de metadados, trechos de texto opcionais, tabelas de quantização `int8`, grupos IVF, configuração e manifesto de arquivos — vive em um único arquivo `.aildb`. Copie esse arquivo para outra máquina e ele funciona imediatamente.
2. **Zero daemons**: Não existe serviço rodando em background. A CLI, o aplicativo desktop e o servidor MCP mapeiam o arquivo diretamente do disco e encerram de forma limpa ao terminar.
3. **Embeddings embutidos**: O `llama.cpp` é compilado a partir do código-fonte e ligado estaticamente ao executável. Informe um modelo GGUF local uma única vez e o aildb calcula embeddings 100% offline em CPU, Vulkan, CUDA ou Apple Metal.
4. **Resistente a quedas e sem bloqueio para leitores**: Escritores fazem append de segmentos e publicam uma raiz atômica validada por CRC-32 sob um lock consultivo. Leitores não adquirem locks e nunca enxergam escritas parciais.

## Dois repositórios, um mesmo motor

O projeto é organizado em dois repositórios open-source sob a **Apache License 2.0**:

| Repositório | O que entrega |
|---|---|
| [`CristianosLeite/aildb`](https://github.com/CristianosLeite/aildb) | Biblioteca Rust (`aildb`), formato binário de arquivo único, motor de embeddings `llama.cpp`, CLI (`aildb`), servidor MCP (`aildb mcp`) e `Containerfile`. |
| [`CristianosLeite/aildb-desktop`](https://github.com/CristianosLeite/aildb-desktop) | Cliente desktop nativo (`aildb-desktop`, em `iced`) que embute a biblioteca `aildb` diretamente, além do instalador multiplataforma com detecção de GPU (`aildb-installer`). |

Nada do motor de armazenamento ou de embeddings é duplicado no `aildb-desktop`: o aplicativo chama a biblioteca Rust `aildb` diretamente e lê/escreve exatamente os mesmos arquivos `.aildb` da CLI.

## Quatro formas de usar o aildb

- **Aplicativo Desktop (`aildb-desktop`)**: Pesquise pastas em linguagem natural com interface conversacional e preview completo, configure e monitore indexações, inspecione arquivos `.aildb`, compile índices vetoriais e copie configurações MCP com um clique.
- **Linha de Comando (`aildb`)**: Comandos com saída em JSON Lines (`index`, `search`, `build`, `embed`, `devices`, `check`, `compact`) prontos para scripts Unix e pipelines de CI.
- **Servidor MCP (`aildb mcp`)**: Exponha qualquer pasta indexada ou snapshot vetorial como ferramenta local `search` para agentes de IA como **Claude Code** e **Codex** via stdio.
- **Biblioteca Rust (`aildb`)**: Embuta busca vetorial local, indexação de diretórios e embeddings GGUF diretamente em suas aplicações Rust 2024.

## Próximos passos

- [Instale o aildb](/pt/docs/getting-started/installation) com o instalador guiado, modo silencioso ou compilação do código-fonte.
- Siga o [Início Rápido de 5 minutos](/pt/docs/getting-started/quickstart) para indexar e pesquisar seu primeiro projeto.
