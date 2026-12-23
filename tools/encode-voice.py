"""Master dry mono takes, without changing the radio colour added in-game."""
from pathlib import Path
import json, wave, subprocess, base64, array, math
from voice import SIGNALS
ROOT=Path(__file__).resolve().parents[1]
raw=ROOT/'work'/'voice'
texts=json.loads((ROOT/'src'/'radio-lines.json').read_text())
clips={}
total=0
seconds=0
takes=[json.loads(t) for t in (raw/'takes.jsonl').read_text().splitlines()]
cost=0
rows=[]
for cue,variants in texts.items():
    audio=[]
    for index,text in enumerate(variants):
        key=cue+'_'+str(index)
        file=raw/(key+'.wav')
        take=next(d for d in reversed(takes) if d['id']==key)
        assert text==take['input']
        with wave.open(str(file),'rb') as src:
            hz=src.getframerate()
            assert src.getnchannels()==1 and hz==24000 and src.getsampwidth()==2
            samples=array.array('h',src.readframes(src.getnframes()))
        duration=len(samples)/hz
        seconds+=duration
        # Conservative estimate at 50 audio tokens/second, one input
        # token per byte, including direction, rounded up for the audio.
        cost+=12*math.ceil(duration*50)+.6*len((take['instructions']+text).encode())
        # Dry, peak-safe gain match to an active-speech RMS of -19 dBFS.
        energy=[i*i for i in samples if abs(i)>310]
        if len(energy)<1200: raise ValueError(f'{key} has too little active speech')
        rms=math.sqrt(sum(energy)/len(energy))/32768
        peak=max(abs(i) for i in samples)/32768
        gain=min(.73/peak,.11/rms,4.)
        end=next((i for i in range(len(samples)-1,0,-1) if abs(samples[i])>180),len(samples))
        # Leave the original calls unchanged. A signal must fit in a
        # single radio beat, including a short lead and tail for squelch.
        begin=0
        filters=f'volume={gain}'
        if cue in SIGNALS:
            begin=max(0,next(i for i,v in enumerate(samples) if abs(v)>270)-850)
            end-=1800
            cadence=min(1.16,max(1,(end+3600-begin)/(hz*1.55)))
            if cadence>1: filters+=f',atempo={cadence}'
        data=samples[begin:end+3600].tobytes()
        mp3=subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-threads','1','-f','s16le','-ar','24000','-ac','1','-i','pipe:0',
            '-af',filters,'-map_metadata','-1','-id3v2_version','0','-ac','1','-c:a','libmp3lame','-b:a','32k','-f','mp3','pipe:1'],
            input=data,check=True,capture_output=True).stdout
        total+=len(mp3)
        audio.append([text,base64.b64encode(mp3).decode()])
        rows.append(f'| `{key}` | {text} | {duration:.2f} | {len(mp3):,} |')
    clips[cue]=audio
assert len(rows)==len({t['id'] for t in takes})
print(len(rows),'takes,',round(seconds,3),'seconds,',total,'bytes, conservative cost',round(cost/1e6,4))
(ROOT/'src'/'voice-data.js').write_text('// Generated offline with tools/encode-voice.py\nexport const takes='+json.dumps(clips,ensure_ascii=False,separators=(',',':'))+';\n')
(raw/'table.md').write_text('| Take | Spoken caption | Source seconds | MP3 bytes |\n| --- | --- | ---: | ---: |\n'+'\n'.join(rows)+'\n')
