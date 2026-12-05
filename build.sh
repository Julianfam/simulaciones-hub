rm -rf dist && mkdir -p dist/img && cp src/*.html src/*.css src/*.js src/*.svg dist/ && cp src/img/*.jpg dist/img/
cp src/og.jpg dist/ 2>/dev/null || true
