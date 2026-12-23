#!/bin/bash
set -eu
# Local system fonts. Keep the Latin subset, symbols used by the console,
# and the full redistribution notices in src/vendor.
cd "$(dirname "$0")"/..
for weight in Regular Bold Black; do
  pyftsubset /usr/share/fonts/truetype/lato/Lato-$weight.ttf --unicodes="U+0000-00FF,U+2000-206F,U+0394,U+2190-2193,U+2200-22FF" --flavor=woff2 --output-file=src/vendor/lato-$weight.woff2 2>/dev/null
done
cp /usr/share/doc/fonts-lato/copyright src/vendor/LATO-LICENSE.txt
