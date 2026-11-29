#!/bin/bash
# Build both Parts. Usage: ./build.sh [rounds]   (default 3)
cd "$(dirname "$0")"
R=${1:-3}
for i in $(seq 1 $R); do
  for p in pars1 pars2; do
    xelatex -interaction=nonstopmode -halt-on-error $p.tex > /dev/null 2>&1
    if [ $? -ne 0 ]; then echo "BUILD FAILED: $p (round $i)"; grep -n "^!" -A4 $p.log | head -20; exit 1; fi
  done
done
cp pars1.pdf Mensura_Numerus_Pondus_Pars_Prima.pdf
cp pars2.pdf Mensura_Numerus_Pondus_Pars_Secunda.pdf
echo "built: $(pdfinfo pars1.pdf | grep Pages | awk '{print $2}') + $(pdfinfo pars2.pdf | grep Pages | awk '{print $2}') pages"
