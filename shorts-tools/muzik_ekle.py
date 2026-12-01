#!/usr/bin/env python3
"""Bitmiş videonun sesinin altına fon müziği ekler; konuşma olduğunda müzik otomatik kısılır (ducking).

Kullanım:
  python3 muzik_ekle.py <video.mp4> <muzik.wav> <cikti.mp4> [--ses voice.wav] [--seviye -17] [--kisma 8]

  --ses     seslendirme dosyası (verilirse kısma yalnızca konuşmaya göre yapılır; yoksa videonun kendi sesine göre)
  --seviye  müziğin konuşma yokkenki seviyesi, konuşmaya göre dB (varsayılan -17: konuşmanın 17 dB altı)
  --kisma   konuşma sırasında ek kısma, dB (varsayılan 8)
Sonuç -14 LUFS / -1 dBTP'ye çekilir (iki geçiş), görüntü kopyalanır (yeniden kodlanmaz).

Not: videonun kendi müziği varsa önce onu kapat (Why?: music.json "music_gain": 0; Tahsin: sound.json "music" yok),
yoksa iki müzik üst üste biner.
"""
import argparse, json, re, subprocess


def loud(path, extra=()):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, *extra, "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True)
    return json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video"); ap.add_argument("muzik"); ap.add_argument("cikti"); ap.add_argument("--ses")
    ap.add_argument("--seviye", type=float, default=-17); ap.add_argument("--kisma", type=float, default=8)
    a = ap.parse_args()
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video],
                               capture_output=True, text=True).stdout.strip())
    v = float(loud(a.video, ("-vn",))["input_i"]); m = float(loud(a.muzik)["input_i"])
    gain = (v + a.seviye) - m                                         # müzik, videonun sesinin --seviye dB altında
    key = "[2:a]" if a.ses else "[0:a]"
    ins = ["-i", a.video, "-stream_loop", "-1", "-i", a.muzik] + (["-i", a.ses] if a.ses else [])
    ratio = max(2.0, 10 ** (a.kisma / 20) * 2)
    fc = (f"[1:a]atrim=0:{dur:.3f},volume={gain:.2f}dB,afade=t=out:st={max(0, dur - 1.2):.2f}:d=1.2[m];"
          f"{key}asplit=2[k1][k2];[0:a]anull[v0];"
          f"[m][k1]sidechaincompress=threshold=0.02:ratio={ratio:.1f}:attack=40:release=350:makeup=1[md];"
          f"[v0][md]amix=inputs=2:normalize=0:duration=first[a];[k2]anullsink")
    tmp = a.cikti + ".tmp.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", tmp], check=True)
    L = loud(tmp, ("-vn",))
    af = (f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={L['input_i']}:measured_TP={L['input_tp']}:measured_LRA={L['input_lra']}:"
          f"measured_thresh={L['input_thresh']}:offset={L['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:v", "copy", "-af", af, "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-movflags", "+faststart", a.cikti], check=True)
    import os; os.remove(tmp)
    print(f"{a.cikti}: müzik {gain:+.1f} dB (konuşmanın ~{-a.seviye:.0f} dB altı, konuşurken -{a.kisma:.0f} dB daha), -14 LUFS")


if __name__ == "__main__":
    main()
