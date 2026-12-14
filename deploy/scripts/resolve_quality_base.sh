#!/usr/bin/env bash
set -euo pipefail

branch_name="${GITHUB_BASE_REF:-}"
if [[ "$branch_name" != v*-patched ]]; then
    branch_name="${GITHUB_HEAD_REF:-${GITHUB_REF_NAME:-}}"
fi
quality_base="origin/main"

if [[ "$branch_name" == v*-patched ]]; then
    stable_tag="${branch_name%-patched}"
    git fetch --no-tags https://github.com/blockscout/frontend.git "refs/tags/$stable_tag:refs/tags/$stable_tag"
    quality_base="$stable_tag"
fi

if [[ -n "${GITHUB_ENV:-}" ]]; then
    echo "QUALITY_BASE_REF=$quality_base" >> "$GITHUB_ENV"
fi
printf '%s\n' "$quality_base"
