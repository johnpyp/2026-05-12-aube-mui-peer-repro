#!/usr/bin/env sh
set -eu

run_step() {
  printf '\n== %s ==\n' "$1"
  shift
  "$@"
}

run_step "tool versions" mise exec -- sh -c 'node --version && bun --version && aube --version'

run_step "clean generated files" sh -c 'mise exec -- aube clean'
run_step "bun install" mise exec -- bun install
run_step "bun peer resolution" mise exec -- bun run inspect present

run_step "aube clean" mise exec -- aube clean
run_step "aube install" mise exec -- aube install
run_step "aube peer resolution" mise exec -- aube run inspect missing
