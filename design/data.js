/* 디자인 가이드용 예시 데이터. 날짜는 항상 오늘을 기준으로 만들어져서 언제 열어도 비지 않습니다.
   실제 대시보드 일정은 src/events.js에 있습니다. */
(() => {
  const DAY = 864e5, KST = 324e5, today = Math.floor((Date.now() + KST) / DAY) * DAY - KST;
  const at = (days, time) => { const [h, m] = time.split(':'); return new Date(today + days * DAY + h * 36e5 + m * 6e4).toISOString(); };
  window.SAMPLE_END = at(80, '23:59');                      // 분기 마감
  const raw = {
    deadlines: [
      ['a', '루미스킨', '팝업스토어 오픈', 3, '11:00', '행사', 75, '성수 팝업홀. 안내물 인쇄와 리허설이 남았습니다.'],
      ['b', 'MIXWITH', '전체 회의', 5, '10:00', '사내', null, '본사 회의실.'],
      ['c', '하버커피', '겨울 메뉴 촬영', 7, '08:00', '촬영', 50, '스튜디오 A. 촬영 콘티 확정 필요.'],
      ['d', '카이트투어', '휴가 캠페인 시작', 10, '09:00', '캠페인', 40, '광고 세팅과 고객사 승인이 남았습니다.'],
      ['e', '노마드짐', '강남점 오픈 행사', 13, '09:00', '행사', 25, null],
      ['f', '루미스킨', '봄 룩북 촬영', 20, '08:00', '촬영', 20, null],
      ['g', '오크하우스', '봄 분양 캠페인', 31, '09:00', '캠페인', 10, null],
      ['h', '하버커피', '크리에이터 디너', 45, '19:00', '행사', 5, null],
      ['i', '루미스킨', '선케어 캠페인', 58, '09:00', '캠페인', 5, null],
      ['j', '카이트투어', '여행 영상 촬영', 71, '06:30', '촬영', 0, null]
    ].map(([id, code, title, d, t, kind, module_pct, note]) => ({ id, code, title, due: at(d, t), kind, module_pct, note, scope: null })),
    // credits: 담당 인원, coursework_pct: 제작비 %, exam_pct: 광고비 %
    modules: [
      ['루미스킨', '선케어 브랜드 캠페인', 4, '진행 중', 60, 40], ['하버커피', '계절 메뉴 론칭', 3, '진행 중', 45, 55],
      ['카이트투어', '여행 앱 광고', 5, '연간', 30, 70], ['노마드짐', '강남점 오픈', 2, '진행 중', 80, 20], ['오크하우스', '봄 분양', 3, '예정', null, null]
    ].map(([code, module, credits, term, coursework_pct, exam_pct]) => ({ code, module, credits, term, coursework_pct, exam_pct })),
    components: [
      ['루미스킨', '영상 제작', '제작비', 40], ['루미스킨', '사진 촬영', '제작비', 20], ['루미스킨', '인스타그램 광고', '광고비', 40],
      ['하버커피', '메뉴 촬영', '제작비', 45], ['하버커피', '지역 광고', '광고비', 55], ['카이트투어', '앱 영상', '제작비', 30], ['카이트투어', '검색 광고', '광고비', 70],
      ['노마드짐', '행사 진행', '제작비', 80], ['노마드짐', '오픈 광고', '광고비', 20]
    ].map(([code, component, kind, pct]) => ({ code, component, kind, pct })),
    exams: [
      ['하버커피', '메뉴 촬영', 50, '4시간', at(7, '08:00'), '스튜디오 A'], ['루미스킨', '룩북 촬영', 20, '이틀', at(20, '08:00'), '스튜디오 B'],
      ['카이트투어', '여행 영상', 0, '6일', at(71, '06:30'), '제주'], ['오크하우스', '분양 영상', 0, null, null, null]
    ].map(([code, exam, weight_pct, length, date, room]) => ({ code, exam, weight_pct, length, date, room }))
  };
  const calcs = {};
  window.dash = {
    calc: (id, spec) => { calcs[id] = spec; },
    data: (id) => ({ status: 'ok', data: raw[id] || calcs[id].fn(...calcs[id].inputs.map((i) => window.dash.data(i).data)) })
  };
})();
