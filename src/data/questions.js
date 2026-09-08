export const questions = [
  {
    id: 1,
    category: "음악",
    detail: "음악 장르 변경",
    answer: "조성모 - 아시나요",
    concept: "빠른 트로트",
    output: "음악",
    mediaUrl: "/media/1.mp3"
  },
  {
    id: 2,
    category: "음악",
    detail: "음악 장르 변경",
    answer: "이승철 - 소리쳐",
    concept: "요들",
    output: "음악",
    mediaUrl: "/media/2.mp3"
  },
  {
    id: 3,
    category: "음악",
    detail: "음악 장르 변경",
    answer: "이장희 - 그건 너",
    concept: "힙합 풍",
    output: "음악",
    mediaUrl: "/media/3.mp3"
  },
  {
    id: 4,
    category: "음악",
    detail: "음악 장르 변경",
    answer: "토이 - 좋은 사람",
    concept: "K-POP",
    output: "음악",
    mediaUrl: "/media/4.mp3"
  },
  {
    id: 5,
    category: "문학",
    detail: "음악 가사 스토리 이미지화",
    answer: "이상우 - 그녀를 만나는 곳 100m 전",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/5.png"
  },
  {
    id: 6,
    category: "문학",
    detail: "음악 가사 스토리 이미지화",
    answer: "최백호 - 낭만에 대하여",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/6.jpg"
  },
  {
    id: 7,
    category: "문학",
    detail: "음악 가사 스토리 이미지화",
    answer: "김광석 - 어느 60대 노부부 이야기",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/7.png"
  },
  {
    id: 8,
    category: "문학",
    detail: "음악 가사 스토리 이미지화",
    answer: "조용필 - 킬리만자로의 표범",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/8.png"
  },
  {
    id: 9,
    category: "미술",
    detail: "영화 명장면 재해석",
    answer: "살인의 추억, 밥은 먹고 다니냐?",
    concept: "-",
    output: "영상",
    mediaUrl: "/media/9.mp4"
  },
  {
    id: 10,
    category: "미술",
    detail: "영화 명장면 재해석",
    answer: "올드보이, 장도리 복도 액션",
    concept: "-",
    output: "영상",
    mediaUrl: "/media/10.mp4"
  },
  {
    id: 11,
    category: "미술",
    detail: "영화 명장면 재해석",
    answer: "신세계, 엘리베이터/조직 느와르 장면",
    concept: "-",
    output: "영상",
    mediaUrl: "/media/11.mp4"
  },
  {
    id: 12,
    category: "생활",
    detail: "직장인 용어 실사화",
    answer: "월급 루팡",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/12.png"
  },
  {
    id: 13,
    category: "생활",
    detail: "직장인 용어 실사화",
    answer: "칼퇴",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/13.png"
  },
  {
    id: 14,
    category: "생활",
    detail: "직장인 용어 실사화",
    answer: "회의 지옥",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/14.png"
  },
  {
    id: 15,
    category: "생활",
    detail: "직장인 용어 실사화",
    answer: "커피 수혈",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/15.png"
  },
  {
    id: 16,
    category: "연예",
    detail: "인물 혼합",
    answer: "유재석 + 백종원",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/16.png"
  },
  {
    id: 17,
    category: "연예",
    detail: "인물 혼합",
    answer: "나훈아 + 지드래곤",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/17.png"
  },
  {
    id: 18,
    category: "연예",
    detail: "인물 혼합",
    answer: "강호동 + 손흥민",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/18.png"
  },
  {
    id: 19,
    category: "연예",
    detail: "인물 혼합",
    answer: "마동석 + 신동엽",
    concept: "-",
    output: "이미지 2개",
    mediaUrls: ["/media/19-1.png", "/media/19-2.png"]
  },
  {
    id: 20,
    category: "산업",
    detail: "브랜드·상품 의인화",
    answer: "맛동산",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/20.png"
  },
  {
    id: 21,
    category: "산업",
    detail: "브랜드·상품 의인화",
    answer: "락앤락",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/21.png"
  },
  {
    id: 22,
    category: "산업",
    detail: "브랜드·상품 의인화",
    answer: "당근마켓",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/22.png"
  },
  {
    id: 23,
    category: "산업",
    detail: "브랜드·상품 의인화",
    answer: "삼성전자로지텍 HVAC 서비스",
    concept: "-",
    output: "이미지",
    mediaUrl: "/media/23.png",
    points: 5
  }
];

export const categories = ["음악", "문학", "미술", "생활", "연예", "산업"];

export const categoryIcons = {
  음악: "🎵",
  문학: "📖",
  미술: "🎬",
  생활: "💼",
  연예: "⭐",
  산업: "🏢"
};

export const detailDescriptions = {
  "음악 장르 변경": "기존 노래를 AI로 다른 장르처럼 변환했습니다. 원곡을 맞혀보세요.",
  "음악 가사 스토리 이미지화": "노래 가사의 내용을 AI 이미지로 표현했습니다. 어떤 노래인지 맞혀보세요.",
  "영화 명장면 재해석": "유명 영화 장면을 AI 영상으로 재해석했습니다. 어떤 영화 또는 장면인지 맞혀보세요.",
  "직장인 용어 실사화": "직장인들이 자주 쓰는 표현을 AI가 문자 그대로 실사화했습니다. 어떤 표현인지 맞혀보세요.",
  "인물 혼합": "두 명의 유명 인물을 AI로 섞었습니다. 어떤 인물들이 섞였는지 맞혀보세요.",
  "브랜드·상품 의인화": "브랜드나 상품을 AI로 사람처럼 의인화했습니다. 어떤 브랜드 또는 상품인지 맞혀보세요."
};
