#!/usr/bin/env python3
"""Her video için GERÇEK ENSTRÜMANLARLA özgün fon müziği besteler (Lemo-Opuscar sampler, yalnızca CC0 örnekler).

Kullanım:
  python3 muzik.py --sure 38 --ruh oyuncu --cikti work/muzik.wav [--bpm 112] [--ton D] [--tohum 7]
  python3 muzik.py --liste          # ruh hâllerini göster

Ruh hâlleri (her biri farklı enstrüman takımı ve ritim):
  oyuncu   marimba arpej, pizzicato çello, glockenspiel, el çırpma          (komik/neşeli gündelik konular)
  merak    pizzicato keman, staccato klarnet, vibrafon                      (soru/gizem açılışı)
  macera   korno, yaylılar, timpani, trampet                                (büyük yapı, uzay, doğa olayları)
  lofi     pianino, elektrik bas, cajon/hihat, vibrafon                     (sakin bilgi, gece, uyku)
  bilim    arp arpejleri, uzun kemanlar, el çanları                         (vücut, bilim, keşif)
  komik    tuba-fagot "um-pa", ksilofon, tahta blok                         (absürt durumlar)
  sakin    kalimba, naylon gitar, shaker                                    (doğa, hayvanlar)
  gerilim  tremolo keman, pizzicato kontrbas, timpani, tom                  (tehlike, "ya ... olsaydı" felaketi)
  anadolu  naylon gitar, def, klarnet (hicaz dizisi)                        (Türk mutfağı, mahalle, kahvehane)
  caz      pianino, caz bas, alto saksafon, swing hihat                     (şehir, iş, kafe)
  ukulele  ukulele, glockenspiel, el çırpma, bas                            (yaz, tatil, hafif konular)
  pop      elektrik gitar, elektrik bas, el çırpma, hihat, glockenspiel     (teknoloji, telefon, hızlı tempo)

Aynı ruh + farklı --tohum/--ton farklı melodi ve akor dizisi verir: her videoda tohum değiştir.
Çıktı 48 kHz stereo WAV, sonu yumuşak biter; video sesine eklemek için: muzik_ekle.py
İlk kullanımda gereken örnek paketleri GitHub'dan iner (~0,5-1 GB, bir kez). Kütüphane yolu: LEMO (varsayılan ~/lemo-opuscar).
"""
import argparse, os, sys

LIB = os.path.expanduser(os.environ.get("LEMO", "~/lemo-opuscar"))
sys.path.insert(0, LIB)

NOTA = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
MAJ = [0, 2, 4, 5, 7, 9, 11]; MIN = [0, 2, 3, 5, 7, 8, 10]; HICAZ = [0, 1, 4, 5, 7, 8, 10]

