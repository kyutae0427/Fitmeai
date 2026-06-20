import type { InfluencerLook } from "./types";

/**
 * 인플루언서 룩 갤러리.
 *
 * `imageUrl` 가 있고 파일이 존재하면 실제 사진을 보여주고, 그렇지 않으면
 * `gradient` + `emoji` 로 만들어진 placeholder 카드가 표시된다.
 *
 * 실제 사진을 추가하려면:
 *   /public/influencers/look-01.jpg ~ look-12.jpg 로 파일을 넣으면 됩니다.
 *   비율은 3:4 또는 4:5 권장 (세로형).
 */
export const INFLUENCER_LOOKS: InfluencerLook[] = [
  {
    id: "look-01",
    name: "미니멀 화이트",
    imageUrl: "/influencers/look-01.jpg",
    emoji: "👗",
    gradient: { from: "#fef3c7", to: "#fde68a" },
    styles: ["minimal", "casual"],
    gender: "female",
    ageGroups: ["20s", "30s"],
    caption: "린넨 셔츠 + 베이지 스커트",
  },
  {
    id: "look-02",
    name: "클래식 슈트",
    imageUrl: "/influencers/look-02.jpg",
    emoji: "🤵",
    gradient: { from: "#334155", to: "#0f172a" },
    styles: ["classic", "formal"],
    gender: "male",
    ageGroups: ["30s", "40s", "50plus"],
    caption: "차콜 슈트 + 화이트 셔츠",
  },
  {
    id: "look-03",
    name: "스트릿 오버사이즈",
    imageUrl: "/influencers/look-03.jpg",
    emoji: "🧢",
    gradient: { from: "#fdba74", to: "#f87171" },
    styles: ["street", "casual"],
    gender: "neutral",
    ageGroups: ["teen", "20s"],
    caption: "오버 후디 + 와이드 데님",
  },
  {
    id: "look-04",
    name: "애슬레저",
    imageUrl: "/influencers/look-04.jpg",
    emoji: "🏃",
    gradient: { from: "#6ee7b7", to: "#06b6d4" },
    styles: ["sporty", "casual"],
    gender: "neutral",
    ageGroups: ["20s", "30s"],
    caption: "테크 자켓 + 조거 팬츠",
  },
  {
    id: "look-05",
    name: "에피셜 데이트룩",
    imageUrl: "/influencers/look-05.jpg",
    emoji: "🌸",
    gradient: { from: "#fecdd3", to: "#f472b6" },
    styles: ["classic", "minimal"],
    gender: "female",
    ageGroups: ["20s", "30s"],
    caption: "베이지 니트 + 미디 스커트",
  },
  {
    id: "look-06",
    name: "비즈니스 캐주얼",
    imageUrl: "/influencers/look-06.jpg",
    emoji: "💼",
    gradient: { from: "#93c5fd", to: "#6366f1" },
    styles: ["casual", "classic"],
    gender: "male",
    ageGroups: ["20s", "30s"],
    caption: "헨리넥 + 치노 + 가죽 로퍼",
  },
  {
    id: "look-07",
    name: "데님 온 데님",
    imageUrl: "/influencers/look-07.jpg",
    emoji: "👖",
    gradient: { from: "#93c5fd", to: "#1d4ed8" },
    styles: ["casual", "street"],
    gender: "neutral",
    ageGroups: ["20s", "30s"],
    caption: "데님 자켓 + 슬림 진",
  },
  {
    id: "look-08",
    name: "트렌치 가을룩",
    imageUrl: "/influencers/look-08.jpg",
    emoji: "🍂",
    gradient: { from: "#fde68a", to: "#b45309" },
    styles: ["classic", "minimal"],
    gender: "female",
    ageGroups: ["30s", "40s", "50plus"],
    caption: "트렌치 + 니트 + 펌프스",
  },
  {
    id: "look-09",
    name: "카고 밀리터리",
    imageUrl: "/influencers/look-09.jpg",
    emoji: "🪖",
    gradient: { from: "#a3e635", to: "#065f46" },
    styles: ["street", "casual"],
    gender: "neutral",
    ageGroups: ["teen", "20s", "30s"],
    caption: "카고 팬츠 + 후드 집업",
  },
  {
    id: "look-10",
    name: "빈티지 클래식",
    imageUrl: "/influencers/look-10.jpg",
    emoji: "🎩",
    gradient: { from: "#d6d3d1", to: "#57534e" },
    styles: ["classic", "minimal"],
    gender: "male",
    ageGroups: ["30s", "40s", "50plus"],
    caption: "트위드 자켓 + 블레이저",
  },
  {
    id: "look-11",
    name: "모노톤 미니멀",
    imageUrl: "/influencers/look-11.jpg",
    emoji: "🖤",
    gradient: { from: "#a1a1aa", to: "#27272a" },
    styles: ["minimal", "classic"],
    gender: "neutral",
    ageGroups: ["20s", "30s", "40s"],
    caption: "올블랙 + 화이트 스니커즈",
  },
  {
    id: "look-12",
    name: "보헤미안 캐주얼",
    imageUrl: "/influencers/look-12.jpg",
    emoji: "🌻",
    gradient: { from: "#fde68a", to: "#fb923c" },
    styles: ["casual", "classic"],
    gender: "female",
    ageGroups: ["20s", "30s"],
    caption: "린넨 원피스 + 스트랩 샌들",
  },
];

/**
 * 사용자의 성별/나이대에 적합한 룩만 추려서 반환.
 * - gender === "neutral" (선택 안 함) 인 경우 성별 필터를 적용하지 않음.
 * - 매칭이 0개면 (안전장치) 전체를 반환한다.
 */
export function filterLooksForProfile(
  looks: InfluencerLook[],
  gender: InfluencerLook["gender"],
  ageGroup: InfluencerLook["ageGroups"][number],
) {
  const filtered = looks.filter((l) => {
    const genderOK =
      gender === "neutral" || l.gender === gender || l.gender === "neutral";
    const ageOK = l.ageGroups.includes(ageGroup);
    return genderOK && ageOK;
  });
  return filtered.length > 0 ? filtered : looks;
}
