# Keyword Highlight

Keyword Highlight is a legacy Thunderbird extension that automatically changes
the appearance of configured keywords in displayed messages. It can make names,
projects, or other important terms easier to spot in busy mailing lists and
long conversations.

![Keyword Highlight in a Thunderbird message](docs/sample2.png)

## Project status

This repository is a fork of the original
[Keyword Highlight project on Google Code][google-code]. The Google Code
project is archived and read-only. The last published release was version 1.04
from 2011.

The extension uses Thunderbird's retired XUL overlay system. It is preserved
here as legacy source code and is not compatible with current Thunderbird
releases without substantial migration work. The archived 1.04 add-on was
listed for Thunderbird 1.5 through 31, while this repository's `install.rdf`
currently declares Thunderbird 1.5 through 7.0.

## Features

- Highlights keywords automatically when a message is displayed.
- Supports multiple keyword and style sets.
- Configures foreground and background colors, bold text, underlining, and
  font scaling from 1% to 300%.
- Includes English, Japanese, and Italian localizations.

## Installation

Use a separate profile in a compatible historical Thunderbird release:

1. Build or obtain `keywordhighlight.xpi`.
2. Open Thunderbird's Add-ons Manager.
3. Choose **Install Add-on From File** and select the XPI.
4. Restart Thunderbird when prompted.

Do not install this extension in a production mail profile unless you have
verified the source and accepted the risks of running unsupported legacy code.

## Usage

1. Open **Tools > Keyword Highlight**.
2. Add a style set and enter whitespace-separated keywords.
3. Select the foreground color, background color, font scale, and optional
   bold or underline styles.
4. Confirm the dialog, then select another message to apply the settings.

Avoid entering the same keyword more than once. Duplicate matches can apply
font scaling repeatedly. See [the original usage guide](docs/HowToUse.wiki) for
additional historical instructions.

## Building

The packaging script requires Bash, `zip`, and GNU-compatible implementations
of utilities including `mkdir`, `cp`, and `sed`. From the repository root, run:

```bash
bash -n build.sh config_build.sh
bash build.sh
unzip -l keywordhighlight.xpi
```

The build produces `keywordhighlight.xpi`, `keywordhighlight.jar`, and a
`files` inventory. It also recreates the temporary `build/` directory, so do
not store source files there.

## Repository layout

- `content/` contains the JavaScript logic and XUL overlays.
- `defaults/preferences/` contains initial preferences.
- `locale/` contains localized strings and DTD resources.
- `skin/` contains extension styles.
- `docs/` contains historical instructions and screenshots.
- `chrome.manifest` and `install.rdf` define extension resources and metadata.

## Origin and attribution

The original extension was created by genta and published as Keyword Highlight
1.04. Historical release details remain available on the
[Thunderbird Add-ons listing][addons]. This fork retains the original source
headers and project history where available.

## License

See [LICENSE](LICENSE) for this repository's license. Inherited source files
also retain their original MPL 1.1/GPL 2.0/LGPL 2.1 license notices; review
those headers before redistributing modified source or packaged builds.

[addons]: https://services.addons.thunderbird.net/en-US/thunderbird/addon/keyword-highlight/
[google-code]: https://code.google.com/archive/p/keywordhighlight-ext/
