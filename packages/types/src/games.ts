export type GameMapId = 'addition' | 'subtraction' | 'mixed' | 'properties' | 'missing-addend' | 'review';
export type GameMechanic = 'bridge' | 'route' | 'sequence' | 'match' | 'input' | 'review';
export type GameDifficulty = 'BASIC' | 'APPLIED' | 'ADVANCED';
export interface GameQuestion {
  prompt: string;
  instruction: string;
  options: string[];
  answer: string;
  hint: string;
  explanation: string;
}
export interface GameGate { id: number; title: string; questions: GameQuestion[] }
export interface GameMap { id: GameMapId; title: string; description: string; mechanic: GameMechanic; gates: GameGate[] }
export interface GameProgress { mapId: GameMapId; completedGate: number; updatedAt: string }
export interface GameAttempt { id: string; mapId: GameMapId; gateId: number; difficulty: GameDifficulty; missedIndexes: number[]; completedAt: string }

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n);
const rotate = <T>(items: T[], shift: number) => [...items.slice(shift % items.length), ...items.slice(0, shift % items.length)];
const pick = (answer: number, offset: number, shift: number) => rotate([fmt(answer + offset), fmt(answer - offset), fmt(answer)], shift);

function makeQuestion(map: GameMapId, gate: number, index: number, difficulty: GameDifficulty = 'BASIC'): GameQuestion {
  const levelOffset = difficulty === 'ADVANCED' ? 200000 : difficulty === 'APPLIED' ? 60000 : 0;
  const a = 12400 + gate * 4200 + index * 153 + levelOffset;
  const b = 2150 + gate * 700 + index * 82 + (difficulty === 'ADVANCED' ? 12000 : difficulty === 'APPLIED' ? 4000 : 0);
  const c = 720 + gate * 120 + index * 13;
  if (map === 'addition') {
    const answer = a + b;
    return { prompt: `${fmt(a)} + ${fmt(b)} = ?`, instruction: 'Chọn số để xây nhịp cầu.', options: pick(answer, 100, gate + index), answer: fmt(answer), hint: 'Đặt các chữ số cùng hàng và cộng từ phải sang trái.', explanation: `${fmt(a)} + ${fmt(b)} = ${fmt(answer)}.` };
  }
  if (map === 'subtraction') {
    const answer = a - b;
    return { prompt: `${fmt(a)} − ${fmt(b)} = ?`, instruction: 'Chọn luồng nước có kết quả đúng.', options: pick(answer, 100, gate + index), answer: fmt(answer), hint: 'Trừ theo từng hàng; đổi một chục khi hàng dưới lớn hơn hàng trên.', explanation: `${fmt(a)} − ${fmt(b)} = ${fmt(answer)}.` };
  }
  if (map === 'mixed') {
    const intermediate = a + b;
    const answer = intermediate - c;
    const first = `${fmt(a)} + ${fmt(b)} = ${fmt(intermediate)}`;
    const second = `${fmt(intermediate)} − ${fmt(c)} = ${fmt(answer)}`;
    return { prompt: `${fmt(a)} + ${fmt(b)} − ${fmt(c)}`, instruction: 'Xếp hai bước tính đúng theo thứ tự để mở cổng rừng.', options: rotate([second, `${fmt(b)} − ${fmt(c)}`, first], gate + index), answer: `${first}|${second}`, hint: 'Phép cộng và trừ trong biểu thức này được tính từ trái sang phải.', explanation: `${first}; ${second}.` };
  }
  if (map === 'properties') {
    return { prompt: `${fmt(a)} + ${fmt(b)}`, instruction: 'Chọn thẻ có giá trị bằng thẻ bên trái để lắp robot.', options: rotate([`${fmt(a)} − ${fmt(b)}`, `${fmt(b)} + ${fmt(a)}`, `${fmt(a)} + ${fmt(b + 100)}`], gate + index), answer: `${fmt(b)} + ${fmt(a)}`, hint: 'Tổng không đổi khi đổi chỗ hai số hạng.', explanation: `${fmt(a)} + ${fmt(b)} = ${fmt(b)} + ${fmt(a)} (tính chất giao hoán).` };
  }
  if (map === 'missing-addend') {
    const total = a + b;
    return { prompt: `□ + ${fmt(b)} = ${fmt(total)}`, instruction: 'Nhập số còn thiếu để mở khóa rương.', options: [], answer: String(a), hint: 'Lấy tổng trừ số hạng đã biết.', explanation: `${fmt(total)} − ${fmt(b)} = ${fmt(a)}. Thử lại: ${fmt(a)} + ${fmt(b)} = ${fmt(total)}.` };
  }
  const kind = (gate * 3 + index) % 3;
  if (kind === 0) { const answer = a + b; return { prompt: `Một thư viện có ${fmt(a)} cuốn sách, nhận thêm ${fmt(b)} cuốn. Có tất cả bao nhiêu cuốn?`, instruction: 'Nhập kết quả để vượt thử thách.', options: pick(answer, 100, gate + index), answer: fmt(answer), hint: 'Tìm tổng bằng phép cộng.', explanation: `${fmt(a)} + ${fmt(b)} = ${fmt(answer)} cuốn sách.` }; }
  if (kind === 1) { const answer = a - b; return { prompt: `Một kho có ${fmt(a)} hộp bút, đã chuyển đi ${fmt(b)} hộp. Còn bao nhiêu hộp?`, instruction: 'Nhập kết quả để vượt thử thách.', options: pick(answer, 100, gate + index), answer: fmt(answer), hint: 'Lấy số hộp ban đầu trừ số đã chuyển.', explanation: `${fmt(a)} − ${fmt(b)} = ${fmt(answer)} hộp bút.` }; }
  const answer = a + b - c;
  return { prompt: `${fmt(a)} + ${fmt(b)} − ${fmt(c)} = ?`, instruction: 'Nhập kết quả để vượt thử thách.', options: pick(answer, 100, gate + index), answer: fmt(answer), hint: 'Tính từ trái sang phải.', explanation: `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}; ${fmt(a + b)} − ${fmt(c)} = ${fmt(answer)}.` };
}

