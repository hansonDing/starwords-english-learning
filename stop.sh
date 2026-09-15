#!/usr/bin/env bash
# StartWords English - stop script (Linux)
# Stops the server started by start.sh (via PID file), with a port-based fallback.
set -euo pipefail
cd "$(dirname "$0")"

PORT=3000
PID_FILE=".server.pid"
STOPPED=0

# 1. Try PID file first
if [ -f "$PID_FILE" ]; then
    PID="$(cat "$PID_FILE")"
    if kill -0 "$PID" 2>/dev/null; then
        echo "Stopping server (PID $PID)..."
        kill "$PID" 2>/dev/null || true
        # wait up to 5s for graceful exit
        for _ in 1 2 3 4 5; do
            kill -0 "$PID" 2>/dev/null || break
            sleep 1
        done
        # force kill if still alive
        if kill -0 "$PID" 2>/dev/null; then
            echo "Process still alive, force killing..."
            kill -9 "$PID" 2>/dev/null || true
        fi
        echo "Server stopped."
        STOPPED=1
    else
        echo "PID file exists but process $PID is not running, cleaning up."
        STOPPED=1
    fi
    rm -f "$PID_FILE"
fi

# 2. Fallback: find listener on port via fuser or lsof
if [ "$STOPPED" -eq 0 ]; then
    echo "No PID file, checking port $PORT..."
    if command -v fuser >/dev/null 2>&1; then
        PIDS="$(fuser -n tcp "$PORT" 2>/dev/null || true)"
        if [ -n "$PIDS" ]; then
            for PID in $PIDS; do
                echo "Killing process on port $PORT (PID $PID)..."
                kill "$PID" 2>/dev/null || kill -9 "$PID" 2>/dev/null || true
            done
            echo "Server stopped."
            STOPPED=1
        fi
    elif command -v lsof >/dev/null 2>&1; then
        PIDS="$(lsof -t -i :"$PORT" -s TCP:LISTEN 2>/dev/null || true)"
        if [ -n "$PIDS" ]; then
            for PID in $PIDS; do
                echo "Killing process on port $PORT (PID $PID)..."
                kill "$PID" 2>/dev/null || kill -9 "$PID" 2>/dev/null || true
            done
            echo "Server stopped."
            STOPPED=1
        fi
    fi
fi

if [ "$STOPPED" -eq 0 ]; then
    echo "No running server found (no PID file, port $PORT not in use)."
fi
