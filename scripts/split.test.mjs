import { expect, it } from 'vitest';
import { choose } from './split.mjs';
const P = (...a) => a.map(([from, len]) => ({ from, to: from + len }));
it('cuts between lines, not at the longest pause inside one', () => {
  // Achernar reading "birthday": the breath inside the last line (17.7) is longer than the pause before it (16.2)
  const texts = ['วันเกิดฉัน เราปิดไฟร้องเพลงกันสี่คน', 'แต่ในความมืด ฉันได้ยินเสียงที่ห้า', 'ฉันหลับตาอธิษฐาน แล้วเป่าเทียน', 'อยากรู้ไหม ว่าฉันขออะไร', 'พอไฟติด เพื่อนทั้งสามคนก็หายไป'];
  const { cuts } = choose(texts, P([1, 0.74], [3.9, 1.02], [6.1, 0.7], [8.2, 1.16], [10.7, 0.61], [12.3, 1.08], [14.1, 0.58], [16.2, 0.79], [17.7, 0.91], [19.4, 0.57]), 20.75);
  expect(cuts.map((c) => c.from)).toEqual([3.9, 8.2, 12.3, 16.2]);
});
it('one line needs no cut, too few pauses is an error', () => {
  expect(choose(['ก'], [], 1).cuts).toEqual([]);
  expect(() => choose(['ก', 'ข'], [], 1)).toThrow();
});
