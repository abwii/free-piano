// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { enregistrerReglages, lireReglages } from '../src/reglages/stockage';

afterEach(() => localStorage.clear());

describe('réglages', () => {
  it('suit la langue du navigateur et propose le solfège par défaut', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB');
    expect(lireReglages()).toEqual({ langue: 'en', notation: 'solfege' });
  });

  it('retrouve les réglages enregistrés', () => {
    enregistrerReglages({ langue: 'fr', notation: 'anglaise' });
    expect(lireReglages()).toEqual({ langue: 'fr', notation: 'anglaise' });
  });

  it('ignore un contenu illisible', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('fr-FR');
    localStorage.setItem('freepiano.reglages', '{cassé');
    expect(lireReglages()).toEqual({ langue: 'fr', notation: 'solfege' });
  });
});
