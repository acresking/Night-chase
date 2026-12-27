export const seedOf = d => { let h = 2166136261; for (const c of 'night' + d) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 16) & 0xffff || 1; };
