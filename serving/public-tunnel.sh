#!/bin/bash
# Keeps a localtunnel to the /v1-only 9Router proxy (port 20131) alive on a
# fixed subdomain. loca.lt assigns a random URL when the subdomain is still
# held by an expired connection, so we retry until our name is granted.
# Managed by launchd (com.local.9router.public-tunnel); KeepAlive restarts us.

SUBDOMAIN="9router-yomac-v1-20261119-7c3f2a"
PORT=20131
LOG=/tmp/9router-public-tunnel.log
export PATH=/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin

while true; do
  npx -y localtunnel --port "$PORT" --local-host 127.0.0.1 --subdomain "$SUBDOMAIN" > "$LOG" 2>&1 &
  pid=$!
  # npx startup under launchd can take well over 10s;
  # 25s avoids killing a healthy client that is still resolving/starting.
  sleep 25
  if grep -q "${SUBDOMAIN}.loca.lt" "$LOG"; then
    echo "$(date): claimed https://${SUBDOMAIN}.loca.lt" >> "$LOG"
    # The client can stay alive while the edge returns 502 or stops resolving.
    # 401 is the healthy unauthenticated response from 9Router; 200 is also
    # healthy if remote auth is relaxed. Anything else means restart.
    fails=0
    while kill -0 "$pid" 2>/dev/null; do
      sleep 60
      code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 \
        "https://${SUBDOMAIN}.loca.lt/v1/models" 2>/dev/null || echo 000)
      case "$code" in
        200|401) fails=0 ;;
        *)
          fails=$((fails + 1))
          echo "$(date): public health $code ($fails/2)" >> "$LOG"
          [ "$fails" -lt 2 ] && continue
          echo "$(date): restarting tunnel after $fails failed checks" >> "$LOG"
          kill "$pid" 2>/dev/null
          wait "$pid" 2>/dev/null
          break
          ;;
      esac
    done
    wait "$pid" 2>/dev/null
    echo "$(date): tunnel process exited, restarting" >> "$LOG"
    sleep 5
  else
    kill "$pid" 2>/dev/null
    wait "$pid" 2>/dev/null
    echo "$(date): subdomain held, retrying in 30s" >> "$LOG"
    sleep 30
  fi
done
