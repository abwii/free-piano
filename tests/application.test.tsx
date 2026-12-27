// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { TAILLE_BLOC } from '../src/audio/analyseur';
import { ouvrirMicro } from '../src/audio/micro';
import '../src/i18n';
import { FournisseurReglages } from '../src/reglages/FournisseurReglages';
import { FREQUENCE_TEST, son } from './signaux';

vi.mock('../src/audio/micro', () => ({ ouvrirMicro: vi.fn() }));

/** Faux micro : le test envoie lui-même le signal. */
let envoyer: (signal: Float32Array) => void;
const fermer = vi.fn(() => Promise.resolve());

beforeEach(() => {
  localStorage.setItem('freepiano.reglages', '{"langue":"fr","notation":"solfege"}');
  fermer.mockClear();
  vi.mocked(ouvrirMicro).mockImplementation((surBloc) => {
    envoyer = (signal) => {
      for (let i = 0; i < signal.length; i += TAILLE_BLOC) {
        act(() => surBloc(signal.slice(i, i + TAILLE_BLOC)));
      }
    };
    return Promise.resolve({ frequenceEchantillonnage: FREQUENCE_TEST, fermer });
  });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function afficher(adresse = '/') {
  return render(
    <MemoryRouter initialEntries={[adresse]}>
      <FournisseurReglages>
        <App />
      </FournisseurReglages>
    </MemoryRouter>,
  );
}

async function activerLeMicro() {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Activer le micro' }));
    await Promise.resolve();
  });
  envoyer(new Float32Array(30 * TAILLE_BLOC)); // calibrage sur du silence
}

describe('application', () => {
  it('bascule en anglais', () => {
    afficher();
    fireEvent.change(screen.getByLabelText('Langue'), { target: { value: 'en' } });
    expect(screen.getByRole('link', { name: 'Try the microphone' })).toBeTruthy();
    expect(document.documentElement.lang).toBe('en');
  });

  it('écrit « Re » sans accent en anglais', async () => {
    afficher('/micro');
    await activerLeMicro();
    fireEvent.change(screen.getByLabelText('Langue'), { target: { value: 'en' } });

    expect(screen.getByRole('option', { name: 'Re minor', hidden: true })).toBeTruthy();
  });

  it('reconnaît la note demandée et suit la notation choisie', async () => {
    const { container } = afficher('/micro');
    await activerLeMicro();
    envoyer(son(60, 12 * TAILLE_BLOC));

    expect(container.querySelector('.grande-note')?.textContent).toBe('Do3');
    expect(screen.getByText(/Réussites : 1 sur 1 note entendue/)).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Notation'), { target: { value: 'anglaise' } });
    expect(container.querySelector('.grande-note')?.textContent).toBe('C4');
  });

  it('valide un accord', async () => {
    afficher('/micro');
    await activerLeMicro();
    fireEvent.click(screen.getByRole('button', { name: 'Accords' }));

    const notes = [60, 64, 67].map((midi) => son(midi, 12 * TAILLE_BLOC));
    envoyer(notes[0].map((x, i) => x + notes[1][i] + notes[2][i]));

    expect(screen.getByText('Accord réussi !')).toBeTruthy();
  });

  it('coupe le micro quand on quitte la page', async () => {
    afficher('/micro');
    await activerLeMicro();
    fireEvent.click(screen.getByRole('link', { name: 'Accueil' }));
    expect(fermer).toHaveBeenCalled();
  });
});
