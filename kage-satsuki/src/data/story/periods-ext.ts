// 2차~5차 육성 기간 (지금 빌드의 period 형식)
// available: 값이 ''면 항상, 조건식이면 조건이 맞을 때만, 키가 없으면 그 기간엔 만날 수 없음.
// 기본 화면의 「원작 사건으로」 버튼은 weeks 가 다 끝나기 전 언제든 누를 수 있고, 다 끝나면 자동으로 다음 사건이 시작된다.
import type { PeriodDef } from '../../engine/training';

const SCHOOL = "affiliation != 'clan'";

export const periodsExt: PeriodDef[] = [
  { id: 'p6_after', title: '교류회 이후', weeks: 3,
    available: { itadori: '', fushiguro: '', kugisaki: '', maki: '', gojo: '', nanami: '' }, missionRanks: ['3급', '2급', '1급'] },
  { id: 'p7_autumn', title: '가을', weeks: 3,
    available: { itadori: '', fushiguro: '', kugisaki: '', maki: '', gojo: '', nanami: '' }, missionRanks: ['3급', '2급', '1급'] },
  { id: 'p8_halloween', title: '시부야 직전', weeks: 2,
    available: { itadori: SCHOOL, fushiguro: SCHOOL, kugisaki: SCHOOL, maki: SCHOOL, gojo: SCHOOL, nanami: SCHOOL }, missionRanks: ['2급', '1급'] },
  // 시부야 이후: 고죠 봉인, 쿠기사키 이탈, 나나미는 IF-나나미일 때만
  { id: 'p9_culling', title: '사멸회유 전야', weeks: 3,
    available: { itadori: SCHOOL, fushiguro: SCHOOL, maki: SCHOOL, nanami: 'flags.if_nanami' }, missionRanks: ['2급', '1급', '특급'] },
  // 옥문강 해제 후: 고죠 귀환, 후시구로는 스쿠나에게 빼앗김
  { id: 'p10_before_final', title: '결전 전', weeks: 3,
    available: { itadori: '', maki: '', gojo: '', nanami: 'flags.if_nanami' }, missionRanks: ['1급', '특급'] },
];
