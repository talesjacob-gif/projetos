#!/usr/bin/env bash
# Cria projetos isolados num diretório novo, sem tocar nos jogos.
set -euo pipefail
cd "$(dirname "$0")"
destino=$(realpath -m "${1:?Indique uma pasta de saída nova}")
pacote=$(realpath "${2:-../exemplos/pasqualin.json}")
motor=${GODOT:-godot}
mkdir "$destino"
for nome in Jardim Luar; do
  pasta="$destino/$nome"
  mkdir "$pasta"
  cp modelo/* personagem.gd malha.gdshader "$pasta"
  cp "$pacote" "$pasta/ator.json"
  sed -i "s/config\\/name=\"Mostruario\"/config\\/name=\"$nome\"/" "$pasta/project.godot"
  "$motor" --headless --path "$pasta" --import
  "$motor" --headless --path "$pasta" --quit-after 3 2>&1 | tee "$pasta.log"
  grep -q "Personagem carregado" "$pasta.log"
  if grep -q "ERROR:" "$pasta.log"; then exit 1; fi
  "$motor" --headless --path "$pasta" --export-pack Web "$destino/$nome.pck"
done
