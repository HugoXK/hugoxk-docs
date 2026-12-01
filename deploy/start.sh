#!/bin/bash
set -u
cd /home/xuke/work/hugoxk-docs
PIDFILE=/home/xuke/work/docs-web.pid
LOGFILE=/home/xuke/work/logs/docs-web.log
mkdir -p /home/xuke/work/logs
if [ -f "$PIDFILE" ]; then
  old=$(cat "$PIDFILE")
  kill "$old" 2>/dev/null || true
  sleep 1
fi
nohup python3 deploy/docs-web.py >>"$LOGFILE" 2>&1 &
echo $! >"$PIDFILE"
sleep 1
curl -fsS --max-time 5 -H 'Host: docs.janus.hugoxk.online' http://127.0.0.1:8820/ >/dev/null && echo "docs-web ok pid=$(cat $PIDFILE)"
