"""八路时钟。每行依次给出和声、配器、节奏强度、动机。"""
from pathlib import Path
from runpy import run_path
play=run_path(str(Path(__file__).resolve().parents[2]/'amd-early/tools/ensemble.py'))['play']
FADE=(.4,1.8)
FORM={
    'open': ('Ds Bb F C9','gears',.65,[62,69,67,65]),
    'box': ('Ds Ds Bb Bb F F C9 C9','power',.8,[69,72,74,76]),
    'render': ('Am Dm Em Am Am G F E','dry',.44,[64,71,69,67]),
    'clock': ('Dm Bb F C9 Dm Gs Bb A','power',1.0,[62,69,67,65]),
    'absence': ('Bb Dm Am F Eb Bb Dm A','night',.18,[65,69,64,62]),
    'zen': ('Em Dm F6 C9 Dm Am F G','bridge',.54,[64,67,69,72]),
    'evening': ('C G Am Em F Em Dm G','echo',.18,[67,74,72,71]),
    'credits': ('F6 Em D G G','rain',0,[67,74,72,71]),
}
def compose(ctx):
    return play(ctx,2,112,4,FORM)
