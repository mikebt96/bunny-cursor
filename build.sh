#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
out="$(mktemp -d)"
app="$out/Bunny Cursor.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
xcrun swift Pack.swift "$app/Contents/Resources/Desktop.html"
cp Info.plist "$app/Contents/"
for arch in arm64 x86_64; do
  xcrun swiftc -swift-version 5 -parse-as-library -target "$arch-apple-macosx12.0" -O Bunny.swift -framework Cocoa -framework WebKit -o "$out/$arch"
done
xcrun lipo -create "$out/arm64" "$out/x86_64" -output "$app/Contents/MacOS/Bunny"
codesign --force --options runtime --sign "${BUNNY_SIGN_IDENTITY:--}" "$app"
codesign --verify --strict "$app"
ditto -c -k --keepParent "$app" Bunny-Mac.zip
echo "Bunny-Mac.zip"
if [[ "${1:-}" == "--open" ]]; then open "$app"; fi

