import data from "../content/bits.json";

export type Bit = { id: string; date: string; text: string };

/** Short notes live in content/bits.json (editable from /admin via API later). */
export const BITS: Bit[] = data as Bit[];

export const bitsByDateDesc = () => [...BITS].sort((a, b) => (a.date < b.date ? 1 : -1));

export const cnMonthDay = (d: string) => {
  const [, m, day] = d.split("-").map(Number);
  return `${m} 月 ${day} 日`;
};
