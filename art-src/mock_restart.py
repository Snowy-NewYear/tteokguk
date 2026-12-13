# 시식 마지막 화면에 "마을로" 버튼을 넣은 시안. 사용: python mock_restart.py 저장할파일
import sys
from PIL import ImageDraw
import mock_taste as t
from mock_start import J
t.F=J                                                                                       # 글꼴은 게임과 같은 Jua
good=dict(broth='beef',tops=('egg','beef','seaweed','green_onion'))
im=t.scene(face='happy',say=('역시 새해엔','떡국이지 ㅎㅎ'),end=True,**good); d=ImageDraw.Draw(im)
DR=(116,46,38); CR=(255,250,236); BN=(74,44,36)
d.rounded_rectangle((1290,906,1520,1040),22,fill=DR); d.rounded_rectangle((1290,894,1520,1026),22,fill=CR); d.text((1405,960),'마을로',font=J(58),fill=BN,anchor='mm')
im.save(sys.argv[1])
