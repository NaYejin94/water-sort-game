import { WATER_COLORS, TUBE_CAPACITY } from '../constants/colors';

export type Tube = string[]; // 아래부터 쌓임, [bottom, ..., top]

export interface GameState {
  tubes: Tube[];
  moves: number;
  isComplete: boolean;
}

// 레벨별 튜브 수 설정
export function getLevelConfig(level: number): { colorCount: number; emptyTubes: number } {
  if (level <= 5) return { colorCount: 3, emptyTubes: 2 };
  if (level <= 15) return { colorCount: 5, emptyTubes: 2 };
  if (level <= 30) return { colorCount: 7, emptyTubes: 2 };
  return { colorCount: 9, emptyTubes: 2 };
}

// 레벨 생성
export function generateLevel(level: number): Tube[] {
  const { colorCount, emptyTubes } = getLevelConfig(level);
  const colors = WATER_COLORS.slice(0, colorCount);

  // 각 색깔 4개씩 준비
  const allWater: string[] = [];
  colors.forEach(color => {
    for (let i = 0; i < TUBE_CAPACITY; i++) {
      allWater.push(color);
    }
  });

  // 섞기
  for (let i = allWater.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allWater[i], allWater[j]] = [allWater[j], allWater[i]];
  }

  // 튜브에 담기
  const tubes: Tube[] = [];
  for (let i = 0; i < colorCount; i++) {
    tubes.push(allWater.slice(i * TUBE_CAPACITY, (i + 1) * TUBE_CAPACITY));
  }

  // 빈 튜브 추가
  for (let i = 0; i < emptyTubes; i++) {
    tubes.push([]);
  }

  return tubes;
}

// 맨 위 색깔 가져오기
export function getTopColor(tube: Tube): string | null {
  if (tube.length === 0) return null;
  return tube[tube.length - 1];
}

// 위에서 몇 개까지 같은 색인지
export function getTopCount(tube: Tube): number {
  if (tube.length === 0) return 0;
  const topColor = getTopColor(tube)!;
  let count = 0;
  for (let i = tube.length - 1; i >= 0; i--) {
    if (tube[i] === topColor) count++;
    else break;
  }
  return count;
}

// 이동 가능 여부 체크
export function canPour(from: Tube, to: Tube): boolean {
  if (from.length === 0) return false;
  if (to.length === TUBE_CAPACITY) return false;

  const fromTop = getTopColor(from)!;
  const toTop = getTopColor(to);

  // 빈 튜브이거나 같은 색이면 가능
  return toTop === null || toTop === fromTop;
}

// 물 붓기 (새 state 반환)
export function pourWater(tubes: Tube[], fromIdx: number, toIdx: number): Tube[] {
  const newTubes = tubes.map(t => [...t]);
  const from = newTubes[fromIdx];
  const to = newTubes[toIdx];

  const topColor = getTopColor(from)!;
  const topCount = getTopCount(from);
  const spaceInTo = TUBE_CAPACITY - to.length;
  const moveCount = Math.min(topCount, spaceInTo);

  for (let i = 0; i < moveCount; i++) {
    from.pop();
    to.push(topColor);
  }

  return newTubes;
}

// 클리어 여부 확인
export function checkComplete(tubes: Tube[]): boolean {
  return tubes.every(tube => {
    if (tube.length === 0) return true;
    if (tube.length !== TUBE_CAPACITY) return false;
    return tube.every(color => color === tube[0]);
  });
}

// 힌트 찾기
export function findHint(tubes: Tube[]): [number, number] | null {
  for (let i = 0; i < tubes.length; i++) {
    for (let j = 0; j < tubes.length; j++) {
      if (i === j) continue;
      if (canPour(tubes[i], tubes[j])) {
        return [i, j];
      }
    }
  }
  return null;
}
