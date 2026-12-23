"""Optional, explicitly invoked offline asset generator. Never shipped to players."""
from pathlib import Path
import json, os, sys, subprocess, urllib.request, urllib.error, wave
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'work'/'voice'
OUT.mkdir(parents=True,exist_ok=True)
DIRECTION=('You are the foreman of a longshore crew at the Port of Oakland. Calm, friendly, '
 'slightly gravelly, seasoned East Bay voice, natural conversational American English. '
 'Speaking into a handheld radio to your crane operator. Unhurried, short and clear, understated. '
 'A single clean, dry studio take. No filtering, no radio effects, music or background noise.')
MODEL='gpt-4o-mini-tts'
VOICE='ash'
SIGNALMAN=('You are an experienced dock signalman on the waterside lashing platform at the Port of Oakland. '
 'A clear, low American voice, steady, practical, a little rough. Give one very short crane instruction on a handheld radio. '
 'A brisk, natural work cadence. Start immediately. Say only the exact words supplied once. '
 'No background sound, no effects, no processing, clean dry studio speech.')
SIGNALS={'side','toward','away','toward1','toward2','toward3','away1','away2','away3','holdIt',
         'downSlow','down3','down2','down1','easyDown','stopNow','on','again'}
def produce(key,text):
    assert key.replace('_','').isalnum()
    dest=OUT/(key+'.wav')
    ledger=OUT/'takes.jsonl'
    if dest.exists(): return
    # Never retry silently, and count attempted calls before doing any networking.
    n=len(ledger.read_text().splitlines()) if ledger.exists() else 0
    # Hard limit on total attempts so a bug can't loop on the API.
    if n>=96 or len(text)>110: raise SystemExit('Recording attempt limit reached')
    addition=' With a trace of nerves about the expensive boat, but keeping your operator steady.' if key.startswith('yacht') else ''
    cue=key.rsplit('_',1)[0]
    if cue=='alarm': addition=' URGENT! A dangerous swing. Break your usual calm, raise your voice sharply, warn the operator in genuine alarm.'
    if cue=='stopNow': addition=' Cut in firmly and urgently to stop a moving load.'
    if cue=='bind': addition=' Lift instructions. Firm and clear, no panic.'
    direction=(SIGNALMAN if cue in SIGNALS else DIRECTION)+addition
    assert len((direction+text).encode())<1000
    args=dict(model=MODEL,voice='onyx' if cue in SIGNALS else VOICE,input=text,instructions=direction,response_format='wav')
    with ledger.open('a') as f:f.write(json.dumps(dict(id=key,**args))+'\n')
    req=urllib.request.Request('https://api.openai.com/v1/audio/speech',data=json.dumps(args).encode(),
      headers={'Authorization':'Bearer '+os.environ['OPENAI_API_KEY'],'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=70) as res:
            audio=res.read()
    except urllib.error.HTTPError as e:
        try: err=json.loads(e.read())['error']
        except Exception: err={}
        raise SystemExit(f'HTTP {e.code}: {err.get("code")} {err.get("type")}')
    if audio[:4]!=b'RIFF' or len(audio)<3000:raise SystemExit('Unexpected voice response')
    dest.write_bytes(audio)
    print(key,round(len(audio)/48000,2),'s',flush=True)
if __name__=='__main__':
    if '--record' not in sys.argv: raise SystemExit('Requires --record and one line id, or --record all')
    lines=json.loads((ROOT/'src'/'radio-lines.json').read_text())
    for cue,variants in lines.items():
        for idx,txt in enumerate(variants):
            key=cue+'_'+str(idx)
            if key in sys.argv or 'all' in sys.argv:produce(key,txt)
