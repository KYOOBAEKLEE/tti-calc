// 사본: lunar-calc/lunar.js (자체검사 제외). 음력 표를 고치면 여기도 같이 바꾼다
// 한국 음력(한국천문연구원 기준) ↔ 양력 변환, 1900~2049년 음력
// 표: 음력 연도별 "1월1일 양력 일련번호(1970-01-01=0, 36진수).윤달(16진수, 0=없음).달 길이 비트(36진수, 1=30일·0=29일, 윤달 포함 순서)"
// 생성: korean-lunar-calendar 0.3.6(MIT, KASI 데이터) 왕복 검사, 2026-12-07. 2027년은 천문연 달력자료 원문과 대조(아래 assert)
var LUNAR_FIRST = 1900, LUNAR_TABLE = '-jpd.8.4ia -jep.0.1g2 -j4v.0.2w5 -iv0.5.4ei -ikd.0.18r -iaj.0.23f -i0o.4.47q -hq0.0.12i -hg6.0.28p -h6b.2.4lu -gvn.0.1g2 -glt.6.5d1 -gb5.0.279 -g1b.0.217 -frh.5.3ob -fgt.0.23x -f6y.0.12i -ex4.2.295 -emg.0.2ax -ecl.7.5ea -e1x.0.2oi -ds3.0.2lh -di9.5.571 -d7l.0.1ue -cxr.0.j9 -cnx.4.4a5 -cd8.0.1ck -c3e.0.2p5 -btj.2.5ua -biv.0.2vm -b91.6.2li -aye.0.10n -aok.0.21j -aep.5.3p2 -a41.0.256 -9u6.0.1ck -9kc.3.2w9 -99o.0.1ft -8zu.7.4gj -8p6.0.237 -8fc.0.10r -85i.6.21n -7uu.0.1v1 -7kz.0.296 -7b4.4.5ec -70g.0.2as -6qm.0.289 -6gs.2.58z -664.0.239 -5wa.7.46j -5lm.0.10t -5bs.0.23x -51x.5.48a -4r9.0.2pe -4he.0.2p0 -47k.3.5s9 -3ww.0.2mi -3n2.8.591 -3ce.0.23a -32k.0.11y -2sq.6.245 -2i2.0.251 -287.0.1ci -1yd.4.2w5 -1np.0.2w5 -1du.0.2tm -140.3.2hi -td.0.23f -ji.7.47q -8u.0.12i 10.0.28p av.5.4lu lj.0.1g2 vd.0.1et 157.4.4ej 1fv.0.217 1pp.8.3or 20d.0.j1 2a7.0.12j 2k2.6.295 2uq.0.2p5 34l.0.2oi 3ef.4.5d1 3p3.0.2lh 3yx.a.571 49l.0.21i 4jf.0.ja 4t9.6.4a5 53y.0.1ck 5ds.0.2p5 5nn.5.5ua 5yb.0.2vm 685.0.2li 6hz.3.21i 6sm.0.21j 72h.8.3p2 7d5.0.28q 7n0.0.1ck 7wu.5.2x5 87i.0.1ft 8hc.0.1ar 8r6.4.46f 91u.0.10r 9bo.0.21n 9lj.2.47u 9w7.0.oa a61.7.5ed agq.0.2as aqk.0.289 b0e.5.58z bb2.0.239 bkw.0.10t buq.3.21p c5e.0.23x cf9.9.4a2 cpx.0.15e czr.0.2p1 d9m.5.5sa dka.0.2mi du4.0.239 e3y.4.46l eem.0.11y eog.0.245 eyb.2.4a2 f8z.0.1ci fit.6.2w5 fth.0.2w5 g3c.0.2tm gd6.5.2hi gnt.0.2hn gxo.0.122 h7i.3.251 hi6.0.295 hs1.b.4lu i2p.0.1g2 icj.0.279 imd.6.4ej ix1.0.217 j6v.0.x7 jgp.5.123 jrd.0.12l k18.0.295 kb3.2.5ea klr.0.2oi kvl.7.5r9 l69.0.2lh lg3.0.219 lpx.5.431 m0l.0.ja maf.0.14l'.split(' ').map(function (s) {
  var p = s.split('.'), bits = parseInt(p[2], 36), leap = parseInt(p[1], 16), n = leap ? 13 : 12, months = [];
  for (var i = 0; i < n; i++) months.push(bits & (1 << i) ? 30 : 29);
  return { start: parseInt(p[0], 36), leap: leap, months: months };
});
var GAN = '갑을병정무기경신임계', JI = '자축인묘진사오미신유술해', TTI = '쥐소호랑이토끼용뱀말양원숭이닭개돼지'.match(/원숭이|호랑이|돼지|토끼|[쥐소용뱀말양닭개]/g);
function dayNum(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
function fromDayNum(n) { var t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }
// 달 순서 i → {month, leap}
function monthAt(Y, i) { var L = Y.leap; return !L || i < L ? { month: i + 1, leap: false } : i === L ? { month: L, leap: true } : { month: i, leap: false }; }
function solarToLunar(y, m, d) {
  var n = dayNum(y, m, d);
  if (y < 1900 || y > 2050) return null;
  for (var k = LUNAR_TABLE.length - 1; k >= 0; k--) {
    var Y = LUNAR_TABLE[k]; if (n < Y.start) continue;
    var off = n - Y.start;
    for (var i = 0; i < Y.months.length; i++) {
      if (off < Y.months[i]) { var mm = monthAt(Y, i); return { year: LUNAR_FIRST + k, month: mm.month, leap: mm.leap, day: off + 1, monthDays: Y.months[i] }; }
      off -= Y.months[i];
    }
    return null;  // 표 마지막 해 다음 (2050년 음력)
  }
  return null;
}
// 없는 날짜(윤달이 없는 해의 윤달, 작은달 30일)는 null
function lunarToSolar(y, m, d, leap) {
  var Y = LUNAR_TABLE[y - LUNAR_FIRST]; if (!Y || m < 1 || m > 12 || d < 1) return null;
  if (leap && Y.leap !== m) return null;
  var idx = m - 1 + (Y.leap && (m > Y.leap || (leap && m === Y.leap)) ? 1 : 0), n = Y.start;
  if (d > Y.months[idx]) return null;
  for (var i = 0; i < idx; i++) n += Y.months[i];
  return fromDayNum(n + d - 1);
}
function yearGanji(ly) { var i = ((ly - 4) % 60 + 60) % 60; return { name: GAN[i % 10] + JI[i % 12], tti: TTI[i % 12] }; }
// 일진: 2027-02-07(음력 1월 1일)이 정사(丁巳)일 — 천문연 달력자료
function dayGanji(y, m, d) { var i = ((53 + dayNum(y, m, d) - dayNum(2027, 2, 7)) % 60 + 60) % 60; return GAN[i % 10] + JI[i % 12]; }
// 음력 기념일의 그해 양력 날짜. 관행: 작은달이라 30일이 없으면 29일, 윤달 생일은 평달로 지낸다
function anniversary(ly, m, d) {
  var s = lunarToSolar(ly, m, d, false), note = '';
  if (!s && d === 30) { s = lunarToSolar(ly, m, 29, false); note = '그해 ' + m + '월은 29일까지라 29일로 표시'; }
  return s ? { date: s, note: note } : null;
}


// ===== 띠 계산 =====
// 입춘 절입 시각(한국 시각) 1920~2050년: 연도마다 "일HHMM"(2월). 2021~2028년은 한국천문연구원 달력자료 값(계산값과 최대 1분 차이: 2023년 11:42→11:43).
// 생성: PyEphem 4.2.1 태양 겉보기 황경 315°, 1955~1961년은 당시 표준시 UTC+8:30, 나머지 UTC+9, 분 반올림 (2026-12-08). 자정 5분 이내인 해는 2021년(천문연 23:59)뿐이라 날짜 오차 없음
var IPCHUN_FIRST = 1920, IPCHUN = '51126 41720 42306 50500 51050 41637 42238 50430 51016 41609 42151 50341 50929 41509 42104 50249 50829 41425 42015 50210 50807 41350 41948 50140 50723 41319 41904 50050 50642 41223 41821 50013 50553 41146 41731 42248 50442 41025 41619 42212 50353 40952 41617 42208 50405 40946 41538 42131 50307 40859 41446 42025 50220 40804 41400 41959 50139 40733 41327 41912 50109 40655 41245 41840 50019 40612 41208 41752 42343 40527 41114 41708 42248 40437 41031 41613 42208 40402 40957 41557 42140 40329 40924 41505 42056 40243 40827 41418 42000 40150 40748 41333 41922 40113 40703 41258 41846 40034 40628 41214 41803 32359 40551 41143 41727 32310 40502 41046 41631 32220 40408 40958 41549 32141 40341 40931 41519 32111 40303 40852 41439 32025 40212 40758 41344 31936 40130 40717 41304 31853 40043'.split(' ');
var COLOR = ['푸른', '푸른', '붉은', '붉은', '누런', '누런', '흰', '흰', '검은', '검은'];  // 천간 오행: 목·화·토·금·수
function ipchun(y) { var s = IPCHUN[y - IPCHUN_FIRST]; return s ? { m: 2, d: +s[0], h: +s.slice(1, 3), mi: +s.slice(3) } : null; }
function yearInfo(y) { var g = yearGanji(y), i = ((y - 4) % 10 + 10) % 10; return { year: y, name: g.name, tti: g.tti, color: COLOR[i], seol: lunarToSolar(y, 1, 1, false), ipchun: ipchun(y) }; }
// 생년월일 → 기준별 띠. 입춘 당일생은 태어난 시각에 따라 갈려 edge에 절입 시각을 담는다
function ttiOf(y, m, d) {
  var l = solarToLunar(y, m, d), ip = ipchun(y);
  if (!l || !ip) return null;
  var before = m < 2 || (m === 2 && d < ip.d);
  return {
    solar: yearInfo(y), lunar: yearInfo(l.year), lunarDate: l,
    ipchun: yearInfo(before ? y - 1 : y), ipchunEdge: m === 2 && d === ip.d ? ip : null, ipchunBefore: yearInfo(y - 1)
  };
}
// 띠별 출생연도: 해당 연도 기준 연 나이·세는 나이
function ttiTable(refY, from) {
  var rows = [];
  for (var i = 0; i < 12; i++) {
    var ys = [];
    for (var y = from + ((i - (from - 4)) % 12 + 12) % 12; y <= refY; y += 12) ys.push({ y: y, age: refY - y, name: yearGanji(y).name });
    rows.push({ tti: TTI[i], ji: JI[i], years: ys });
  }
  return rows;
}

if (typeof module !== 'undefined' && require.main === module) {
  var a = require('assert');
  // 한국천문연구원 달력자료 입춘 절입 시각(2021~2028)
  var kasi = { 2021: '3 2359', 2022: '4 0551', 2023: '4 1143', 2024: '4 1727', 2025: '3 2310', 2026: '4 0502', 2027: '4 1046', 2028: '4 1631' };
  Object.keys(kasi).forEach(function (y) { var p = ipchun(+y); a.strictEqual(p.d + ' ' + String(p.h).padStart(2, '0') + String(p.mi).padStart(2, '0'), kasi[y], y); });
  a.strictEqual(IPCHUN.length, 2050 - 1920 + 1);
  IPCHUN.forEach(function (s, k) { a.ok(/^[345]\d{4}$/.test(s) && +s.slice(1, 3) < 24 && +s.slice(3) < 60, 1920 + k); });
  // 2026 병오 붉은 말, 2027 정미 붉은 양, 2028 무신 누런 원숭이, 2024 갑진 푸른 용, 2020 경자 흰 쥐, 2022 임인 검은 호랑이
  [[2026, '병오', '말', '붉은'], [2027, '정미', '양', '붉은'], [2028, '무신', '원숭이', '누런'], [2024, '갑진', '용', '푸른'], [2020, '경자', '쥐', '흰'], [2022, '임인', '호랑이', '검은']].forEach(function (c) {
    var x = yearInfo(c[0]); a.deepStrictEqual([x.name, x.tti, x.color], c.slice(1));
  });
  a.deepStrictEqual(yearInfo(2027).seol, { y: 2027, m: 2, d: 7 }); a.deepStrictEqual(yearInfo(2028).seol, { y: 2028, m: 1, d: 27 });
  // 본문 예시 1: 2027-02-05생 → 양력 연도·입춘 기준 양띠, 설날(2/7) 전이라 일상 기준은 말띠
  var e1 = ttiOf(2027, 2, 5); a.deepStrictEqual([e1.solar.tti, e1.lunar.tti, e1.ipchun.tti], ['양', '말', '양']);
  // 예시 2: 1990-01-20생 → 음력 1989년 12월, 입춘 전 → 모두 뱀띠(기사), 양력 연도로는 말띠(경오)
  var e2 = ttiOf(1990, 1, 20); a.deepStrictEqual([e2.solar.tti, e2.lunar.tti, e2.ipchun.tti], ['말', '뱀', '뱀']);
  // 예시 3: 2027-02-04(입춘 당일) → 10:46 전이면 말띠, 이후면 양띠
  var e3 = ttiOf(2027, 2, 4); a.deepStrictEqual([e3.ipchun.tti, e3.ipchunBefore.tti, e3.ipchunEdge.h, e3.ipchunEdge.mi], ['양', '말', 10, 46]);
  // 예시 4: 2028-01-30생 → 설날(1/27, 천문연 2028 달력자료) 지나 원숭이띠인데 입춘(2/4) 전이라 사주로는 양띠
  var e4 = ttiOf(2028, 1, 30); a.deepStrictEqual([e4.lunar.tti, e4.ipchun.tti], ['원숭이', '양']);
  // 본문 예시 음력 날짜: 1990-01-20 = 음력 1989-12-24, 1990 설날 1/27, 2027-02-05 = 음력 2026-12-29
  a.deepStrictEqual([e2.lunarDate.year, e2.lunarDate.month, e2.lunarDate.day], [1989, 12, 24]); a.deepStrictEqual(yearInfo(1990).seol, { y: 1990, m: 1, d: 27 });
  a.deepStrictEqual([e1.lunarDate.year, e1.lunarDate.month, e1.lunarDate.day], [2026, 12, 29]);
  // 2021 입춘은 2월 3일 23:59 → 2/3생은 입춘 당일
  a.ok(ttiOf(2021, 2, 3).ipchunEdge); a.strictEqual(ttiOf(2021, 2, 4).ipchun.tti, '소');
  // 띠별 나이표: 2027년 양띠 = 2027·2015·2003·1991·1979·1967·1955·1943, 1991년생 2027년 연 나이 36세
  var t = ttiTable(2027, 1927), yang = t[7];
  a.strictEqual(yang.tti, '양'); a.deepStrictEqual(yang.years.map(function (r) { return r.y; }), [1931, 1943, 1955, 1967, 1979, 1991, 2003, 2015, 2027]);
  a.strictEqual(yang.years[5].age, 36); a.strictEqual(t[0].years[0].y, 1936); a.strictEqual(t[11].years[0].y, 1935);
  t.forEach(function (r, i) { r.years.forEach(function (q) { a.strictEqual(yearGanji(q.y).tti, TTI[i]); }); });
  // 무작위: 입춘 기준 띠는 설날 기준과 같거나, 1~2월생에서만 다르다
  for (var n = 0; n < 20000; n++) {
    var dn = dayNum(1921, 1, 1) + Math.floor(Math.random() * (dayNum(2049, 12, 31) - dayNum(1921, 1, 1))), q = fromDayNum(dn), r = ttiOf(q.y, q.m, q.d);
    if (q.m > 2) { a.strictEqual(r.lunar.year, q.y); a.strictEqual(r.ipchun.year, q.y); }
    a.ok(Math.abs(r.lunar.year - r.ipchun.year) <= 1);
  }
  console.log('ok 띠 검증 통과');
}
