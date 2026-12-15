# Indexação de Diretórios e Busca Semântica

`aildb index DIRETORIO` cria e mantém incrementalmente um índice semântico em arquivo único em `DIRETORIO/.aildb` usando o motor `llama.cpp` embutido. Toda configuração — caminho do modelo, prefixos e manifesto de arquivos — fica salva nas seções da raiz do `.aildb`, de modo que copiar o arquivo copia o índice inteiro.

## Criando e atualizando um índice

```bash
aildb index DIRETORIO \
  -m /caminho/para/nomic-embed-text-v1.5.Q4_K_M.gguf \
  --document-prefix "search_document: " \
  --query-prefix "search_query: "
```

Nas execuções seguintes, basta informar o diretório:

```bash
aildb index DIRETORIO
```

### Opções

| Opção | Padrão (novo índice) | Descrição |
|---|---|---|
| `-m, --model ARQUIVO` | Obrigatório na 1ª vez | Caminho do arquivo de modelo GGUF. |
| `--document-prefix TEXTO` | `""` | Prefixo inserido antes de cada trecho ao indexar. |
| `--query-prefix TEXTO` | `""` | Prefixo inserido antes das palavras da busca em `search --text`. |
| `--lines N` | `40` | Máximo de linhas por chunk (`>= 1`). |
| `--bytes N` | `1500` | Máximo de bytes UTF-8 por chunk (`64..=65536`). |
| `--store on\|off` | `on` | Armazena o texto bruto do chunk em `data`. |
| `--groups on\|off` | `on` | Agrupa segmentos com `>= 1024` registros em clusters IVF. |
| `--int8 on\|off` | `off` | Armazena vetores quantizados de 8 bits para poda exata mais rápida. |
| `-t, --threads N` | `0` (todos os núcleos) | Threads de CPU para embedding (não persistido no `.aildb`). |
| `--gpu-layers N` | Todas as camadas | Camadas do modelo na GPU (`0` = somente CPU). |
| `--device NOME` | Automático | Dispositivo de `aildb devices`, ou `cpu` / `gpu` / `igpu`. |

### Saída JSON de resumo

```json
{"files":212,"records":1840,"added":2,"changed":1,"removed":0,"unchanged":209,"embedded":31,"passed_over":14,"rebuilt":false,"compacted":false,"git":true,"bytes":6120448,"partial":[{"path":"manuals/pump.pdf","pages":[2,17]}]}
```

## Descoberta de arquivos, texto e PDFs

- **Dentro de um repositório Git**: Usa `git ls-files --cached --others --exclude-standard`, indexando arquivos rastreados e não rastreados que não estejam no `.gitignore`.
- **Fora do Git**: Percorre todos os arquivos abaixo de `DIRETORIO`, exceto `.git/`.
- **Segurança**: Links simbólicos nunca são seguidos ou indexados. Nomes não UTF-8 são ignorados. Caminhos são normalizados com `/` em todos os sistemas.
- **Texto UTF-8**: Qualquer arquivo de texto UTF-8 válido. Arquivos maiores que **1 MiB (1.048.576 bytes)** são lidos em streaming em blocos de 64 KiB, mantendo o consumo de memória limitado.
- **Documentos PDF**: Arquivos `.pdf` começando com `%PDF-` têm o texto extraído página por página (`language="pdf"`, `start` e `end` com o número da página a partir de 1). Páginas ilegíveis ou apenas com imagens são ignoradas sem interromper o arquivo.
- **PDFs parciais** (aildb 0.3.2): um PDF com uma página que não pôde ser lida aparece em `partial`, com os números das páginas deixadas de fora, em toda execução e na ferramenta MCP; as outras páginas são indexadas e pesquisadas.

## Regras de chunking e metadados

Os chunks preservam linhas inteiras até `--lines` (padrão 40) e `--bytes` (padrão 1500). Ao ultrapassar metade de qualquer limite, o aildb prefere encerrar na próxima linha em branco para não cortar funções ou parágrafos. Chunks vazios são descartados.

Cada chunk gera um registro com:

| Campo | Valor |
|---|---|
| `name` | `CAMINHO:INICIO-FIM` (linhas ou páginas PDF a partir de 1) |
| `path` | Caminho relativo usando `/` |
| `start`, `end` | Linhas inicial e final inteiras (ou número da página para PDF) |
| `language` | Derivado da extensão (`rust`, `python`, `markdown`, `pdf` ou `text`) |
| `data` | Texto bruto do chunk (exceto com `--store off`) |

## Atualização incremental, lotes e compactação automática

- **Rastreamento stat + SHA-256**: Arquivos sem alteração de tamanho e timestamp são pulados sem leitura. Arquivos modificados passam por SHA-256 e só são re-embeddados se os bytes mudarem.
- **Publicação em lotes resistente a quedas**: Execuções grandes publicam um segmento a cada ~**1.024 chunks**. Ao interromper (`Ctrl+C` ou **Stop** no app), tudo o que foi publicado permanece válido e a próxima execução processa apenas o restante.
- **Compactação automática**: Quando o índice passa de **16 segmentos** ou acumula **mais registros removidos do que ativos**, o `aildb index` compacta automaticamente para um único segmento otimizado.
- **Mudança de configuração**: Alterar os bytes do modelo (SHA-256), `--document-prefix`, `--lines`, `--bytes` ou `--store` reconstrói o índice (`"rebuilt":true`). Mudar `--query-prefix`, `--groups`, `--int8` ou mover o mesmo modelo de pasta não exige reprocessar registros existentes.

## Pesquisando um diretório em palavras

```bash
aildb search DIRETORIO --text "where is the file lock acquired?" -k 5 --data
```

- Atualiza automaticamente o índice antes da busca para incluir alterações ainda não commitadas.
- Use `--stale` para pular a atualização e consultar o `.aildb` atual imediatamente (útil se outro processo detiver `.aildb.lock` ou em volumes somente leitura).
- Combine livremente com [filtros de metadados](/pt/docs/cli/custom-indexes#filtros-de-metadados--f), `-r / --recall`, `-p / --probes`, `--device` ou `--threads`.
- `--min-score PONTUAÇÃO` (aildb 0.3.2) imprime apenas os registros com pelo menos essa pontuação, para índices de cosseno ou produto interno. É opcional e não tem valor padrão: a pontuação é uma similaridade que compara resultados de um mesmo modelo e de uma mesma coleção, não uma probabilidade, e a avaliação do motor não encontrou um limiar que separe uma pergunta sem resposta de uma com resposta.
