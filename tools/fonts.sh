set -eu
for family in mochiy-pop-one m-plus-rounded-1c; do
  base=node_modules/@fontsource/$family
  cp "$base/LICENSE" "src/art/$family-LICENSE.txt"
  weight=400; if [ "$family" = "m-plus-rounded-1c" ]; then weight=900; fi
  for lang in japanese latin; do
    python3 -m fontTools.subset "$base/files/$family-$lang-$weight-normal.woff2" --text-file=tools/glyphs.txt --flavor=woff2 --output-file="src/art/$family-$lang.woff2"
  done
done
