# Guia das Telas Desktop

O `aildb-desktop` organiza todos os fluxos em cinco telas dedicadas na barra lateral esquerda.

## 1. Search

A tela principal de busca conversacional.

<ThemeImage
  dark="/images/shots/search-feed-dark.png"
  light="/images/shots/search-feed-light.png"
  alt="Tela Search do aildb-desktop com painel de preview"
  caption="Tela Search nos modos escuro e claro, com cards ranqueados e painel lateral de visualização completa."
/>

- **Alvos de diretório**: Digite perguntas em linguagem natural no composer flutuante. Por padrão, o app atualiza arquivos modificados antes de pontuar (como `aildb search DIRETORIO --text`) e mantém o modelo GGUF carregado em memória entre buscas no mesmo diretório.
- **Alvos de arquivo (`.aildb`)**: Digite um vetor separado por vírgulas, como `0.25, -1.0, 0.5`.
- **Linha de opções expansível (`Options`)**:
  - **Limit (`-k`)**: Quantidade máxima de resultados.
  - **Filters (`-f`)**: Um ou mais filtros de metadados (ex.: `language=rust`, `path^=src/`).
  - **Recall (`-r`)**: Fração opcional `(0, 1]` para índices com grupos.
  - **No refresh (`--stale`)**: Pula a verificação do disco e consulta o `.aildb` atual imediatamente.
  - **Least score**: Opcional (0.1.2). Quando nenhum resultado a alcança, o turno diz isso, e **Show them anyway** lista os resultados abaixo dela.
- **Quanto vale um resultado** (0.1.2): sob o último turno, uma linha nomeia o modelo e explica a pontuação — uma similaridade dentro de um modelo e de uma coleção, não uma probabilidade. O turno avisa quando o índice não pôde ser atualizado porque outro processo o estava escrevendo, e um resultado de um PDF com páginas não lidas diz quais. A pré-visualização junta linhas de prosa quebradas, rola código, e tem **Copy** (o trecho sob seu arquivo e intervalo de linhas ou página) e **Open file**.
- **Histórico** (0.1.2): cada fonte guarda suas perguntas enquanto a janela está aberta; a lista acompanha um resultado novo só quando você está no fim dela; as opções ativas aparecem como etiquetas ao lado do campo, com um único **Clear**.
- **Resultados e preview**: Cada consulta adiciona um turno ao feed com posição, pontuação, pílulas de metadados e trecho inicial. Clique em qualquer card para abrir ou atualizar o painel direito com o conteúdo completo do registro.
- **Reexecução rápida**: Após alterar opções, enviar o composer vazio reexecuta a consulta anterior com os novos parâmetros.

## 2. Index

Configure e acompanhe a indexação incremental de diretórios.

<ThemeImage
  dark="/images/shots/index-dark.png"
  alt="Tela Index do aildb-desktop"
  caption="Tela Index com configuração do modelo GGUF, parâmetros de chunking e grade de estatísticas pós-execução."
/>

- **Embedding Model**: Informe ou clique em **Browse** para escolher um modelo GGUF, além de `Document prefix` e `Query prefix` (ex.: `search_document: ` e `search_query: ` para `nomic-embed-text`).
- **Computed on** (0.1.2): o dispositivo que calcula os embeddings, entre os que o motor encontra (como `aildb devices` lista), ou o que o llama.cpp escolher.
- **Uma pasta sem índice** (0.1.2) abre nesta tela, já preenchida com o modelo do instalador ou o usado por último, com uma linha dizendo qual e por quê.
- **Chunking & Storage**:
  - `Lines per chunk` (padrão `40`) e `Bytes per chunk` (padrão `1500`).
  - **Keep text** (`--store`), **Groups** (`--groups`) e **8-bit integers** (`--int8`).
- **Progresso ao vivo e Stop retomável**: Clique em **Index directory** para acompanhar barra de progresso e contadores de arquivos/chunks. Clicar em **Stop** interrompe antes do próximo lote de 1.024 chunks; tudo o que já foi publicado permanece íntegro no `.aildb` e a próxima execução continua de onde parou.
- **Resumo da execução**: Ao terminar, a tela diz em frases o que foi feito (0.1.2): o dia da execução, os trechos e arquivos do índice e seu tamanho, o que era novo, mudou ou sumiu, o que o modelo calculou, e os PDFs com páginas que não foram lidas.

## 3. Browser

Verifique a integridade do arquivo e navegue por todos os registros armazenados.

<ThemeImage
  dark="/images/shots/browser-dark.png"
  alt="Tela Browser do aildb-desktop"
  caption="Tela Browser com relatório de integridade CRC-32 e listagem paginada de registros."
/>

- Executa a mesma validação completa do `aildb check`, exibindo dimensão, métrica, registros ativos/removidos, segmentos, grupos, segmentos `int8`, número de sequência, bytes do arquivo, tail e seções de raiz.
- Lista registros em páginas de **200 itens**, navegáveis pelas setas sem reexecutar a verificação.
- Clique em qualquer registro para inspecionar metadados e texto completo no painel direito, ou clique em **Check file** para revalidar sob demanda.

## 4. Build

Compile arquivos `.aildb` portáteis a partir de vetores pré-calculados e metadados em JSON Lines.

<ThemeImage
  dark="/images/shots/build-dark.png"
  alt="Tela Build do aildb-desktop"
  caption="Tela Build para compilar arquivos .aildb a partir de registros JSONL e vetores binary32 opcionais."
/>

- Selecione o arquivo **Records (JSON Lines)**, o arquivo opcional **Vectors (binary32)** e o caminho **Output index file**.
- Configure **Dimension** (inferida dos registros quando há vetores inline), métrica **Measure** (`cosine`, `l2` ou `dot`) e marque **8-bit integers** e/ou **Groups**.
- Ao finalizar, o novo arquivo `.aildb` torna-se automaticamente a fonte ativa na barra lateral.

## 5. MCP

Conecte o diretório ou arquivo ativo a agentes de IA sem montar comandos manualmente.

<ThemeImage
  dark="/images/shots/mcp-dark.png"
  light="/images/shots/mcp-light.png"
  alt="Tela MCP do aildb-desktop"
  caption="Tela MCP gera configurações prontas para copiar para Claude Code, Codex e clientes JSON."
/>

Oferece três cards prontos com botão **Copy** e confirmação visual:

1. **Claude Code**: Comando `claude mcp add` devidamente escapado para o shell (aspas simples POSIX no Linux/macOS; aspas simples compatíveis com PowerShell no Windows preservando barras invertidas e `$`).
2. **Codex (`~/.codex/config.toml`)**: Bloco TOML pronto para colar.
3. **JSON (`mcpServers`)**: Configuração JSON padrão para outros clientes MCP.

O comando aponta automaticamente para o binário `aildb` instalado ao lado do `aildb-desktop` quando presente, ou para `aildb` no `PATH`.
