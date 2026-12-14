---
title: A repository of its own
last-verified: 2026-12-14
sources: AGENTS.md, README.md, Makefile, site/.vitepress/config.mts, site/scripts/verify-site.mjs
status: current
---

# A repository of its own

The website of aildb is a repository of its own, aildb-site, since
2026-12-14. What follows was chosen that day and waits for review.

- **Neither in aildb nor in aildb-desktop.** The site presents both
  and belongs to neither. It is written in another language with
  other tools, Node in the place of Rust, and it is published when a
  page changes, not when a version is released. In aildb-desktop,
  where it was first written, a change of a page had to be kept from
  starting the workflow that builds the installers, and the tests of
  one had nothing to say of the other. Rejected: a directory `site/`
  of aildb-desktop, for those reasons; the repository of aildb, which
  has no window to show.
- **The site in `site/`, the documents of the repository in
  `docs/`.** The pages that are published have a directory `docs/`
  of their own, the documentation for a person who uses aildb, and
  the repository has `docs/TODO.md` and `docs/BACKLOG.md` as aildb
  and aildb-desktop have. With the site at the root the two would be
  one directory and the list of what is left would be published as a
  page.
- **The rules of aildb, and the first commit on `main`.** `AGENTS.md`
  has the rules of aildb and aildb-desktop for commits, pull requests
  and written text. A pull request needs a branch to be merged into,
  so the first commit, which has the rules and nothing of the site,
  is on `main`; everything after it goes through a pull request.
- **The name `aildb-site` and the Apache License 2.0**, as the two
  repositories it stands beside.
- **The site as it was written, from the root of its address.** The
  sources are those of the work tree of aildb-desktop, with one
  change: the site was to be served by GitHub Pages under
  `/aildb-desktop/` and is served from `/` of a domain of its own. A
  test reads the configuration and compares it. The pages were not
  read again against the documents they were written from.
- **`make` and `make test` as in the two repositories**, so that a
  pull request is checked by the command a person runs. The tests are
  those of `node --test`, with no package for them; the one of the
  configuration imports a file of TypeScript, which Node does by
  itself since its version 22.18.
