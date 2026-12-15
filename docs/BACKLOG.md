# BACKLOG

What is done, newest last. What is left is in [TODO.md](TODO.md).

- [x] A repository of its own (2026-12-14): the rules of aildb and of
  aildb-desktop, the licence, and the knowledge base with its first
  page.
- [x] The site, moved from aildb-desktop (2026-12-14): the directory
  `site/` of a work tree of aildb-desktop, where it was committed
  nowhere, with its 14 pages of documentation in each of three
  languages. It is served from the root of its address, and a test
  shows it. `make` builds it and `make test` runs its tests and a
  build.
- [x] The site served at https://aildb.org (2026-12-14): a user of
  the server that can write the root of the site by rsync and nothing
  else, a file of nginx and a certificate of Let's Encrypt for
  `aildb.org` and `www.aildb.org`, added beside those of the other
  sites of the server, which answer as before. The workflow `deploy`
  publishes `main` and compares what is served with what it built,
  and `test` runs `make test` for a pull request
  ([deploy.md](deploy.md)).
- [x] The repositories named by their new owner (2026-12-14): aildb,
  aildb-desktop and this repository were transferred to the
  organization nighttware, and every address of them in a page, a
  component, a test and a document says so. The site asks GitHub for
  the releases of `nighttware/aildb-desktop`.
- [x] The two versions told apart (2026-12-15): the first page and
  the downloads name aildb-desktop and aildb each beside its
  version, the downloads say which engine the installers of a
  release install, and the archive of the command line and MCP
  server alone is shown for the platform of the visitor, outside
  the panel that a click opens. The releases of the engine are
  asked of GitHub as those of the desktop are, with the list of
  0.3.1 for when it does not answer.
