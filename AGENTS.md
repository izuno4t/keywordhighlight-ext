# Repository Guidelines

## Project Structure & Module Organization

This is a legacy Thunderbird extension using XUL overlays and JavaScript.
`install.rdf` declares Thunderbird versions 1.5–7.0; do not assume compatibility
with current Thunderbird releases.

- `content/`: highlighting logic (`keywordhighlight.js`), options handling,
  and XUL windows and overlays.
- `locale/`: English, Japanese, and Italian DTD and properties resources.
- `skin/`: options dialog CSS.
- `defaults/preferences/`: initial extension preferences.
- `chrome.manifest` and `install.rdf`: resource registration and metadata.
- `docs/`: usage instructions and screenshots.

Tracked `.svn/` directories are historical metadata; do not edit them.

## Build, Test, and Development Commands

Run commands from the repository root:

- `bash -n build.sh config_build.sh`: check shell syntax without packaging.
- `bash build.sh`: package using `config_build.sh`, producing
  `keywordhighlight.xpi`, `keywordhighlight.jar`, and the `files` inventory.
- `unzip -l keywordhighlight.xpi`: inspect the resulting package contents.
- `markdownlint-cli2 AGENTS.md`: validate this guide when installed locally.

Packaging requires Bash, zip, and GNU-compatible utilities: the script uses
`mkdir --parents`, `cp --parents`, and `sed -i -r`. Check tool availability
before running it. The script deletes existing build outputs and `build/`;
never store source files there. Keep generated artifacts out of commits.

## Coding Style & Naming Conventions

Preserve the surrounding legacy JavaScript syntax and license headers.
Indentation varies between tabs and two spaces; match the edited block and
avoid unrelated formatting. Retain existing names such as
`keywordhighlight_main`, `kh_optdata`, and `keywordhighlight.item.*` preferences.
Keep XUL identifiers, JavaScript references, and localization keys aligned.
No JavaScript formatter or linter is configured.

## Testing Guidelines

There is no automated test suite, test naming convention, or coverage target.
For behavioral changes, install the XPI in a separate compatible Thunderbird
profile and record the version tested. Check keyword matching, multiple color
sets, bold/underline/font size, preference persistence, enable/disable, and
message switching. Check affected locales and both embedded and standalone
message windows. Use `docs/HowToUse.wiki` as the manual workflow reference.

## Commit & Pull Request Guidelines

The short history uses plain imperative subjects, for example
`Add initial implementation of Keyword Highlight extension`. Follow that style
and keep commits focused. Pull requests should describe the problem and change,
link relevant issues, list verification results and the Thunderbird version,
and include screenshots for visible UI changes. State any untested behavior.
