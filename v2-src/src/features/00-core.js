/* WD_FUTSAL — 신청 · 주장 · 드래프트 · 교환 · 공지 이미지 · 경기 기록 */
const CFG = window.WF_CONFIG || {};
const KEYS = ['A', 'B', 'C', 'D']; const K3 = ['A', 'B', 'C'];
const nT = s => [2, 3, 4].includes(+s?.nTeams) ? +s.nTeams : 3; // 팀 수: 기본 3팀 풀리그, 상황에 따라 2팀·4팀
const TK = s => KEYS.slice(0, nT(s)); // 이 경기의 팀
const R4 = s => Math.max(1, Math.min(3, +s?.rounds4 || 1)); // 4팀 풀리그 바퀴 수 (1바퀴 = 6경기)
const NG = s => nT(s) === 2 ? Math.max(1, Math.min(15, +s.games2 || 6)) : nT(s) === 4 ? 6 * R4(s) : Math.max(3, Math.min(15, +s.games3 || 9)); // 이 경기의 경기 수
const RR4 = [['A', 'B'], ['C', 'D'], ['A', 'C'], ['B', 'D'], ['A', 'D'], ['B', 'C']]; // 4팀 1바퀴: 한 팀이 연달아 뛰지 않는 순서
// 4팀은 구장 2면에서 동시에 진행해요: ops[0]/p0[0] = 1구장, ops[1]/p0[1] = 2구장
const nC = s => nT(s) === 4 ? 2 : 1;
const CK = (b, c) => c === 2 ? b + '2' : b;
function gameCard(s, m) { const H = team(s, m.home), A = team(s, m.away); const [a, b] = score(m); const pend = m.status === 'pending'; const w = m.status === 'done' ? (a > b ? 'h' : a < b ? 'a' : 'd') : '';
  return `<button class="gsc st-${m.status} w-${w}" data-act="open" data-id="${m.id}" aria-label="${m.n}경기 ${esc(H.name)} ${pend ? '대' : a + '대' + b} ${esc(A.name)}"><em class="gno">${gno(m.n)}${nC(s) === 2 ? ` · ${mcourt(m)}구장` : ''}${m.status === 'live' ? ' <i class="glive">LIVE</i>' : ''}</em><span class="gsc-s">${bib(H.color)}<b class="sh">${pend ? '' : a}</b><i>${pend ? 'vs' : ':'}</i><b class="sa">${pend ? '' : b}</b>${bib(A.color)}</span><small>${esc(H.name)} · ${esc(A.name)}</small></button>` }
const gno = n => `GAME ${String(n).padStart(2, '0')}`;
const mcourt = m => +m?.court === 2 ? 2 : 1;
function courtOps(s, c) { const o = s?.ops || []; return nC(s) === 2 ? (o[c - 1] && S.players[o[c - 1]] ? [o[c - 1]] : []) : o.filter(p => p && S.players[p]) }
function venueShort(s) { const one = v => { v = String(v || ''); const m = v.match(/(\d+)\s*구장/); return m ? m[1] + '구장' : v.split(/\s+/).pop().slice(0, 6) }; return nC(s) === 2 && s.venue2 ? `${one(s.venue).replace('구장', '')}·${one(s.venue2)}` : one(s.venue) }
function venueTxt(s) { return nC(s) === 2 && s.venue2 ? `${s.venue || ''} · ${s.venue2}` : s.venue }
function courtShort(s, c) { const a = (s.venue || '').split(' '), b = (s.venue2 || '').split(' '); let i = 0; while (i < a.length - 1 && i < b.length - 1 && a[i] === b[i]) i++; return ((c === 2 ? b : a).slice(i).join(' ')) || courtName(s, c) }
function courtName(s, c) { return c === 2 ? (s.venue2 || '2구장') : (s.venue || '1구장') }
function mmC(s) { if (nC(s) !== 2) return 1; if (S.mmCourt === 1 || S.mmCourt === 2) return S.mmCourt; const i = (s.ops || []).indexOf(myPid()); return i === 1 ? 2 : 1 }
function courtMs(s, c) { const ms = sessMatches(s.date); return nC(s) === 2 ? ms.filter(m => mcourt(m) === c) : ms }
const recTeams = n => n >= 22 ? 4 : n >= 13 ? 3 : 2; // 인원 기준 추천 팀 수 (팀당 5~7명)
const PAIRS = [['A', 'B'], ['B', 'C'], ['C', 'A']];
const STAGES = [['apply', '신청'], ['captain', '주장'], ['draft', '드래프트'], ['trade', '밸런스 조정'], ['notice', '공지'], ['match', '경기']];
const APP_VERSION = '0.6.26';
const DEF_TIMING = { h1: 360, gk: 3, h2: 360, rest: 0 }; // 전후반 6분 · GK 교체(하프타임) 3초 · 쉬는 시간 없음
const PALETTE = CFG.colors || [{ name: 'BLUE', color: '#1E46C8' }, { name: 'BLACK', color: '#16181C' }, { name: 'RED', color: '#D7263D' }, { name: 'WHITE', color: '#F2F3F5' }, { name: 'YELLOW', color: '#F5C518' }, { name: 'GREEN', color: '#1E9E57' }];
const NEUTRAL = { A: '#5B6573', B: '#8A939E', C: '#B3BAC4', D: '#4A5260' };
const VENUES = CFG.venues || ['용산 아이파크몰 The Base 1구장', '용산 아이파크몰 The Base 2구장', '용산 아이파크몰 The Base 3구장', '용산 아이파크몰 The Base 4구장', '용산 아이파크몰 The Base 5구장', '용산 아이파크몰 The Base 6구장', '용산 아이파크몰 The Base 7구장', '서울 월드컵경기장 풋살장 A면', '서울 월드컵경기장 풋살장 B면', '서울 월드컵경기장 풋살장 C면', '마루공원 풋살장 1면', '마루공원 풋살장 2면', '일원 에코파크 풋살장'];
function venuePicker(value, attrs, customAttrs) { const custom = value && !VENUES.includes(value); const sel = custom ? '__custom' : (value || '');
  return `<select class="inp" ${attrs}>${!value ? '<option value="">장소를 고르세요</option>' : ''}${VENUES.map(v => `<option value="${esc(v)}" ${sel === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}<option value="__custom" ${sel === '__custom' ? 'selected' : ''}>✏️ 직접 입력…</option></select>${sel === '__custom' ? `<input class="inp" type="text" style="margin-top:6px" placeholder="구장 이름을 입력하세요" value="${esc(value === '__custom' ? '' : (value || ''))}" ${customAttrs}>` : ''}` }
const venueList = () => `<datalist id="venue-list">${VENUES.map(v => `<option value="${esc(v)}">`).join('')}</datalist>`;
const isBase = s => /the\s*base/i.test(s?.venue || '');
const DEFAULTS = { time: '21:00', venue: '용산 7구장', notice: '', openDays: 6, openTime: '13:00', closeDays: 2, closeTime: '20:00', ...(CFG.defaults || {}) };

