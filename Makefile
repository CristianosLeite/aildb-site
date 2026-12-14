# make             the site, built into site/.vitepress/dist, with the
#                  packages that site/package-lock.json names
# make test        what a pull request must pass: the tests of
#                  site/scripts/ and a build of every page; it needs
#                  Node and, for the packages, the network
# make dev         the site served on this machine as it is edited
NPM ?= npm

all: site/node_modules
	cd site && $(NPM) run docs:build

test:
	cd site && $(NPM) ci
	cd site && $(NPM) test
	cd site && $(NPM) run docs:build

dev: site/node_modules
	cd site && $(NPM) run docs:dev

site/node_modules: site/package-lock.json
	cd site && $(NPM) ci

.PHONY: all test dev
