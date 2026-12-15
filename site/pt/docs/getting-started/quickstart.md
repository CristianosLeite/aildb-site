# Início Rápido

Vá do zero até a busca semântica local e integração MCP com agentes de IA em cinco minutos.

## Caminho A: Aplicativo Desktop

1. **Abra o `aildb-desktop`** pelo menu do sistema ou terminal. A janela abre diretamente na tela **Search**.
2. **Abra uma pasta de projeto**: Clique em **Open folder** (ou cole o caminho de uma pasta existente diretamente no campo de busca e pressione Enter).
3. **Indexe a pasta**: Vá até a aba **Index** na barra lateral esquerda.
   - Se você baixou o modelo padrão pelo `aildb-installer`, o caminho do modelo e seus prefixos já virão preenchidos, e uma linha acima deles diz qual é o modelo (Qwen3-Embedding-0.6B com placa de vídeo, nomic-embed-text v1.5 só com o processador).
   - Caso contrário, clique em **Browse** para escolher qualquer modelo GGUF de embedding local.
   - Clique em **Index directory** e acompanhe o progresso em tempo real enquanto os arquivos são fragmentados e salvos em `SUA_PASTA/.aildb`.
4. **Pesquise em linguagem natural**: Volte para **Search**, digite uma pergunta (por exemplo `"how does crash recovery work?"`) e pressione Enter.
   - Clique em qualquer card de resultado para abrir o preview completo no painel à direita.
   - Abra **Options** dentro do composer para ajustar o limite (`-k`), filtros de metadados (ex.: `language=rust`), `recall` ou ativar `No refresh`.
5. **Conecte a um agente de IA**: Acesse a aba **MCP** e clique em **Copy** no card do **Claude Code**, **Codex** ou **JSON (`mcpServers`)**.

## Caminho B: Linha de Comando (CLI)

### 1. Indexe um diretório

Aponte o `aildb index` para qualquer repositório ou pasta de documentos informando o modelo GGUF uma única vez:

```bash
aildb index ~/src/project \
  -m ~/.local/share/aildb/models/nomic-embed-text-v1.5.Q4_K_M.gguf \
  --document-prefix "search_document: " \
  --query-prefix "search_query: "
```

A saída é uma única linha JSON de resumo:

```json
{"files":212,"records":1840,"added":212,"changed":0,"removed":0,"unchanged":0,"embedded":1840,"passed_over":14,"rebuilt":false,"compacted":false,"git":true,"bytes":6120448}
```

O índice fica gravado em `~/src/project/.aildb`, já com o caminho do modelo, os prefixos e os hashes dos arquivos rastreados.

### 2. Pesquise em palavras

Não é necessário passar o modelo novamente. Toda busca atualiza automaticamente arquivos novos ou modificados antes de pontuar:

```bash
aildb search ~/src/project \
  --text "what happens when a build is interrupted" \
  -k 5 --data
```

Combine com filtros de linguagem, prefixo de caminho ou intervalo de linhas via `-f`:

```bash
aildb search ~/src/project \
  --text "atomic rename durability" \
  -f "language=rust" \
  -f "path^=src/store/" \
  -k 5 --data
```

Cada resultado sai em formato JSON Lines:

```json
{"rank":1,"score":0.8731268,"name":"src/store/writer.rs:41-80","fields":{"end":80,"language":"rust","path":"src/store/writer.rs","start":41},"data":"..."}
```

### 3. Verifique a integridade

Valide todos os cabeçalhos, segmentos e checksums CRC-32 do seu arquivo `.aildb`:

```bash
aildb check ~/src/project/.aildb
```

### 4. Conecte ao Claude Code ou Codex via MCP

Exponha o mesmo diretório indexado ao seu agente de IA sem configuração extra:

::: code-group

```bash [Claude Code]
claude mcp add aildb -- aildb mcp -d ~/src/project
```

```toml [Codex (~/.codex/config.toml)]
[mcp_servers.aildb]
command = "aildb"
args = ["mcp", "-d", "/home/voce/src/project"]
```

:::

## Próximos passos

- Conheça todas as cinco telas no [Guia das Telas Desktop](/pt/docs/desktop/views).
- Entenda chunking, PDFs e atualização incremental em [Indexação de Diretórios](/pt/docs/cli/directory-indexing).
- Crie bancos vetoriais customizados em [Índices Customizados e Filtros](/pt/docs/cli/custom-indexes).
- Configure [Servidor MCP](/pt/docs/guides/mcp-integration) e [Embeddings e GPU](/pt/docs/guides/embeddings-gpu).
