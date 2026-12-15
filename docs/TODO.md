# TODO

What is left to do. What is done is in [BACKLOG.md](BACKLOG.md).

## The site

- [ ] The pages read against the documents of aildb and of
  aildb-desktop, which they were written from: no test compares a
  command, an option or a figure of a page with its source.
- [ ] The pages in Portuguese and in Spanish read by a person.

## Publication

- [ ] The workflow `deploy` run on a machine of GitHub: it runs when
  its branch is merged, and its rsync was run from another machine
  ([deploy.md](deploy.md)).
- [ ] The server has no address of IPv6 for `aildb.org`: the name has
  no record AAAA.

## Release and retrieval documentation

- [ ] The lists that are shown when GitHub does not answer
  (`releases-core.mjs`) have aildb-desktop 0.1.1 and aildb 0.3.1:
  an entry for 0.1.2 and one for 0.3.2 need the bytes of the files
  of each release, which is not published yet. The pages name those
  two versions since 2026-12-15, so the branch that has them is
  merged after both releases.
- [ ] `ENGINE_OF_DESKTOP` of `releases-core.mjs` is given a line for
  each release of aildb-desktop, by the tag of aildb that its
  `Cargo.toml` names: no release says which engine it installs.
