/**
 * cor.mjs — conversores de cor e cálculo de contraste WCAG.
 *
 * Usado por verificar-contraste.mjs. Implementa sRGB <-> OKLab/OKLCH com as
 * matrizes da especificação, para reproduzir no Node o que o navegador faz
 * com as cores `oklch()` declaradas no CSS.
 *
 * Não faz parte do site publicado.
 */
export const hsl2rgb = (h, s, l) => {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map(v => v * 255);
};
const srgb2lin = v => { v /= 255; return v <= 0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4; };
const lin2srgb = v => (v <= 0.0031308 ? v*12.92 : 1.055*v**(1/2.4)-0.055) * 255;

export function rgb2oklch([r,g,b]) {
  const [R,G,B] = [r,g,b].map(srgb2lin);
  const l = Math.cbrt(0.4122214708*R + 0.5363325363*G + 0.0514459929*B);
  const m = Math.cbrt(0.2119034982*R + 0.6806995451*G + 0.1073969566*B);
  const s = Math.cbrt(0.0883024619*R + 0.2817188376*G + 0.6299787005*B);
  const L = 0.2104542553*l + 0.7936177850*m - 0.0040720468*s;
  const A = 1.9779984951*l - 2.4285922050*m + 0.4505937099*s;
  const Bb = 0.0259040371*l + 0.7827717662*m - 0.8086757660*s;
  const C = Math.hypot(A, Bb);
  let H = Math.atan2(Bb, A) * 180 / Math.PI;
  if (H < 0) H += 360;
  return [L*100, C, H];
}

export function oklch2rgb(Lp, C, H) {
  const L = Lp/100, h = H*Math.PI/180;
  const A = C*Math.cos(h), B = C*Math.sin(h);
  const l = (L + 0.3963377774*A + 0.2158037573*B)**3;
  const m = (L - 0.1055613458*A - 0.0638541728*B)**3;
  const s = (L - 0.0894841775*A - 1.2914855480*B)**3;
  const R =  4.0767416621*l - 3.3077115913*m + 0.2309699292*s;
  const G = -1.2684380046*l + 2.6097574011*m - 0.3413193965*s;
  const Bl= -0.0041960863*l - 0.7034186147*m + 1.7076147010*s;
  return [R,G,Bl].map(v => Math.min(255, Math.max(0, lin2srgb(v))));
}

const lum = ([r,g,b]) => { const c=[r,g,b].map(srgb2lin); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; };
export const ratio = (a,b) => { const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p); return (x+0.05)/(y+0.05); };
export const hex2rgb = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
/** true se a cor OKLCH cabe no sRGB sem recorte perceptível. */
export const inGamut = (L,C,H) => {
  const rgb = oklch2rgb(L,C,H);
  const back = rgb2oklch(rgb);
  return Math.abs(back[1]-C) < 0.004;
};
