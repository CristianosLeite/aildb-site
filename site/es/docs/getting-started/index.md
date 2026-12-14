# ¿Qué es aildb?

**aildb** es una base de datos vectorial local basada en archivo, empaquetada en un único ejecutable portátil. Calcula embeddings localmente con `llama.cpp` compilado directamente en el binario, almacena vectores, metadatos y texto dentro de un solo archivo `.aildb` resistente a fallos y devuelve los registros más cercanos en milisegundos — con **cero daemons en segundo plano** y **sin servidores externos**.

## Principios fundamentales

1. **Un solo archivo portátil**: Todo lo que define un índice — vectores, campos de metadatos, fragmentos de texto opcionales, tablas de cuantización `int8`, grupos IVF, configuración y manifiesto de archivos — vive en un único archivo `.aildb`. Cópialo a otra máquina y funcionará al instante.
2. **Cero daemons**: No hay ningún servicio ejecutándose en segundo plano. La CLI, la app de escritorio y las sesiones MCP mapean el índice directamente desde disco y finalizan limpiamente.
3. **Embeddings integrados**: `llama.cpp` se compila desde el código fuente y se enlaza estáticamente al ejecutable. Indica un modelo GGUF local una sola vez y aildb calcula embeddings sin conexión en CPU, Vulkan, CUDA o Apple Metal.
4. **Tolerante a fallos y sin bloqueos para lectores**: Los escritores añaden segmentos y publican una raíz atómica verificada por CRC-32 bajo un bloqueo consultivo. Los lectores no adquieren bloqueos y nunca observan escrituras parciales.

## Dos repositorios, un solo motor

El proyecto se divide en dos repositorios de código abierto bajo la **Apache License 2.0**:

| Repositorio | Qué ofrece |
|---|---|
| [`CristianosLeite/aildb`](https://github.com/CristianosLeite/aildb) | Librería Rust (`aildb`), formato binario de archivo único, motor de embeddings `llama.cpp`, CLI (`aildb`), servidor MCP (`aildb mcp`) y `Containerfile`. |
| [`CristianosLeite/aildb-desktop`](https://github.com/CristianosLeite/aildb-desktop) | Cliente de escritorio nativo (`aildb-desktop`, creado con `iced`) que integra la librería `aildb` directamente, además del instalador multiplataforma con detección de GPU (`aildb-installer`). |

Nada del motor de almacenamiento o de embeddings se duplica en `aildb-desktop`: la aplicación invoca la librería Rust `aildb` directamente y lee/escribe exactamente los mismos archivos `.aildb` que la CLI.

## Cuatro formas de usar aildb

- **Aplicación de Escritorio (`aildb-desktop`)**: Consulta carpetas en lenguaje natural con un lienzo conversacional y vista previa completa, configura y supervisa indexaciones, inspecciona archivos `.aildb`, compila índices vectoriales y copia fragmentos MCP con un clic.
- **Línea de Comandos (`aildb`)**: Comandos con salida JSON Lines (`index`, `search`, `build`, `embed`, `devices`, `check`, `compact`) pensados para scripts Unix y automatización CI.
- **Servidor MCP (`aildb mcp`)**: Expone cualquier carpeta indexada o snapshot vectorial como herramienta local `search` para agentes de IA como **Claude Code** y **Codex** por stdio.
- **Librería Rust (`aildb`)**: Integra búsqueda vectorial local, indexación de directorios y embeddings GGUF directamente dentro de tus aplicaciones Rust 2024.

## Siguientes pasos

- [Instala aildb](/es/docs/getting-started/installation) mediante el instalador guiado, modo silencioso o compilando desde el código fuente.
- Sigue el [Inicio Rápido de 5 minutos](/es/docs/getting-started/quickstart) para indexar y buscar tu primer proyecto.
