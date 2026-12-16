#!/bin/sh
cd "$(dirname "$0")"
echo "Открой http://localhost:8000 в браузере. Остановить: Ctrl+C"
python3 -m http.server 8000 || python -m http.server 8000
