#!/usr/bin/env bash

set -euo pipefail

# Configuracion de Playwright en Codespaces.

export PLAYWRIGHT_PATH="${PLAYWRIGHT_PATH:-$HOME/stem-test/node_modules/playwright}"

export NODE_PATH="$HOME/stem-test/node_modules${NODE_PATH:+:$NODE_PATH}"

node -e "require('playwright')"



cd "$(dirname "$0")/.."

START=$(date +%s)
TOTAL=0

LOG="/tmp/stem-hydrostatics-full-validation.log"

: > "$LOG"

run_test(){

  local file="$1"

  echo ""
  echo "========================================"
  echo "PRUEBA: $file"
  echo "========================================"

  test -f "$file"

  node --check "$file"

  node "$file" 2>&1 | tee -a "$LOG"

  TOTAL=$((TOTAL+1))

}

echo "===== VALIDACION INTEGRAL DE HIDROSTATICA ====="

echo ""
echo "===== SINTAXIS JAVASCRIPT ====="

for file in banks/physics/hidrostatica*.js
do

  node --check "$file"

  echo "OK | $file"

done

echo ""
echo "===== MOTOR MATEMATICO ====="

run_test tests/hydrostatics-utils.cjs

echo ""
echo "===== BANCO AUTOMATICO ====="

run_test tests/hydrostatics-bank-structure.cjs
run_test tests/pascal-bank-oracle.cjs
run_test tests/boyle-bank-oracle.cjs

echo ""
echo "===== REGISTRO DE MODELOS ====="

run_test tests/hydrostatics-registration.cjs

echo ""
echo "===== MOTOR PARAMETRICO ====="

for group in density pressure fluids pascal archimedes floating boyle validation
do

  run_test "tests/hydrostatics-parameters-$group.cjs"

done

echo ""
echo "===== GENERADOR PERSONALIZADO ====="

for group in density pressure fluids pascal-archimedes floating boyle
do

  run_test "tests/hydrostatics-custom-$group.cjs"

done

echo ""
echo "===== CONTENIDO PEDAGOGICO ====="

run_test tests/hydrostatics-custom-content.cjs

echo ""
echo "===== RUBRICAS ====="

run_test tests/hydrostatics-rubrics-unit.cjs
run_test tests/hydrostatics-rubrics-bank.cjs

echo ""
echo "===== COBERTURA GRAFICA ====="

run_test tests/hydrostatics-figure-coverage.cjs
run_test tests/hydrostatics-figure-inventory.cjs
run_test tests/hydrostatics-custom-figure-coverage.cjs

echo ""
echo "===== INTEGRIDAD DEL REPOSITORIO ====="

git diff --check

END=$(date +%s)

echo ""
echo "========================================"
echo "RESULTADO GLOBAL"
echo "========================================"

echo "Suites completadas: $TOTAL"
echo "Tiempo: $((END-START)) segundos"
echo "Errores: 0"
echo "Registro: $LOG"

echo "VALIDACION INTEGRAL DEL MOTOR COMPLETADA"
