#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
#
# Builds dist/keyword-highlight.xpi and verifies the package.

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

npm run build
npm run verify
