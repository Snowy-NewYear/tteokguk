# 음악 파일(mp3) 자체의 크기를 줄인다. 사용: python quiet_mp3.py 원본.mp3 결과.mp3 줄일칸수
# 한 칸 = 1.5dB (7칸이면 약 0.3배). 다시 압축하지 않고 조각마다 적힌 크기 값만 고쳐서 음질이 그대로다
# 아이폰은 코드로 정한 음악 크기(volume)를 무시하고 최대로 틀기 때문에 파일을 작게 만든다
import sys
RATE={3:[44100,48000,32000],2:[22050,24000,16000],0:[11025,12000,8000]}                   # 3 = MPEG1, 2 = MPEG2, 0 = MPEG2.5
KBPS={True:[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],False:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160]}
def quiet(src,steps):
    b=bytearray(src); i=0; frames=0; low=255
    if b[:3]==b'ID3': i=10+(b[6]<<21|b[7]<<14|b[8]<<7|b[9])                                # 곡 정보 건너뛰기
    while i+4<=len(b):
        if b[i]!=255 or b[i+1]&0xE0!=0xE0: break
        ver,layer,nocrc=b[i+1]>>3&3,b[i+1]>>1&3,b[i+1]&1; assert ver!=1 and layer==1 and nocrc,'다룰 수 없는 mp3'
        one=ver==3; mono=b[i+3]>>6==3; ch=1 if mono else 2; br=b[i+2]>>4; sr=b[i+2]>>2&3; assert 0<br<15 and sr<3
        size=(144 if one else 72)*KBPS[one][br]*1000//RATE[ver][sr]+(b[i+2]>>1&1); side=i+4; n=(17 if mono else 32) if one else (9 if mono else 17)
        if side+n>len(b): break
        if b[side+n:side+n+4] not in (b'Xing',b'Info'):
            bit=((9+(5 if mono else 3)+4*ch) if one else (8+(1 if mono else 2)))             # 크기 값이 처음 나오는 자리
            for g in range((2 if one else 1)*ch):
                p=side*8+bit+g*(59 if one else 63)+21; k=p>>3; s=8-(p&7); v=b[k]<<8|(b[k+1] if k+1<len(b) else 0); old=v>>s&255
                if old: low=min(low,old); v=v&~(255<<s)|max(0,old-steps)<<s; b[k]=v>>8; b[k+1]=v&255
        frames+=1; i+=size
    return bytes(b),frames,low,len(b)-i
if __name__=='__main__':
    out,frames,low,left=quiet(open(sys.argv[1],'rb').read(),int(sys.argv[3])); open(sys.argv[2],'wb').write(out); print(f'조각 {frames}개, 가장 작은 값 {low}, 남은 바이트 {left}')