const definitions: Array<{ id: GameMapId; title: string; description: string; mechanic: GameMechanic }> = [
  { id: 'addition', title: 'Đảo Mây Cộng Số', description: 'Xây cầu mây bằng phép cộng.', mechanic: 'bridge' },
  { id: 'subtraction', title: 'Đại Dương Trừ Số', description: 'Chọn luồng nước đúng để tàu qua biển.', mechanic: 'route' },
  { id: 'mixed', title: 'Rừng Phép Tính Liên Hoàn', description: 'Chọn bước tính để mở cổng rừng.', mechanic: 'sequence' },
  { id: 'properties', title: 'Xưởng Lắp Ráp Robot', description: 'Ghép các thẻ phép tính bằng nhau.', mechanic: 'match' },
  { id: 'missing-addend', title: 'Hòm Kho Báu Số Hạng', description: 'Điền số còn thiếu để mở khóa rương.', mechanic: 'input' },
  { id: 'review', title: 'Đấu Trường Tổng Kết', description: 'Vượt các thử thách tổng hợp.', mechanic: 'review' },
];

export const gameMaps: GameMap[] = definitions.map((map) => ({ ...map, gates: Array.from({ length: 5 }, (_, i) => ({ id: i + 1, title: `Cửa ${i + 1}`, questions: Array.from({ length: 3 }, (_, n) => makeQuestion(map.id, i, n)) })) }));
export function findGameMap(id: string): GameMap | undefined { return gameMaps.find((map) => map.id === id); }
export function getGameGate(mapId: GameMapId, gateId: number, difficulty: GameDifficulty): GameGate | undefined {
  if (!findGameMap(mapId) || !Number.isInteger(gateId) || gateId < 1 || gateId > 5) return undefined;
  return { id: gateId, title: `Cửa ${gateId}`, questions: Array.from({ length: 3 }, (_, index) => makeQuestion(mapId, gateId - 1, index, difficulty)) };
}
