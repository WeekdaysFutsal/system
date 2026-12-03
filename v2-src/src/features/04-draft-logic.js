/* ───────── draft logic ───────── */
function captainsOf(s) { return KEYS.map(k => s?.captains?.[k]).filter(Boolean) }
function pickTeamAt(s, i) { const o = (s.order || TK(s)).filter(k => TK(s).includes(k)); const n = o.length || 1; const r = Math.floor(i / n), pos = i % n; return r % 2 === 0 ? o[pos] : o[n - 1 - pos] }
function picked(s) { return (s.picks || []).map(x => x.p) }
function pool(s) { const caps = captainsOf(s), pk = picked(s); return (s.applicants || []).filter(id => !caps.includes(id) && !pk.includes(id)) }
function draftTotal(s) { return (s.applicants || []).filter(id => !captainsOf(s).includes(id)).length }
function teamPlayers(s, k) {
  if (!s) return [];
  let ps; if (s.teams?.[k]?.players?.length && s.draftStatus === 'done') ps = s.teams[k].players; else ps = [s.captains?.[k], ...(s.picks || []).filter(x => x.t === k).map(x => x.p)].filter(Boolean);
  if (ps.length < 2) return ps; const cap = s.captains?.[k] && ps.includes(s.captains[k]) ? s.captains[k] : ps[0]; return [cap, ...byName(ps.filter(x => x !== cap))];
}
// 드래프트 화면용: 주장을 뺀 팀원을 뽑은 순서대로 (교체 등으로 픽 기록에 없는 사람은 뒤에 가나다순)
function pickOrder(s, k) { const mem = teamPlayers(s, k).slice(1); const set = new Set(mem); const L = (s.picks || []).filter(x => x.t === k && set.has(x.p)).map(x => x.p).filter((p, i, a) => a.indexOf(p) === i); return [...L, ...byName(mem.filter(p => !L.includes(p)))] }
function captainOf(s, k) { return s?.captains?.[k] || null }

