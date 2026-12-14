#!/usr/bin/env bash
# Passos pesados do CI (.github/workflows/pull-request.yml), com heap e
# workers saídos da memória da máquina pela rotina do scripts/ci-memory.sh.
#
# Uso: scripts/ci-step.sh eslint|typecheck|build|test [argumentos do comando]
#
# Os comandos são os mesmos do package.json (`lint`, `typecheck`, `build` e
# `test`), que continuam valendo para uso local: mudou um lá, mude aqui. Eles
# são chamados pelo binário, e não por `npm run`, para o processo do npm não
# ocupar memória ao lado do passo e para o `--max-old-space-size` do
# `typecheck` no package.json não passar por cima do heap calculado.
set -euo pipefail
cd "$(dirname "$0")/.."
# shellcheck source=scripts/ci-memory.sh
source scripts/ci-memory.sh
PATH="$PWD/node_modules/.bin:$PATH"

if (( $# < 1 )); then
  echo "::error::Uso: scripts/ci-step.sh eslint|typecheck|build|test [argumentos]"
  exit 2
fi
step=$1
shift

# O heap vai depois do NODE_OPTIONS que já existir, e o último
# `--max-old-space-size` é o que vale.
with_heap() {
  export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--max-old-space-size=${CI_MEMORY_HEAP_MB}"
}

case "$step" in
  eslint)
    # O ESLint usa os tipos (`parserOptions.project: true` do
    # @tanstack/eslint-config), e passa hoje com o heap padrão do Node, que
    # numa máquina de 7 ou 8 GB é de ~2 GB: esse é o piso. O teto é o do
    # typecheck. Se o pico chegar perto dele, a saída é a do crm-backend#1626,
    # lotes de arquivos, porque o ESLint com tipos guarda memória a cada
    # arquivo e o consumo acompanha o repositório.
    ci_memory_heap ESLint 2048 4096 512
    with_heap
    ci_memory_measure ESLint eslint . --max-warnings=0 "$@"
    ;;

  typecheck)
    # Em 27/10, com o heap padrão do Node (~2 GB na máquina de 8 GB da AWS),
    # o `tsc` estourou com 2031 MB em uso (saída 134, run 40575727670 da
    # branch api-externa-tokens-no-backoffice), e o heap fixo de 4096 MB
    # entrou na #1187. O piso de 3072 MB fica acima do que estourou, e o teto
    # é o heap de antes. Os 512 MB fora do heap são o código do Node, os
    # buffers e a geração nova do V8.
    ci_memory_heap typecheck 3072 4096 512
    with_heap
    ci_memory_measure typecheck tsc --noEmit "$@"
    ;;

  build)
    # O `vite build` roda hoje com o heap padrão do Node (~2 GB) e passa: esse
    # é o piso. O Vite 8 empacota com o rolldown, em Rust, cuja memória fica
    # fora do heap do Node, e por isso a parte fora do heap é maior que a dos
    # outros passos.
    ci_memory_heap build 2048 4096 1536
    with_heap
    ci_memory_measure build vite build "$@"
    ;;

  test)
    # Com `pool: 'threads'`, os workers são threads do processo principal, e
    # o vitest não tem limite de memória por worker nesse pool (o
    # `vmMemoryLimit` vale só para `vmThreads` e `vmForks`). Medido em 17/11
    # com os 69 arquivos de src/widgets/lead-dialog: pico de 489 MB com um
    # worker e de 675 MB com dois, ~190 MB por worker. O shard tem ~550
    # arquivos e o processo principal cresce com os módulos que transforma;
    # 1024 MB para ele e 512 MB por worker dão folga para os arquivos mais
    # pesados. Com 2 núcleos, só a máquina com menos de ~2,5 GB livres perde
    # um worker.
    ci_memory_workers "Vitest" 512 1024
    ci_memory_measure Vitest vitest run --maxWorkers="$CI_MEMORY_WORKERS" "$@"
    ;;

  *)
    echo "::error::Passo desconhecido: ${step}. Use eslint, typecheck, build ou test."
    exit 2
    ;;
esac
