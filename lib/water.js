// The water of the lake: the classic two-buffer wave equation on a grid of w by h heights (w a multiple of 16).
//   next = ((left + right + up + down) / 2 - previous) * 0.985, and the edges stay flat
// A phone held upright has four times the cells of a wide screen, so the sum runs in a tiny WebAssembly program that
// takes four cells at a time (SIMD); a browser without it runs the same sum in JavaScript.
//   step(n): n steps on   paint(): heights into px as 0..255 (128 = flat), returns the mean height   cur: the heights now
(() => {
  const CODE = 'AGFzbQEAAAABDwJgBH9/f38AYAN/f38BfQMDAgABBQMBAAEHFAMBbQIABHN0ZXAAAAVwYWludAABCtMDAqkBAQF/IAIhBANAIAEgBGogACAEakEEa/0AAgAgACAEav0AAgT95AEgACAEaiACa/0AAgAgACAEaiACav0AAgD95AH95AFDAAAAP/0T/eYBIAEgBGr9AAIA/eUBQ/YofD/9E/3mAf0LAgAgBEEQaiIEIANJDQALIAIhBANAIAEgBGpDAAAAADgCACABIARqIAJqQQRrQwAAAAA4AgAgBCACaiIEIANJDQALC6UCAgF/AXtBACEDA0AgBCAAIANBAnRq/QACAP3gAf3kASEEIAQgACADQQJ0av0AAhD94AH95AEhBCAEIAAgA0ECdGr9AAIg/eAB/eQBIQQgBCAAIANBAnRq/QACMP3gAf3kASEEIAEgA2ogACADQQJ0av0AAgBDAACMQv0T/eYBQwAAAEP9E/3kAf34ASAAIANBAnRq/QACEEMAAIxC/RP95gFDAAAAQ/0T/eQB/fgB/YUBIAAgA0ECdGr9AAIgQwAAjEL9E/3mAUMAAABD/RP95AH9+AEgACADQQJ0av0AAjBDAACMQv0T/eYBQwAAAEP9E/3kAf34Af2FAf1m/QsAACADQRBqIgMgAkkNAAsgBP0fACAE/R8BkiAE/R8CkiAE/R8Dkgs=';
  let mod = null; try { mod = new WebAssembly.Module(Uint8Array.from(atob(CODE), c => c.charCodeAt(0))); } catch (e) {}
  window.WATER = (w, h, plain) => {
    const len = w * h; let x = null, buf = new ArrayBuffer(0);
    if (mod && !plain) try { x = new WebAssembly.Instance(mod).exports; x.m.grow(Math.ceil(len * 9 / 65536)); buf = x.m.buffer; } catch (e) { x = null; }
    if (!x) buf = new ArrayBuffer(len * 9);
    let a = new Float32Array(buf, 0, len), b = new Float32Array(buf, len * 4, len); const px = new Uint8Array(buf, len * 8, len);
    const swap = () => { const t = a; a = b; b = t; };
    return { w, h, px, fast: !!x, get cur() { return a; },
      step(n) {
        for (; n > 0; n--) {
          if (x) x.step(a.byteOffset, b.byteOffset, w * 4, (len - w) * 4);
          else for (let y = 1; y < h - 1; y++) { let i = y * w + 1, l = a[i - 1], m = a[i];
            for (const e = i + w - 2; i < e; i++) { const r = a[i + 1]; b[i] = ((l + r + a[i - w] + a[i + w]) * .5 - b[i]) * .985; l = m; m = r; } }
          swap();
        }
      },
      paint() {
        if (x) return x.paint(a.byteOffset, len * 8, len) / len;
        let E = 0; for (let i = 0; i < len; i++) { const v = a[i], c = 128 + v * 70; E += v < 0 ? -v : v; px[i] = c < 0 ? 0 : c > 255 ? 255 : c; }
        return E / len;
      } };
  };
})();
