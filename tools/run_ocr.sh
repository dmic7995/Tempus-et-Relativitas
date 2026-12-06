#!/bin/sh
# OCR of the 1926 scan with Tesseract (spa_best), one page at a time; resumable.
# Run from ~/Tempus-et-Relativitas:  nohup nice -n 15 sh tools/run_ocr.sh > sources/urbano1926/tesseract.log 2>&1 &
ENV="$HOME/opt/anaconda3/envs/ocr"
export PATH="$ENV/bin:$PATH" TESSDATA_PREFIX="$ENV/share/tessdata" OMP_THREAD_LIMIT=1
PDF=sources/urbano1926/Einstein_y_Santo_Tomas_1926.pdf
OUT=sources/urbano1926/tesseract
mkdir -p "$OUT"
n=1
while [ $n -le 272 ]; do
  f="$OUT/p$(printf %03d $n)"
  if [ ! -s "$f.txt" ]; then
    pdftoppm -f $n -l $n -r 300 -gray -png "$PDF" "$f" && tesseract "$f"-*.png "$f" -l spa_best 2>/dev/null
    rm -f "$f"-*.png
    echo "$n $(date +%H:%M:%S)"
  fi
  n=$((n+1))
done
echo done
