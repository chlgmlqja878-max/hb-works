// 작업물 목록. 새 작업물은 맨 위에 한 칸을 더하면 됩니다(방법은 README.md).
// downloads의 file: 내려받을 파일의 전체 주소(https://…). 주소가 아니면 '미리 보기' 안내만, 비어 있으면 '준비 중'이 나옵니다.

window.CATEGORIES = [
  { id: "app", name: "PC 프로그램", icon: "monitor" },
  { id: "web", name: "웹사이트", icon: "globe" },
  { id: "design", name: "디자인", icon: "pen" },
  { id: "video", name: "영상", icon: "play" },
  { id: "auto", name: "자동화", icon: "loop" },
];

window.WORKS = [
  {
    id: "football",
    name: "축구 전술 분석기",
    category: "app",
    summary: "경기 영상을 넣으면 선수들의 움직임을 작전판으로 바꿔 주는 프로그램",
    about: "유튜브 링크나 영상 파일에서 공격과 수비 장면을 찾아 주고, 팀의 폭과 깊이, 수비 라인을 작전판에 보여 줍니다. 선수를 옮기고 화살표를 그려 영상으로 저장할 수 있어요.",
    icon: "images/football-icon.png",
    image: "images/football-board.png",
    imageNote: "지어낸 선수 위치로 그린 예시 작전판",
    version: "1.8",
    code: "https://github.com/chlgmlqja878-max/football-analyzer",
    started: "2026-12-24",
    updated: "2026-12-31",
    downloads: {
      windows: { file: "https://github.com/chlgmlqja878-max/football-analyzer/releases/download/v1.8/football-1.8-windows.zip", size: "289MB", need: "Windows 10, 11 (64비트)" },
      mac: { file: "https://github.com/chlgmlqja878-max/football-analyzer/releases/download/v1.8/football-1.8-mac.zip", size: "324MB", need: "시험판, macOS 15 이상" },
    },
    steps: {
      windows: [
        ["압축 풀기", "받은 파일을 오른쪽 클릭하고 '압축 풀기'를 누르세요."],
        ["설명서 보기", "함께 든 '처음 켜는 방법' 문서에 그림으로 나와 있어요."],
        ["프로그램 켜기", "폴더 안의 '축구 전술 분석기'를 두 번 누르세요."],
      ],
      mac: [
        ["앱 옮기기", "받은 파일을 두 번 누르고, 나온 앱을 '응용 프로그램' 폴더로 옮기세요."],
        ["설명서 보기", "처음 켤 때 Mac이 확인을 물어요. 함께 든 '처음 켜는 방법' 문서를 따라 하세요."],
        ["프로그램 켜기", "Rosetta를 설치하겠냐고 물으면 '설치'를 누르세요. Apple이 만든 도구예요. 그다음부터는 앱을 두 번 누르면 켜져요."],
      ],
    },
    news: [
      ["1.8", "옮긴 선수의 원래 자리가 투명하게 비쳐요"],
      ["1.7", "발표하면서 선수를 끌어 옮길 수 있어요"],
      ["1.6", "추천 장면을 공격과 수비로 나눠 봐요"],
    ],
    // tools/usage.py로 센 값. 단계별 시간의 단위는 분
    stages: [
      ["기본 프로그램", 126],
      ["장면 자동 추천", 133],
      ["디자인", 136],
      ["첫 심사와 고치기", 133],
      ["두 화면 모드", 166],
      ["선수 옮기기", 156],
    ],
    tokens: { again: 252547163, fresh: 9942327, wrote: 1807156 },
  },
];
