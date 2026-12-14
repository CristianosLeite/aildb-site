# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## What this is

aildb-site is the website of aildb (https://github.com/CristianosLeite/aildb), a local, file-based vector database in one portable file, and of its desktop client, aildb-desktop (https://github.com/CristianosLeite/aildb-desktop): the page that presents them, the downloads of the installers and the documentation for a person who uses them, in English, Portuguese and Spanish. It is a static site, served at https://aildb.org.

Nothing of the engine or of the window is written here. What a page says of a command, a file or a figure is what the documents of those two repositories say, and a change there that a page describes is a change here.

## State

The repository was begun on 2026-12-14 with its rules alone, the first commit of `main`. The site is not in it yet and nothing is served at https://aildb.org: `docs/TODO.md` has what is left and `docs/BACKLOG.md` what is done. What was chosen by the agent waits for review: `.agents/knowledge/status/open-items.md` lists it.

## Rules

The rules for commits, pull requests and written text are those of the repository of aildb; when one of them changes there, it changes here too.

- All repository text is in English: documentation, code comments, commit messages, test names, messages of the tools and the knowledge base. This holds even when the conversation is in another language. The pages of the site in Portuguese and in Spanish, and the texts of its interface in those languages, are what the site publishes and are written in their language.
- A commit message is `type: subject` (`feat`, `fix`, `test` or `docs`, no scope, lower case, no full stop) and a prose body wrapped at about 70 columns: the problem, what changed and why, how it was verified. One backlog item or fix is one commit, with its tests and documentation.
- Work goes to `main` through a pull request: a branch is checked out from `main` and named for what it does, its commits follow the rules above, it is pushed, and a pull request to `main` is opened whose title is in the form of a commit subject and whose description says what the branch changes and how it was verified. Nothing is committed on `main` and nothing is pushed to it. The owner merges, with a merge commit that keeps the commits of the branch. While the repository has no remote, a branch waits where it is, and the next one stands on it.
- Commit messages and pull request descriptions carry no trailers or attribution lines: no `Co-Authored-By`, no `Signed-off-by`, no "Generated with" footer. This holds even when the tool in use suggests one.
- Nothing that is committed tells the conversation it came from: no "the user said", "the user asked" or "the user decided", no quotation of a message, in a commit message, a pull request, a document, a comment or a page of the knowledge base. A text says what is so, why, and since when; a choice that is still to be reviewed is said to wait for review.
- A figure in a page or a document is one that a command of this repository, of aildb or of aildb-desktop printed, copied from the document of that repository that has it; say where it is from. Do not edit a figure by hand or carry one over from a run that was not made.
- A requirement is met when a test shows it.
- A document is changed in the commit that changes what it describes.
- No secret is committed: no key, no password and no token, in a file, a workflow or a document. A workflow takes one from the secrets of the repository, by its name.

## Knowledge base

`.agents/knowledge/INDEX.md` lists the pages: `architecture/` for decisions and their reasons, `testing/` for how things are checked and what goes unchecked, `status/open-items.md` for pending decisions (the work itself is in `docs/TODO.md`). A page starts with front matter (`title`, `last-verified`, `sources`, `status`), then a summary and the decisions, each with its date and its reason, and what was rejected and why; who took it is not written. Write a page when a decision is taken or something non-obvious is learned, add its line to the index, and tick or add open items in the same change.
