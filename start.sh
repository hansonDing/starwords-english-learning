#!/usr/bin/env bash
# StartWords English - deploy/start script (Linux)
# Usage:
#   ./start.sh          production mode: build once (if needed) + vite preview on port 3000
#   ./start.sh dev      development mode: vite dev server on port 3000
set -euo pipefail
cd "$(dirname "$0")"

PORT=3000
LOG_DIR="logs"
PID_FILE=".server.pid"
LOG_FILE="$LOG_DIR/server.log"
MODE="${1:-prod}"

mkdir -p "$LOG_DIR"

# 1. Install dependencies if missing
if [ ! -d node_modules ]; then
    echo "[1/3] node_modules not found, running npm install (first run, be patient)..."
    npm install --no-audit --no-fund
    echo "[1/3] Dependencies installed."
else
    echo "[1/3] Dependencies already installed, skip."
fi

# 2. Build for production (prod mode only)
if [ "$MODE" = "prod" ]; then
    if [ ! -d dist ]; then
        echo "[2/3] Building production bundle..."
        npm run build
        echo "[2/3] Build finished."
    else
        echo "[2/3] dist/ already exists, skip build. (delete dist/ to force rebuild)"
    fi
    RUN_CMD="node node_modules/vite/bin/vite.js preview --host 0.0.0.0 --port $PORT --strictPort"
else
    echo "[2/3] Development mode, skipping build."
    RUN_CMD="node node_modules/vite/bin/vite.js --host 0.0.0.0 --port $PORT --strictPort"
fi

# 3. Stop any old instance, then start in background
if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "Server already running (PID $(cat "$PID_FILE")), stopping it first..."
    kill "$(cat "$PID_FILE")" 2>/dev/null || true
    sleep 1
fi

echo "[3/3] Starting server in background on port $PORT ($MODE mode)..."
nohup $RUN_CMD > "$LOG_FILE" 2>&1 &
echo $! > "$PID_FILE"

# Wait a moment and verify it is up
sleep 3
if kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "Server started, PID: $(cat "$PID_FILE")"
    echo "Log: $LOG_FILE  (tail -f $LOG_FILE to view)"
    echo "URL: http://<server-ip>:$PORT/starwords-english-learning/"
else
    echo "ERROR: server failed to start, last log lines:"
    tail -n 20 "$LOG_FILE" || true
    rm -f "$PID_FILE"
    exit 1
fi
