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

- [ ] Label desktop and engine versions separately on the home and
  download pages. Provide a visible standalone CLI/MCP download
  path and keep engine version references aligned across locales.
- [ ] Check versioned install commands and rendered release links
  against a release fixture in English, Portuguese and Spanish.
- [ ] Add a GGUF-to-MCP walkthrough covering query prefixes,
  ranking scores, source citations and answer generation by the
  client or an external model.
- [ ] The model by the device, when the installer offers it so:
  Qwen3-Embedding-0.6B with a graphics card and nomic-embed-text
  v1.5 with the processor alone, with the prefixes of each, in the
  pages that name nomic-embed-text alone (quickstart, installation,
  directory indexing, the desktop pages, containers, embeddings and
  GPU, and `ui.ts`) in the three languages. It waits for
  aildb-desktop and for the engine (`docs/TODO.md` of each).
