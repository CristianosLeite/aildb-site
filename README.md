# aildb-site

The website of [aildb](https://github.com/CristianosLeite/aildb), a
local, file-based vector database in one portable file, and of its
desktop client,
[aildb-desktop](https://github.com/CristianosLeite/aildb-desktop). It
is served at https://aildb.org.

The site is in `site/`, written with
[VitePress](https://vitepress.dev) in English, Portuguese and
Spanish. It is built and tested with Node:

```
make
make test
```

[docs/deploy.md](docs/deploy.md) says how `main` is published,
[docs/TODO.md](docs/TODO.md) what is left to do, and
[AGENTS.md](AGENTS.md) says how the repository is worked on.

aildb-site is distributed under the Apache License 2.0
([LICENSE](LICENSE)).
