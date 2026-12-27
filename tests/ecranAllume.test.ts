// @vitest-environment jsdom
import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useEcranAllume } from '../src/ecoute/useEcranAllume';

const liberer = vi.fn(() => Promise.resolve());
const demander = vi.fn(() => Promise.resolve({ release: liberer }));

/** Laisse aboutir la demande de verrou, qui est asynchrone. */
const attendre = () => new Promise((fin) => setTimeout(fin, 0));

const revenirSurLaPage = () => document.dispatchEvent(new Event('visibilitychange'));

beforeEach(() => {
  demander.mockClear();
  liberer.mockClear();
  Object.defineProperty(navigator, 'wakeLock', {
    value: { request: demander },
    configurable: true,
  });
});

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(navigator, 'wakeLock');
});

const monter = (actif: boolean) =>
  renderHook(({ actif }) => useEcranAllume(actif), { initialProps: { actif } });

describe('écran allumé', () => {
  it("ne demande rien tant que l'écoute est arrêtée", () => {
    monter(false);
    expect(demander).not.toHaveBeenCalled();
  });

  it("garde l'écran allumé pendant l'écoute, puis le relâche", async () => {
    const { rerender } = monter(true);
    await attendre();
    expect(demander).toHaveBeenCalledWith('screen');

    rerender({ actif: false });
    expect(liberer).toHaveBeenCalledTimes(1);
  });

  it('redemande le verrou au retour sur la page', async () => {
    monter(true);
    await attendre();
    revenirSurLaPage();
    await attendre();
    expect(demander).toHaveBeenCalledTimes(2);
  });

  it("relâche un verrou obtenu après l'arrêt", async () => {
    const { unmount } = monter(true);
    unmount();
    await attendre();
    expect(liberer).toHaveBeenCalledTimes(1);
  });

  it('ne gêne pas si le navigateur refuse ou ne sait pas faire', async () => {
    demander.mockRejectedValueOnce(new Error('refusé'));
    monter(true);
    await attendre();

    Reflect.deleteProperty(navigator, 'wakeLock');
    expect(() => monter(true)).not.toThrow();
  });
});
