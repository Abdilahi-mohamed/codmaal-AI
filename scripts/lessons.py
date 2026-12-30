from pathlib import Path
import sys, torch
root = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root / "backend/src/modules/ai"))
sys.argv.append(str(root / "backend/.voice-runtime/tts/facebook/mms-tts-som"))
from synthesize import synthesize, pronounce, join_wav
torch.manual_seed(23)
torch.set_num_threads(4)
folder = root / "frontend/src/modules/lessons"
folder.mkdir(exist_ok=True)
groups = [
("Shaqallo","A E I O U AA EE II OO UU","a e i o u aa ee ii oo uu"),
("Shibbanayaal","B T J X KH D R S SH DH C G F Q K L M N W H Y","ba ta ja xa kha da ra sa sha dha ca ga fa qa ka la ma na wa ha ya"),
("Isku xidh","Ba Be Bi Bo Bu Bad Bar Bari Bariis","ba be bi bo bu bad bar bari bariis"),
("Sheeko",None,None)]
examples = [
    "ari eray il orod ukun aabe eey iib ood uumi".split(),
    "bariis timir jaranjaro xarig khudaar daruur roob sac shan dhagax caano guri faras qalin kalluun libaax moos nacnac waraabe hilib yaxaas".split(),
]
with (folder / "clips.js").open("w", encoding="utf8") as f:
    print("export const groups = [",file=f)
    for i,(title,labels,sounds) in enumerate(groups):
        print("{title:'"+title+"',items:[",file=f)
        story=["Aamina waxay furtay dukaan.","Waxay iibisay shan kiish oo bariis ah.","Kiishkiiba waa shan doollar.","Waxay heshay shan iyo labaatan doollar."]
        for j,(label,sound) in enumerate(zip(labels.split(), sounds.split()) if labels else zip(story,story)):
            name=f"{i}-{j}.wav"
            if labels:
                prompt = ("Tani waa " if i == 0 else "Kani waa ") + (sound.capitalize() if i == 1 else label)
                # Single-letter clips are easily swallowed by MMS. Give the
                # sound a spoken context and reinforce it with a real word.
                if i < len(examples):
                    prompt += ", sida " + examples[i][j]
                phrase = prompt.lower().replace(",", "")
                audio = join_wav([pronounce(phrase, 0.96)], 0)
            else:
                audio, prompt = synthesize(sound), label
            (folder / name).write_bytes(audio)
            print(f"  ['{label}',require('./{name}'),'{prompt}'],",file=f)
        print("]},",file=f)
    print("]",file=f)
