# Repository Guidelines

## Project Structure & Module Organization

The active implementation is a dependency-free Manifest V3 Thunderbird
MailExtension. Legacy version 1.04 files remain for reference but are excluded
from modern packages.

- `src/`: settings logic, highlighting, background registration, and the
  injected message script.
- `options/`: HTML, CSS, and JavaScript for the preferences page.
- `_locales/`: English, Japanese, and Italian WebExtension messages.
- `test/`: Node.js unit and manifest tests.
- `scripts/`: source checks and XPI packaging.
- `content/`, `locale/`, `skin/`, and `defaults/`: legacy XUL implementation.

Tracked `.svn/` directories are historical metadata; do not edit them.

## Build, Test, and Development Commands

Run commands from the repository root:

- `npm test`: run behavior and manifest tests with Node's test runner.
- `npm run check`: check JavaScript syntax, JSON, and locale message keys.
- `npm run build`: create `dist/keyword-highlight.xpi`.
- `npm run verify`: run all checks and verify the packaged XPI contents.
- `unzip -l dist/keyword-highlight.xpi`: inspect packaged files.
- `markdownlint-cli2 README.md AGENTS.md`: validate Markdown.

The build requires Bash and `zip`. Generated `dist/` content must not be
committed.

## Coding Style & Naming Conventions

Use modern JavaScript with two-space indentation, semicolons, double quotes,
and descriptive camelCase names. Constants use `UPPER_SNAKE_CASE`. Keep
functions focused and avoid dependencies unless the platform cannot provide
the needed behavior. New files use `SPDX-License-Identifier: MIT`. Preserve
legacy file headers when editing historical code.

## Testing Guidelines

Use Node's built-in `node:test` framework. Name tests `*.test.js` and describe
observable behavior. Cover normal, empty, duplicate, malformed, and boundary
inputs for pure logic. Run `npm run verify` before completion. For message
rendering or options changes, also load
`manifest.json` temporarily in the supported Thunderbird version and record
the version and scenarios checked.

## Commit & Pull Request Guidelines

Use plain imperative subjects, for example `Add current Thunderbird support`.
Keep commits focused. Pull requests should describe the problem and resulting
behavior, link relevant issues, list test and Thunderbird versions, and include
screenshots for visible changes. State any behavior that was not tested live.
