export const ALLOWED=[/^public\//,/^knowledge\//];
export const okPath=p=>typeof p==='string'&&!p.includes('..')&&ALLOWED.some(r=>r.test(p));
