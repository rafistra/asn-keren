#!/bin/sh
# Backup basis data harian pukul 01.30 WITA dengan retensi 14 hari (NFR-004).
set -eu
mkdir -p /backup
while true; do
  sekarang=$(date +%s)
  besok=$(date -d "tomorrow 01:30" +%s 2>/dev/null || echo $((sekarang + 86400)))
  hari_ini=$(date -d "today 01:30" +%s 2>/dev/null || echo 0)
  if [ "$hari_ini" -gt "$sekarang" ]; then target=$hari_ini; else target=$besok; fi
  sleep $((target - sekarang))
  berkas="/backup/asnkeren-$(date +%Y%m%d-%H%M).sql.gz"
  if pg_dump --no-owner --format=plain | gzip -9 > "$berkas.tmp"; then
    mv "$berkas.tmp" "$berkas"
    echo "[backup] $(date -Iseconds) tersimpan $berkas"
  else
    rm -f "$berkas.tmp"
    echo "[backup] $(date -Iseconds) GAGAL" >&2
  fi
  find /backup -name 'asnkeren-*.sql.gz' -mtime +"${RETENSI_HARI:-14}" -delete
done
