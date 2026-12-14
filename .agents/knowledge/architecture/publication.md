---
title: The publication
last-verified: 2026-12-14
sources: docs/deploy.md, .github/workflows/deploy.yml, .github/workflows/test.yml
status: current
---

# The publication

The site is served at https://aildb.org by nginx on a server that
serves other sites, and the workflow `deploy` writes it there by
rsync when `main` changes. What follows was chosen on 2026-12-14 and
waits for review.

- **A domain of its own, not GitHub Pages.** The site is the address
  of the project, `aildb.org`, on a server that is already kept, and
  is served from `/`. Rejected: GitHub Pages under
  `cristianosleite.github.io/aildb-desktop/`, the address of one of
  the two programs the site presents, which a workflow was written
  for and never run.
- **rsync from a machine of GitHub.** The server has a runner of
  GitHub Actions, of the organization nighttware. When the workflow
  was written the repository was of another owner, whose jobs that
  runner does not take; it is of that organization since 2026-12-14,
  and the choice was kept, for a runner on the server runs what a
  workflow of a public repository says, as its user, which is
  `root`. Rejected for that: the runner of the server.
- **A user that can write the site and nothing else.** The key in
  the secrets of the repository is of the user `aildb-site`, and the
  server takes it only for `rrsync -wo` in the root of the site: no
  shell, no reading, no other directory. A key that leaks rewrites
  this site, which the next publication writes again, and reaches no
  other site of the server. Rejected: a key of `root`, with which a
  leak is the whole server.
- **The key of the server is pinned.** The workflow has the line of
  `known_hosts` as a secret and refuses another key, in the place of
  taking the one it is shown at each run. The name it connects to is
  `aildb.org`, so the repository names no other name of the server.
- **A certificate of its own, and a file of its own.** Every site of
  the server has its certificate and its file of nginx, and the
  plugin of certbot for nginx changes the server blocks of the names
  it is given. So the site was added without a change to another: a
  copy of `/etc/nginx` and of the renewal settings was taken first
  and compared after, and nginx was reloaded, not restarted, after
  `nginx -t`. Rejected: the names added to a certificate that
  another site has, whose renewal would then depend on this domain.
- **`www.aildb.org` redirects.** One address for a page; the
  certificate has both names so that the redirection is not a
  warning.
- **The workflow checks what is served.** After rsync it compares
  `hashmap.json` of the server with the one it built, so a
  publication that nginx does not serve is a failure and not a green
  run.
- **Tests before a publication.** `deploy` runs `make test` itself:
  a push to `main` is a merge, and what was merged is tested as it
  is on `main`.

Unchecked: the workflow `deploy` on a machine of GitHub before its
first merge; the same rsync, with the same key and the same line of
`known_hosts`, was run from another machine.
