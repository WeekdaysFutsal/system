# 전술판(th-nb) 테마: 나이트 피치(th-np) 색 규칙을 칠판 색으로 바꿔 생성 (gen-variants.py의 변환 함수를 그대로 씀)
# (Windows에서는 PYTHONUTF8=1 python scripts/gen-nb.py 로 실행)
# 사용: python scripts/gen-nb.py  → src/styles/theme-nb.gen.css (나이트 피치를 고친 뒤 다시 실행)
import os, colorsys
_src = open(os.path.join(os.path.dirname(__file__), 'gen-variants.py'), encoding='utf-8').read()
exec(_src[:_src.index('for cls, fn, mp in')])
def mapB(c, prop, sel):
    r,g,b,a = parse(c); h,l,s = colorsys.rgb_to_hls(r/255,g/255,b/255); H = h*360
    if s >= .25 and (160 <= H <= 200 or 245 <= H <= 262) and .2 < l < .9:   # 포인트(아쿠아 · 바이올렛) → 분필 노랑(글씨) · 분필 파랑(바탕)
        if isText(prop): return hls2(52/360, .72, .86, a)
        return hls2(210/360, .5 if l < .6 else .64, .42, a)
    if (190 <= H <= 260 or 80 <= H <= 175) and l < .32 and s >= .08:        # 네이비 · 짙은 초록 바탕 → 칠판 회색
        return hls2(205/360, min(.3, l * .9 + .07), .08, a)
    return c
res = ['/* 자동 생성: scripts/gen-nb.py — 직접 고치지 말고 theme-nb.css에 덧붙여요 */'] + gen('th-nb', mapB, FILES_ALL, FILES_SC)
open(os.path.join(D, 'theme-nb.gen.css'), 'w', encoding='utf-8', newline='\n').write('\n'.join(res) + '\n'); print('theme-nb.gen.css', len(res), 'rules')
