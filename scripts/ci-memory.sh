# shellcheck shell=bash
# Rotina de memória dos passos do CI, para `source` (scripts/ci-step.sh).
#
# O CI roda em máquinas de 7 a 8 GB (o `m7a.large` da AWS ou o `ubuntu-latest`,
# conforme a `CI_RUNNER`), e o consumo dos passos cresce com o repositório.
# Com heap e workers fixos, um passo estoura quando a máquina vem menor ou o
# código cresce, e a saída era subir o limite a cada estouro
# (crm-frontend#1525). Aqui o heap e os workers saem da memória livre na hora
# em que o passo começa, e o log registra a memória, a decisão e o pico
# medido, para os números abaixo e os do scripts/ci-step.sh serem ajustados
# pelo que o CI mede.
#
# A mesma ideia do scripts/ci-lint.sh do crm-backend.

# MB que ficam para o sistema e o runner do GitHub, como no backend.
CI_MEMORY_RESERVED_MB=500

# Memória disponível em MB: o `MemAvailable`, que conta o cache de disco que o
# sistema devolve sob pressão, e não o `MemFree`. `CI_MEMORY_AVAILABLE_MB`
# troca o valor lido, para simular uma máquina menor.
ci_memory_available_mb() {
  if [[ -n "${CI_MEMORY_AVAILABLE_MB:-}" ]]; then
    if [[ ! "$CI_MEMORY_AVAILABLE_MB" =~ ^[0-9]+$ ]]; then
      echo "::error::CI_MEMORY_AVAILABLE_MB precisa ser um número de MB; veio '${CI_MEMORY_AVAILABLE_MB}'." >&2
      return 2
    fi
    echo "$CI_MEMORY_AVAILABLE_MB"
    return
  fi
  awk '/^MemAvailable:/ { print int($2 / 1024) }' /proc/meminfo
}

ci_memory_source() {
  if [[ -n "${CI_MEMORY_AVAILABLE_MB:-}" ]]; then
    echo " (simulada por CI_MEMORY_AVAILABLE_MB)"
  fi
}

# Heap do Node para um passo de um processo só: a memória disponível, menos a
# reserva do sistema e o que o processo usa fora do heap, entre o piso e o
# teto. Um heap abaixo do piso já não basta para o passo, então, quando nem o
# piso cabe, ele fica no piso e avisa que pode usar swap ou ser morto pelo
# sistema.
#
# Uso: ci_memory_heap <passo> <piso_mb> <teto_mb> <fora_do_heap_mb>
# Grava o resultado em CI_MEMORY_HEAP_MB.
ci_memory_heap() {
  local label=$1 floor_mb=$2 ceiling_mb=$3 overhead_mb=$4
  local available_mb heap_mb notice=""
  available_mb=$(ci_memory_available_mb) || return
  heap_mb=$(( available_mb - CI_MEMORY_RESERVED_MB - overhead_mb ))

  if (( heap_mb >= ceiling_mb )); then
    heap_mb=$ceiling_mb
  elif (( heap_mb >= floor_mb )); then
    notice="::notice::Com ${available_mb} MB disponíveis, o heap do ${label} fica em ${heap_mb} MB, abaixo do teto de ${ceiling_mb} MB."
  else
    notice="::warning::Com ${available_mb} MB disponíveis, nem o piso de ${floor_mb} MB do ${label} cabe ao lado dos ${CI_MEMORY_RESERVED_MB} MB do sistema e dos ${overhead_mb} MB fora do heap; o passo segue com o piso e pode usar swap ou ser morto pelo sistema."
    heap_mb=$floor_mb
  fi

  echo "Memória disponível: ${available_mb} MB$(ci_memory_source). Heap do ${label}: ${heap_mb} MB (piso ${floor_mb}, teto ${ceiling_mb}, ${CI_MEMORY_RESERVED_MB} MB para o sistema e ${overhead_mb} MB fora do heap)."
  [[ -z "$notice" ]] || echo "$notice"
  CI_MEMORY_HEAP_MB=$heap_mb
}

