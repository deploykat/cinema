#!/bin/sh
# Push the engine only to GitHub `main`: committed HEAD minus episodes, generated media and docs.
# Working branch and its history stay local.  usage: scripts/publish.sh "message"
set -e
cd "$(git rev-parse --show-toplevel)"
export GIT_INDEX_FILE="$(git rev-parse --absolute-git-dir)/publish-index"
trap 'rm -f "$GIT_INDEX_FILE"' EXIT
git read-tree HEAD
git rm -rq --cached --ignore-unmatch src/episodes public docs gallery
git update-index --add --cacheinfo "100644,$(git hash-object -w --stdin </dev/null),src/episodes/.gitkeep"
tree=$(git write-tree)
parent=$(git rev-parse -q --verify refs/heads/main || true)
[ -n "$parent" ] && [ "$(git rev-parse "$parent^{tree}")" = "$tree" ] && { echo "nothing new"; exit 0; }
commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "${1:?message}")
git update-ref refs/heads/main "$commit"
git ls-tree -r --name-only main
[ "$2" = "--local" ] || git push origin main