RUHLAR = {
    # dizi, bpm aralığı, akor dizileri (derece, 0 tabanlı), parçalar
    "oyuncu": dict(dizi=MAJ, bpm=(108, 124), prog=[[0, 5, 3, 4], [0, 3, 4, 3], [0, 4, 5, 3]],
                   bas=("cellos_pizz", "kok8"), akor=None, ezgi=("marimba", "arpej8"), parilti=("glockenspiel", 2), vurmali="claps24"),
    "merak": dict(dizi=MIN, bpm=(92, 106), prog=[[0, 5, 2, 6], [0, 3, 5, 4]],
                  bas=("violas_pizz", "kok4"), akor=("vibraphone", "uzun"), ezgi=("clarinet_stac", "motif"), parilti=("violins_pizz", 1), vurmali=None),
    "macera": dict(dizi=MAJ, bpm=(100, 116), prog=[[0, 4, 5, 3], [5, 3, 0, 4]],
                   bas=("contrabass", "kok2"), akor=("violins", "uzun"), ezgi=("horn", "motif"), parilti=("glockenspiel", 1), vurmali="marş"),
    "lofi": dict(dizi=MAJ, bpm=(76, 88), prog=[[1, 4, 0, 5], [3, 2, 1, 4]],
                 bas=("electric_bass", "kok4"), akor=("upright", "vurus"), ezgi=("vibraphone", "seyrek"), parilti=None, vurmali="lofi"),
    "bilim": dict(dizi=MAJ, bpm=(88, 100), prog=[[0, 4, 5, 3], [0, 2, 3, 4]],
                  bas=("cellos", "kok2"), akor=("violins", "uzun"), ezgi=("harp", "arpej8"), parilti=("hand_chimes", 1), vurmali=None),
    "komik": dict(dizi=MAJ, bpm=(112, 128), prog=[[0, 4, 0, 4], [0, 3, 4, 0]],
                  bas=("tuba_stac", "umpa"), akor=("bassoon_stac", "umpa_ust"), ezgi=("xylophone", "motif"), parilti=None, vurmali="blok"),
    "sakin": dict(dizi=MAJ, bpm=(80, 92), prog=[[0, 3, 0, 4], [0, 5, 3, 4]],
                  bas=("guitar_nylon", "kok2"), akor=None, ezgi=("kalimba", "arpej8"), parilti=None, vurmali="shaker"),
    "gerilim": dict(dizi=MIN, bpm=(96, 112), prog=[[0, 5, 0, 4], [0, 0, 5, 4]],
                    bas=("contrabass_pizz", "kok8"), akor=("violins_trem", "uzun"), ezgi=("cellos_spic", "seyrek"), parilti=None, vurmali="gerilim"),
    "anadolu": dict(dizi=HICAZ, bpm=(96, 112), prog=[[0, 6, 0, 3], [0, 3, 6, 0]],
                    bas=("guitar_nylon", "kok4"), akor=None, ezgi=("clarinet", "motif"), parilti=None, vurmali="def"),
    "caz": dict(dizi=MAJ, bpm=(100, 116), prog=[[1, 4, 0, 5], [0, 5, 1, 4]],
                bas=("jazz_bass", "yuruyen"), akor=("upright", "vurus"), ezgi=("alto_sax", "seyrek"), parilti=None, vurmali="swing"),
    "ukulele": dict(dizi=MAJ, bpm=(104, 120), prog=[[0, 4, 5, 3], [0, 3, 0, 4]],
                    bas=("electric_bass", "kok4"), akor=("ukulele", "tingir"), ezgi=("glockenspiel", "seyrek"), parilti=None, vurmali="claps24"),
    "pop": dict(dizi=MAJ, bpm=(112, 128), prog=[[0, 4, 5, 3], [5, 3, 0, 4]],
                bas=("electric_bass", "kok8"), akor=("electric_guitar", "tingir"), ezgi=("glockenspiel", "arpej8"), parilti=None, vurmali="pop"),
}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--sure", type=float); ap.add_argument("--ruh", default="oyuncu"); ap.add_argument("--cikti")
    ap.add_argument("--bpm", type=float); ap.add_argument("--ton"); ap.add_argument("--tohum", type=int, default=1)
    ap.add_argument("--liste", action="store_true")
    a = ap.parse_args()
    if a.liste:
        print(__doc__.split("Ruh hâlleri")[1].split("Aynı ruh")[0]); return
    if not (a.sure and a.cikti): ap.error("--sure ve --cikti gerekli")
    import random
    import numpy as np, soundfile as sf
    from core.audio import sampler as S
    from core.audio.sfx import SR
    R = RUHLAR[a.ruh]; rnd = random.Random(a.tohum); S.seed(a.tohum)
    bpm = a.bpm or rnd.randint(*R["bpm"]); b = 60.0 / bpm; bar = 4 * b
    kok = NOTA.index(a.ton) if a.ton in NOTA else rnd.randrange(12)
    dizi = R["dizi"]; prog = rnd.choice(R["prog"])

    def perde(derece, oktav):
        o, d = divmod(derece, len(dizi)); return 12 * (oktav + 1 + o) + kok + dizi[d]

    def akor(derece, oktav):
        return [perde(derece, oktav), perde(derece + 2, oktav), perde(derece + 4, oktav)]

    ev = []
    def nota(t, inst, m, dur, vel, pan, g=1.0):
        if t < a.sure + 0.5: ev.append((t, inst, float(m), dur, vel, pan, g))
    def vur(t, inst, var, vel, pan=0.0, g=1.0):
        if t < a.sure + 0.5: ev.append((t, inst, var, None, vel, pan, g))

    nbar = int(a.sure / bar) + 1
    motif = [rnd.choice([0, 2, 4, 7, 4, 2]) for _ in range(8)]          # bu videoya özel kısa ezgi
    ritim = [i for i in range(8) if rnd.random() < 0.6] or [0, 3, 6]
    for i in range(nbar):
        t0 = i * bar; d = prog[i % len(prog)]; ch = akor(d, 3); son_bar = i == nbar - 1
        giris = i == 0                                                    # ilk ölçü hafif (sadece bas + ezgi)
        # bas
        inst, tip = R["bas"]; kb = perde(d, 2)
        if tip == "kok8":
            for k in range(8): nota(t0 + k * b / 2, inst, kb + (12 if k % 4 == 3 else 0), b / 2, .55 + .1 * (k % 2), -.2)
        elif tip == "kok4":
            for k in range(4): nota(t0 + k * b, inst, kb, b * .9, .6, -.2)
        elif tip == "kok2":
            nota(t0, inst, kb, bar / 2, .55, -.15); nota(t0 + bar / 2, inst, perde(d + 4, 2), bar / 2, .5, -.15)
        elif tip == "umpa":
            for k in (0, 2): nota(t0 + k * b, inst, kb if k == 0 else perde(d + 4, 1), b * .6, .7, -.25)
        elif tip == "yuruyen":
            for k, st in enumerate([0, 2, 4, 5]): nota(t0 + k * b, inst, perde(d + st, 2), b * .9, .6, -.2)
        # akor
        if R["akor"] and not giris:
            inst, tip = R["akor"]
            if tip == "uzun":
                for m in ch: nota(t0, inst, m + 12, bar * 1.02, .4, .2, .7)
            elif tip == "vurus":
                for k in (0, 1.5, 2.5): [nota(t0 + k * b, inst, m + 12, b * .9, .45, .1, .8) for m in ch]
            elif tip == "umpa_ust":
                for k in (1, 3): [nota(t0 + k * b, inst, m + 12, b * .45, .55, .25, .7) for m in ch]
            elif tip == "tingir":
                for k in range(8):
                    if k in (0, 2, 3, 5, 6): [nota(t0 + k * b / 2 + j * .012, inst, m + 12, b / 2, .5 + .1 * (k == 0), .25, .8) for j, m in enumerate(ch)]
        # ezgi
        inst, tip = R["ezgi"]
        if tip == "arpej8":
            for k in range(8): nota(t0 + k * b / 2, inst, ch[k % 3] + 24 + (12 if k == 7 else 0), b / 2, .5 + .12 * (k % 2), .3, .9)
        elif tip == "motif" and i % 2 == 0:
            for k in ritim: nota(t0 + k * b / 2, inst, perde(d + motif[k], 4), b / 2 * 1.4, .55, .25)
        elif tip == "seyrek" and not giris:
            for k in sorted(rnd.sample(range(8), 3)): nota(t0 + k * b / 2, inst, perde(d + rnd.choice([0, 2, 4]), 4), b, .45, .3, .8)
        if R["parilti"] and i % 2 == 1:
            inst, sik = R["parilti"]
            for k in range(sik): nota(t0 + bar - b / 2 * (k + 1), inst, ch[2] + 36 - 12 * k, b, .4, .4, .6)
        # vurmalı
        v = R["vurmali"]
        if v and not giris:
            for k in range(8):
                tt = t0 + k * b / 2
                if v == "claps24" and k in (2, 6): vur(tt, "claps", None, .45, 0, .7)
                if v == "claps24" and k % 2 == 0: vur(tt, "shaker", None, .25, .3, .5)
                if v == "marş":
                    if k in (0, 4): vur(tt, "bass_drum", None, .6, 0, .8)
                    if k in (2, 6) or (k == 7 and i % 2): vur(tt, "snare", None, .45, .1, .6)
                if v == "lofi":
                    if k in (0, 5): vur(tt, "cajon", None, .55, 0, .9)
                    if k in (2, 6): vur(tt, "snare2", None, .3, .1, .5)
                    vur(tt, "hihat", None, .18 + .1 * (k % 2), .25, .45)
                if v == "blok" and k % 2 == 1: vur(tt, "woodblock", None, .45, .3, .6)
                if v == "shaker": vur(tt, "shaker", None, .2 + .12 * (k % 2), .3, .5)
                if v == "gerilim" and k in (0, 3, 6): vur(tt, "toms", None, .5, -.1, .7)
                if v == "def": vur(tt, "frame_drum", None, (.6 if k in (0, 3, 6) else .22), 0, .8)
                if v == "swing" and k % 2 == 0: vur(tt, "hihat", None, .3, .3, .5); vur(tt + b / 3, "hihat", None, .15, .3, .4)
                if v == "pop":
                    if k in (0, 4): vur(tt, "bass_drum", None, .6, 0, .8)
                    if k in (2, 6): vur(tt, "claps", None, .5, 0, .7)
                    vur(tt, "hihat", None, .22, .25, .5)
            if v == "gerilim" and i % 2 == 0: nota(t0, "timpani", perde(d, 2), bar / 2, .55, 0, .8)
            if v == "marş" and i % 4 == 0: vur(t0, "crash", None, .35, .2, .5)
    # bitiş: son akor + zil
    tend = max(0.0, a.sure - 1.6); d0 = prog[0]
    for m in akor(d0, 3): nota(tend, R["ezgi"][0], m + 12, 1.5, .5, .2, .8)
    nota(tend, R["bas"][0], perde(d0, 2), 1.5, .6, -.2)
    vur(tend, "triangle" if a.ruh not in ("gerilim", "macera") else "sus_cymbal", None, .4, .3, .6)

    clean = [e for e in ev if not (isinstance(e[2], float) and (e[2] < 24 or e[2] > 108))]
    mix = S.render(clean, dur=a.sure + 0.6)
    mix = S.room(mix, size=.35, mix=.14)
    n = int(a.sure * SR); mix = mix[:n]
    f = int(1.0 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; g = int(.05 * SR); mix[:g] *= np.linspace(0, 1, g)[:, None]
    try:   # bütün ruh hâlleri aynı seviyede çıksın: -20 LUFS (videoya eklerken muzik_ekle.py kısar)
        import pyloudnorm as pyln
        L = pyln.Meter(SR).integrated_loudness(mix)
        if np.isfinite(L): mix = mix * (10 ** ((-20 - L) / 20))
        pk = np.abs(mix).max()
        if pk > 0.89: mix = mix * (0.89 / pk)
    except ImportError:
        pass
    os.makedirs(os.path.dirname(os.path.abspath(a.cikti)), exist_ok=True)
    sf.write(a.cikti, mix.astype(np.float32), SR)
    used = sorted({e[1] for e in clean})
    print(f"{a.cikti}: {a.ruh}, {NOTA[kok]} {'majör' if dizi is MAJ else ('hicaz' if dizi is HICAZ else 'minör')}, {bpm:.0f} bpm, {a.sure:.1f} sn, tohum {a.tohum}")
    print("enstrümanlar: " + ", ".join(used) + "  (hepsi CC0, künye gerekmez)")


if __name__ == "__main__":
    main()
