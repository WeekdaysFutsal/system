# 어두운 스킨(텔레텍스트 tt · 테라스니트 tk · 애시드라인 aw · 레이더허브 tm · 크롬플래시 cr):
# 나이트 피치(th-np) 색 규칙의 포인트(아쿠아·바이올렛)와 네이비 바탕을 각 테마 색으로 바꿔 생성 (gen-variants.py의 변환 함수를 그대로 씀)
# 사용: PYTHONUTF8=1 python scripts/gen-dark.py  → src/styles/theme-dark.gen.css (나이트 피치를 고친 뒤 다시 실행)
# 바탕 · 카드 · 메뉴 모양은 scripts/gen-skins.mjs (theme-skins.gen.css)
import os, colorsys
_src = open(os.path.join(os.path.dirname(__file__), 'gen-variants.py'), encoding='utf-8').read()
exec(_src[:_src.index('for cls, fn, mp in')])
def hx(h): h = h.lstrip('#'); return int(h[0:2],16), int(h[2:4],16), int(h[4:6],16)
# (클래스, 포인트 글씨, 포인트 바탕(진한 칸), 포인트 바탕(옅은 칸), 바탕 색상(도), 바탕 채도, 밝기 배율)
TH = [('th-tt', '#00E5FF', '#007C8A', '#0E5A66', 205, .22, .78),
      ('th-tk', '#E8B948', '#8F6512', '#6E5418', 155, .5, .95),
      ('th-aw', '#C8FF00', '#4D6600', '#3E5200', 75, .25, .62),
      ('th-tm', '#FF8A50', '#C2410C', '#8A3A18', 205, .15, .85),
      ('th-cr', '#7DD3FC', '#0369A1', '#1E4E6E', 222, .1, .95)]
def mk(T, F, F2, BH, BS, BK):
    def mapc(c, prop, sel):
        r,g,b,a = parse(c); h,l,s = colorsys.rgb_to_hls(r/255,g/255,b/255); H = h*360
        if s >= .25 and (160 <= H <= 200 or 245 <= H <= 262) and .2 < l < .9:
            return fmt(*hx(T if isText(prop) else (F if l < .6 else F2)), a)
        if (190 <= H <= 260 or 80 <= H <= 175) and l < .32 and s >= .08:
            return hls2(BH/360, max(.02, l * BK), BS, a)
        return c
    return mapc
res = ['/* 자동 생성: scripts/gen-dark.py — 직접 고치지 말고 생성기를 고쳐 다시 실행 */']
for cls, T, F, F2, BH, BS, BK in TH:
    res += gen(cls + '.th-sk', mk(T, F, F2, BH, BS, BK), FILES_ALL, FILES_SC)
open(os.path.join(D, 'theme-dark.gen.css'), 'w', encoding='utf-8', newline='\n').write('\n'.join(res) + '\n'); print('theme-dark.gen.css', len(res), 'rules')
