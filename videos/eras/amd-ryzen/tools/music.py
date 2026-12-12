"""雨后开门。每行依次给出和声、配器、节奏强度、动机。"""
from pathlib import Path
from runpy import run_path
play=run_path(str(Path(__file__).resolve().parents[2]/'amd-early/tools/ensemble.py'))['play']
FADE=(.4,1.8)
FORM={
    'open': ('G DF Em D C Bm Am D','rain',.46,[67,74,72,71]),
    'arrival': ('G Em C D G Bm Am D','waltz',.55,[71,69,66,62]),
    'more': ('C G Am Em F G C D','bright',.9,[67,74,72,71]),
    'pieces': ('Em Bm C D','waltz',.37,[67,71,69,66]),
    'play': ('Am Em C D Bm Em C D','bright',.86,[69,72,76,74]),
    'cache': ('G DF Em D C Bm Am D','return',.4,[71,69,66,62]),
    'am5': ('C D G Em C Am D D9','bright',1,[67,74,72,71]),
    'street': ('G DF Em D C Bm Am D','rain',.1,[67,74,72,71]),
    'credits': ('C Em D G G','return',0,[67,74,72,71]),
}
def compose(ctx):
    return play(ctx,3,72,3,FORM)
