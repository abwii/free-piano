import { describe, expect, it } from 'vitest';
import { encoderWav } from '../src/audio/wav';

describe('encoderWav', () => {
  it('produit un en-tête et des échantillons valides', () => {
    const vue = new DataView(encoderWav(new Float32Array([0, 1, -1, 2]), 48000));
    expect(vue.byteLength).toBe(52);
    expect(vue.getUint32(0, false)).toBe(0x52494646); // « RIFF »
    expect(vue.getUint32(24, true)).toBe(48000);
    expect(vue.getInt16(46, true)).toBe(32767);
    expect(vue.getInt16(50, true)).toBe(32767); // valeur écrêtée
  });
});
