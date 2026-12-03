import type { Config } from 'tailwindcss';
export default { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { mission: { green:'#635D24', gold:'#C48A3A', earth:'#7A4A21', ink:'#1C1C1C', cream:'#F4F2E9', forest:'#10190F' } }, fontFamily: { display:['Georgia','serif'], sans:['Arial','sans-serif'] } } }, plugins: [] } satisfies Config;
