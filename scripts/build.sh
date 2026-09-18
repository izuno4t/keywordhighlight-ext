#!/usr/bin/env bash
# SPDX-License-Identifier: MIT

set -euo pipefail

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
temporary_directory="$(mktemp -d "${TMPDIR:-/tmp}/keyword-highlight.XXXXXX")"
package_directory="${temporary_directory}/package"
output_directory="${project_root}/dist"
output_file="${output_directory}/keyword-highlight.xpi"

cleanup() {
  rm -rf "${temporary_directory}"
}
trap cleanup EXIT

command -v zip >/dev/null

mkdir -p "${package_directory}" "${output_directory}"
cp "${project_root}/manifest.json" "${project_root}/LICENSE" "${package_directory}/"
cp -R \
  "${project_root}/_locales" \
  "${project_root}/options" \
  "${project_root}/src" \
  "${package_directory}/"

(
  cd "${package_directory}"
  zip -q -r "${temporary_directory}/keyword-highlight.xpi" .
)

mv "${temporary_directory}/keyword-highlight.xpi" "${output_file}"
printf 'Created %s\n' "${output_file}"