# Workers de um passo que roda em paralelo: um por núcleo (`nproc`), menos se
# a memória não comportar todos. O processo principal ocupa a base, e cada
# worker, mais a sua parte. Com memória nem para um, fica um e avisa.
#
# Uso: ci_memory_workers <passo> <mb_por_worker> <base_mb>
# Grava o resultado em CI_MEMORY_WORKERS.
ci_memory_workers() {
  local label=$1 per_worker_mb=$2 base_mb=$3
  local available_mb cpus by_memory workers notice=""
  available_mb=$(ci_memory_available_mb) || return
  cpus=$(nproc)
  by_memory=$(( (available_mb - CI_MEMORY_RESERVED_MB - base_mb) / per_worker_mb ))
  workers=$cpus

  if (( by_memory < 1 )); then
    workers=1
    notice="::warning::Com ${available_mb} MB disponíveis, nem um worker do ${label} cabe ao lado dos ${CI_MEMORY_RESERVED_MB} MB do sistema e dos ${base_mb} MB do processo principal; o passo segue com um e pode usar swap ou ser morto pelo sistema."
  elif (( by_memory < cpus )); then
    workers=$by_memory
    notice="::notice::Com ${available_mb} MB disponíveis, o ${label} roda com $(ci_memory_count_workers "$workers"), e não com os ${cpus} dos núcleos."
  fi

  echo "Memória disponível: ${available_mb} MB$(ci_memory_source). ${label}: $(ci_memory_count_workers "$workers") (${cpus} núcleos, ${per_worker_mb} MB por worker, ${base_mb} MB do processo principal e ${CI_MEMORY_RESERVED_MB} MB para o sistema)."
  [[ -z "$notice" ]] || echo "$notice"
  CI_MEMORY_WORKERS=$workers
}

ci_memory_count_workers() {
  if (( $1 == 1 )); then echo "1 worker"; else echo "$1 workers"; fi
}

# Roda o comando e imprime o pico de memória dele, com a saída do comando.
# O pico é o de RSS do maior processo da árvore, e não a soma: serve aqui
# porque o ESLint, o tsc, o vite build e o vitest com `pool: 'threads'` fazem
# o trabalho num processo só. Ele vem do `%M` do GNU time e, sem ele (a imagem
# da AWS, no ci-runners-aws/images/provision.sh, não instala o pacote `time`),
# do `VmHWM` do /proc.
#
# Uso: ci_memory_measure <passo> <comando...>
ci_memory_measure() {
  local label=$1
  shift
  local status=0 peak_file peak_kb

  if ! /usr/bin/time -f '%M' -o /dev/null true 2>/dev/null; then
    ci_memory_measure_by_proc "$label" "$@" || status=$?
    return "$status"
  fi

  peak_file=$(mktemp)
  /usr/bin/time -f '%M' -o "$peak_file" "$@" || status=$?
  # Com o comando morto por sinal ou com saída diferente de zero, o GNU time
  # escreve uma linha sobre isso antes do formato; o número é a última.
  peak_kb=$(tail -n 1 "$peak_file")
  rm -f "$peak_file"

  if [[ "$peak_kb" =~ ^[0-9]+$ ]]; then
    echo "Pico de memória do ${label}: $(( peak_kb / 1024 )) MB (o maior processo, pelo GNU time), com saída ${status}."
  else
    echo "::warning::O GNU time não devolveu o pico de memória do ${label} (saída ${status})."
  fi
  return "$status"
}

# O `VmHWM` de /proc/<pid>/status é o pico de RSS do processo até ali. Ele é
# lido a cada meio segundo enquanto o comando vive, nele e nos descendentes,
# e fica o maior. O que o processo subir no último meio segundo antes de sair
# pode ficar de fora.
ci_memory_measure_by_proc() {
  local label=$1
  shift
  local status=0 pid peak_kb=0 process_pid kb

  "$@" &
  pid=$!
  # Em script, o comando em segundo plano ignora o SIGINT, e o cancelamento
  # do GitHub chega por ele: o sinal é repassado como SIGTERM.
  trap 'kill -TERM "$pid" 2>/dev/null' INT TERM

  while kill -0 "$pid" 2>/dev/null; do
    for process_pid in $(ci_memory_process_tree "$pid"); do
      kb=$(awk '/^VmHWM:/ { print $2 }' "/proc/${process_pid}/status" 2>/dev/null) || continue
      [[ "$kb" =~ ^[0-9]+$ ]] && (( kb > peak_kb )) && peak_kb=$kb
    done
    sleep 0.5
  done
  wait "$pid" || status=$?
  trap - INT TERM

  if (( peak_kb > 0 )); then
    echo "Pico de memória do ${label}: $(( peak_kb / 1024 )) MB (o maior processo, pelo VmHWM do /proc, sem o GNU time), com saída ${status}."
  else
    echo "::warning::Sem o GNU time, o pico de memória do ${label} não foi lido do /proc (saída ${status})."
  fi
  return "$status"
}

# O processo e os descendentes dele, pelo /proc/<pid>/task/*/children.
ci_memory_process_tree() {
  local child
  echo "$1"
  for child in $(cat /proc/"$1"/task/*/children 2>/dev/null); do
    ci_memory_process_tree "$child"
  done
}
