"""Cut the sword-clash kit (music-kit/blades/) from the CC0 recordings.

Source: Still North Media "Medieval sound effects - Weapon impacts" (Ben Jaszczak & Brian Nelson, CC0) and, for the quiet ring
layer only, "Fantasy Weapons and Apparel SFX Library" by Vehicle (CC0). Both mirrored at github.com/zuujis-cc0
(opengameart-sound-effect-8 and -11). No credit needed.
Usage: python3 scripts/make_blade_kit.py <folder with _selected_takes/ and vehicle_sword_knife_clash/>
Each file: 44.1 kHz mono, its loudest sample (the blades touching) at "hit" seconds; nothing audible before it (no swoosh).
"""
import glob, json, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfiltfilt

SRC, OUT, SR = sys.argv[1], "music-kit/blades", 44100
SETS = {
    "katana": {"heavy": ["sabre_katana_12.290", "norse_sword_katana_13.864", "norse_sword_katana_22.082", "sabre_katana_00.465", "sabre_katana_02.653", "sabre_katana_01.253", "sabre_katana_13.152"],
               "medium": ["sabre_katana_04.258", "sabre_katana_06.527", "norse_sword_katana_07.091", "sabre_katana_05.745", "sabre_katana_09.498", "sabre_katana_10.295"],
               "light": ["sabre_katana_01.828", "dagger_katana_01.348", "dagger_katana_03.422"]},
    "gladius": {"heavy": ["seax_norse_sword_01.383", "seax_norse_sword_06.049", "seax_norse_sword_01.885", "sabre_norse_sword_12.463", "seax_katana_00.129", "dagger_norse_sword_00.501"],
                "medium": ["seax_katana_07.480", "sabre_norse_sword_13.393", "dagger_norse_sword_04.420", "seax_katana_06.541", "seax_katana_07.044", "seax_norse_sword_02.493"],
                "light": ["seax_norse_sword_08.522", "dagger_norse_sword_01.519", "seax_katana_01.688"]},
}
os.makedirs(OUT, exist_ok=True)
kit = {}


def save(name, y, sr, tail):
    y = y.mean(1) if y.ndim > 1 else y
    y = resample_poly(y, 147, 160) if sr == 48000 else y
    y = sosfiltfilt(butter(2, 180, "high", fs=SR, output="sos"), y)
    h = int(np.argmax(np.abs(y)))
    a = max(0, h - int(0.006 * SR))
    y = y[a:h + int(tail * SR)]
    h -= a
    y[:int(0.001 * SR)] *= np.linspace(0, 1, int(0.001 * SR))
    f = int(min(0.08 * SR, len(y) / 4))
    y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    y *= 0.9 / np.abs(y).max()
    sf.write(f"{OUT}/{name}.flac", y, SR, subtype="PCM_24")
    e = np.abs(y[h:])
    crest = 20 * np.log10(0.9 / np.sqrt((y[h:h + int(0.06 * SR)] ** 2).mean()))
    return {"file": f"{name}.flac", "hit": h / SR, "len": round(len(y) / SR, 3), "crest": round(float(crest), 1)}


for s, groups in SETS.items():
    kit[s] = {}
    for g, names in groups.items():
        kit[s][g] = []
        for n in names:
            y, sr = sf.read(f"{SRC}/_selected_takes/{n}.wav")
            kit[s][g].append(save(f"{s}_{n}", y, sr, 0.5))
kit["ring"] = []
for n in ("01", "02", "03", "05"):
    f = glob.glob(f"{SRC}/vehicle_sword_knife_clash/**/*{n}.wav", recursive=True)[0]
    y, sr = sf.read(f)
    kit["ring"].append(save(f"ring_{n}", y, sr, 1.4))
json.dump(kit, open(f"{OUT}/blades.json", "w"), indent=1)
print({k: ({g: len(x) for g, x in v.items()} if isinstance(v, dict) else len(v)) for k, v in kit.items()})
print(json.dumps(kit["katana"]["heavy"][:3]), json.dumps(kit["ring"][:4]))
