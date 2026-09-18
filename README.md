# Keyword Highlight

Keyword Highlight is a Thunderbird MailExtension that automatically changes the
appearance of configured keywords in displayed messages. It can make names,
projects, and other important terms easier to spot in busy mailing lists and
long conversations.

![Keyword Highlight in a Thunderbird message](docs/sample2.png)

## Compatibility

Version 2.0 is a Manifest V3 MailExtension for Thunderbird 128 and later. It
uses Thunderbird's supported `scripting.messageDisplay` API and works without
the retired XUL overlay system.

This repository is a fork of the archived
[Keyword Highlight project on Google Code][google-code]. The original 1.04
release was published in 2011 for historical Thunderbird versions. Version 2.0
is a new implementation of the same core behavior for current Thunderbird.

## Features

- Highlights keywords automatically when a message is displayed.
- Supports multiple keyword and style sets.
- Configures foreground and background colors, bold text, underlining, and
  font scaling from 1% to 300%.
- Includes English, Japanese, and Italian localizations.

## Installation

Build the extension, then install it in Thunderbird:

1. Run `npm run build` to create `dist/keyword-highlight.xpi`.
2. Open Thunderbird's Add-ons Manager.
3. Choose **Install Add-on From File** and select the XPI.

## Usage

1. Open **Add-ons and Themes** in Thunderbird.
2. Open Keyword Highlight's preferences.
3. Add a style set and enter whitespace-separated keywords.
4. Select the foreground color, background color, font scale, and optional
   bold or underline styles.
5. Save the settings and display another message.

If the same keyword appears in multiple style sets, the first set wins. Keyword
matching is case-insensitive and includes partial-word matches.

## Development

The project has no runtime dependencies. Node.js, npm, Bash, and `zip` are
required for development.

```bash
npm test
npm run check
npm run build
npm run verify
unzip -l dist/keyword-highlight.xpi
```

- `npm test` runs the settings, matching, and manifest tests.
- `npm run check` validates JavaScript syntax, JSON, and locale consistency.
- `npm run build` packages only the modern MailExtension files.
- `npm run verify` runs all checks and verifies the packaged XPI contents.

To test without packaging, open Thunderbird's Add-ons Manager, select
**Debug Add-ons**, choose **Load Temporary Add-on**, and open `manifest.json`.

## Permissions

Keyword Highlight requests only the permissions needed to inject highlighting
into displayed messages and save local preferences:

- `messagesRead` and `scripting` register the message display script.
- `storage` saves settings locally in the Thunderbird profile.

The extension does not send message content or settings to external services.

## Repository layout

- `src/` contains settings validation, message highlighting, and background
  registration.
- `options/` contains the MailExtension preferences page.
- `_locales/` contains English, Japanese, and Italian translations.
- `test/` contains Node.js unit and manifest tests.
- `scripts/` contains validation and packaging commands.
- `content/`, `locale/`, `skin/`, `defaults/`, `install.rdf`, and
  `chrome.manifest` are retained legacy 1.04 sources and are excluded from the
  version 2.0 XPI.

## Origin and attribution

The original extension was created by genta and published as Keyword Highlight
1.04. Historical release details remain available on the
[Thunderbird Add-ons listing][addons]. The modern implementation preserves the
original extension's purpose without packaging its XUL source.

## License

The version 2.0 MailExtension and its packaged XPI are released under the
[MIT License](LICENSE). Retained legacy 1.04 files keep their original
MPL 1.1/GPL 2.0/LGPL 2.1 notices and are not part of the XPI.

[addons]: https://services.addons.thunderbird.net/en-US/thunderbird/addon/keyword-highlight/
[google-code]: https://code.google.com/archive/p/keywordhighlight-ext/
