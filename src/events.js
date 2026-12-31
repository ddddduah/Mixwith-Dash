/* 회사 일정. 일정이 바뀌면 이 파일만 고치면 됩니다.
   type: launch(캠페인) | live(행사) | shoot(촬영) | team(사내 일정)
   from/to: YYYY-MM-DD (하루 일정이면 to 생략)
   steps: 준비 목록. 앞에 "x "를 붙이면 완료로 표시됩니다. */
MW.TYPES = {
  launch: { name: '캠페인' },
  live: { name: '행사' },
  shoot: { name: '촬영' },
  team: { name: '사내 일정' }
};
MW.EVENTS = [
  // 2026
  { title: '시무식', type: 'team', from: '2026-01-05', time: '10:00', place: '본사', client: 'MIXWITH', lead: '김지현' },
  { title: '하버커피 봄 메뉴', type: 'launch', from: '2026-03-05', to: '2026-03-19', time: '09:00', place: '온라인', client: '하버커피', lead: '박도윤' },
  { title: '나이트 런', type: 'live', from: '2026-05-16', time: '19:00', place: '한강공원', client: '노마드짐', lead: '이서연' },
  { title: '여름 룩북', type: 'shoot', from: '2026-06-09', to: '2026-06-11', time: '08:00', place: '스튜디오 A', client: '루미스킨', lead: '최민준' },
  { title: '카이트투어 앱 출시', type: 'launch', from: '2026-08-20', to: '2026-09-03', time: '10:00', place: '온라인', client: '카이트투어', lead: '박도윤' },
  { title: '브랜드 토크', type: 'live', from: '2026-10-08', time: '18:30', place: '2번 홀', client: 'MIXWITH', lead: '김지현' },
  { title: '연말 영상', type: 'shoot', from: '2026-11-03', to: '2026-11-06', time: '07:30', place: '야외 촬영', client: '오크하우스', lead: '최민준' },
  { title: '송년회', type: 'team', from: '2026-12-18', time: '18:00', place: '루프탑', client: 'MIXWITH', lead: '김지현' },

  // 2027
  { title: '루미스킨 팝업스토어', type: 'live', from: '2027-01-08', to: '2027-01-10', time: '11:00', place: '성수 팝업홀', client: '루미스킨', lead: '이서연',
    steps: ['x 장소 계약', 'x 부스 디자인 확정', 'x 진행자 섭외', 'x 초대장 발송', 'x 샘플 입고', 'x 사진작가 섭외', '현장 안내물 인쇄', '최종 리허설'] },
  { title: '신년 킥오프', type: 'team', from: '2027-01-13', time: '10:00', place: '본사', client: 'MIXWITH', lead: '김지현', steps: ['x 회의실 예약', 'x 안건 공유', '점심 주문', '연간 계획 자료'] },
  { title: '하버커피 겨울 촬영', type: 'shoot', from: '2027-01-19', to: '2027-01-20', time: '08:00', place: '스튜디오 A', client: '하버커피', lead: '최민준', steps: ['x 스튜디오 예약', '촬영 콘티', '소품 준비', '콜시트 공유'] },
  { title: '설날 캠페인', type: 'launch', from: '2027-01-27', to: '2027-02-10', time: '09:00', place: '온라인', client: '카이트투어', lead: '박도윤', steps: ['x 콘셉트 확정', 'x 영상 편집', '광고 세팅', '고객사 최종 승인'] },
  { title: '노마드짐 오픈 행사', type: 'live', from: '2027-02-20', time: '09:00', place: '노마드짐 강남점', client: '노마드짐', lead: '이서연', steps: ['x 날짜 확정', '코치 섭외', '기자 명단', '음향과 무대'] },
  { title: '봄 룩북', type: 'shoot', from: '2027-03-02', to: '2027-03-04', time: '08:00', place: '스튜디오 B', client: '루미스킨', lead: '최민준' },
  { title: '오크하우스 봄 분양', type: 'launch', from: '2027-03-15', to: '2027-04-02', time: '09:00', place: '온라인', client: '오크하우스', lead: '박도윤' },
  { title: '크리에이터 디너', type: 'live', from: '2027-04-09', time: '19:00', place: '그린하우스', client: '하버커피', lead: '이서연' },
  { title: '워크숍', type: 'team', from: '2027-04-22', to: '2027-04-24', time: '09:00', place: '강릉', client: 'MIXWITH', lead: '김지현' },
  { title: '루미스킨 선케어', type: 'launch', from: '2027-05-06', to: '2027-05-20', time: '09:00', place: '온라인', client: '루미스킨', lead: '박도윤' },
  { title: '나이트 런 2027', type: 'live', from: '2027-05-22', time: '19:00', place: '한강공원', client: '노마드짐', lead: '이서연' },
  { title: '여행 영상', type: 'shoot', from: '2027-06-07', to: '2027-06-12', time: '06:30', place: '제주', client: '카이트투어', lead: '최민준' },
  { title: '상반기 결산', type: 'team', from: '2027-07-02', time: '10:00', place: '본사', client: 'MIXWITH', lead: '김지현' },
  { title: '여름 휴가 특가', type: 'launch', from: '2027-07-08', to: '2027-07-29', time: '09:00', place: '온라인', client: '카이트투어', lead: '박도윤' },
  { title: '루프탑 시네마', type: 'live', from: '2027-08-14', to: '2027-08-15', time: '19:30', place: '루프탑', client: '오크하우스', lead: '이서연' },
  { title: '가을 메뉴 촬영', type: 'shoot', from: '2027-08-24', to: '2027-08-25', time: '08:00', place: '스튜디오 A', client: '하버커피', lead: '최민준' },
  { title: '하버커피 가을 메뉴', type: 'launch', from: '2027-09-09', to: '2027-09-24', time: '09:00', place: '온라인', client: '하버커피', lead: '박도윤' },
  { title: '브랜드 토크', type: 'live', from: '2027-10-07', time: '18:30', place: '2번 홀', client: 'MIXWITH', lead: '김지현' },
  { title: '연말 영상', type: 'shoot', from: '2027-10-19', to: '2027-10-22', time: '07:30', place: '야외 촬영', client: '루미스킨', lead: '최민준' },
  { title: '연말 캠페인', type: 'launch', from: '2027-11-08', to: '2027-12-05', time: '09:00', place: '온라인', client: '루미스킨', lead: '박도윤' },
  { title: '고객사의 밤', type: 'live', from: '2027-12-03', time: '18:30', place: '성수 팝업홀', client: 'MIXWITH', lead: '이서연' },
  { title: '송년회', type: 'team', from: '2027-12-17', time: '18:00', place: '루프탑', client: 'MIXWITH', lead: '김지현' }
];
