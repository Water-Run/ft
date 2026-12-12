"""柜台午后。每行依次给出和声、配器、节奏强度、动机。"""
from pathlib import Path
from runpy import run_path
play=run_path(str(Path(__file__).resolve().parents[2]/'amd-early/tools/ensemble.py'))['play']
FADE=(.4,1.8)
FORM={
    'open': ('F Em Dm Gs C Am Dm G','rhodes',.61, [67,74,72,71]),
    'gate': ('Am G F Gs C Em Dm G','night',.38, [64,71,69,67]),
    'numbers': ('Dm Em F G Am Em F Gs','lift',.78, [65,69,72,67]),
    'amd64': ('C Em F6 Am Dm Em F G','bridge',.39, [67,72,76,74]),
    'peak': ('F Em Dm Gs C Am Dm G','lift',1.0,[67,74,72,71]),
    'core': ('Am Em F C Dm Am F E','clock',.76,[69,76,72,71]),
    'phenom': ('Dm Am Bb F Gs Dm Bb A','dry',.43,[65,69,64,62]),
    'handoff': ('Ds Bb F6 C9','night',0,[62,69,67,65]),
    'credits': ('Bb F6 A Ds','echo',0,[62,69,67,65]),
}
def compose(ctx):
    return play(ctx,1,96,4,FORM)
