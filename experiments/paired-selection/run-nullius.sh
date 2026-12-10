#!/usr/bin/env bash
# Run one arm/round using the same Nullius agent catalogue as the caller.
set -euo pipefail
work=$(cd "$1" && pwd)
arm=$2
rep=$3
units=${4:-"$work/ids$rep.txt"}
attempt=${5:-1}
[[ $arm =~ ^[ab]$ && $rep =~ ^[123]$ && $attempt =~ ^[1-9][0-9]*$ ]]
: "${NULLIUS_AGENTS:?Set NULLIUS_AGENTS to the installed Nullius catalogue agents directory}"
export NULLIUS_CATALOGUE="$work/catalogue/$arm"
mkdir -p "$NULLIUS_CATALOGUE/benchmarks" "$work/jobs"
agent_link="$NULLIUS_CATALOGUE/agents"
bench_link="$NULLIUS_CATALOGUE/benchmarks/trace-challenge100"
[[ -e "$agent_link" ]] || ln -s "$(realpath "$NULLIUS_AGENTS")" "$agent_link"
[[ -e "$bench_link" ]] || ln -s "$work/$arm/nullius" "$bench_link"
[[ "$(realpath "$bench_link")" == "$(realpath "$work/$arm/nullius")" ]]
job="paired-$arm-$rep-t$attempt"
if [[ ! -f "$work/jobs/$job/result.json" ]]; then
  nullius standard run trace-challenge100 digitalmate-main --model DeepSeek-V4.1-Flash-1017 \
    --provider custom --backend container -j 1 --jobs "$work/jobs" --name "$job" --units "$units" --from-run || {
    [[ -f "$work/jobs/$job/result.json" ]] || exit 1
  }
fi
python3 "$(dirname "$0")/import_nullius.py" "$work" "$arm" "$rep" "$attempt" "$work/jobs/$job"
