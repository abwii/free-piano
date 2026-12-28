// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { jouer } from '../src/audio/lecteur';
import { TAILLE_BLOC } from '../src/audio/analyseur';
import { ouvrirMicro } from '../src/audio/micro';
import { MORCEAUX } from '../src/contenu/morceaux';
import { ecrireSerie } from '../src/exercices/lecture';
import '../src/i18n';
import { FournisseurReglages } from '../src/reglages/FournisseurReglages';
import { FREQUENCE_TEST, son } from './signaux';

vi.mock('../src/audio/micro', () => ({ ouvrirMicro: vi.fn() }));
vi.mock('../src/audio/lecteur', () => ({ jouer: vi.fn() }));
// Le dessin de la partition demande un vrai navigateur.
vi.mock('../src/composants/Partition', () => ({
  Partition: ({ instant }: { instant: number }) => <p>curseur {instant}</p>,
}));

/** Faux micro : le test envoie lui-même le signal. */
let envoyer: (signal: Float32Array) => void;
const fermer = vi.fn(() => Promise.resolve());

beforeEach(() => {
  localStorage.setItem('freepiano.reglages', '{"langue":"fr","notation":"solfege"}');
  localStorage.setItem('freepiano.calibrage', '{}');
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
  it('propose le calibrage à la première visite, sans l’imposer', async () => {
    localStorage.removeItem('freepiano.calibrage');
    afficher();
    expect(await screen.findByRole('heading', { name: 'Calibrer ton clavier' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Morceaux' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Plus tard' }));
    expect(screen.getByRole('link', { name: 'Essayer le micro' })).toBeTruthy();
    expect(localStorage.getItem('freepiano.calibrage')).not.toBeNull();
  });

  it('calibre le clavier note après note', async () => {
    localStorage.removeItem('freepiano.calibrage');
    afficher();
    await screen.findByRole('heading', { name: 'Calibrer ton clavier' });
    await activerLeMicro();
    for (const midi of [60, 64, 67, 72, 55, 48]) envoyer(son(midi, 8 * TAILLE_BLOC));

    expect(screen.getByText(/Clavier calibré/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(JSON.parse(localStorage.getItem('freepiano.calibrage')!)).toMatchObject({
      decalage: 0,
      fondamentaleFaible: false,
    });
  });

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

  it('avance dans la partition quand la bonne note est jouée', async () => {
    afficher('/morceaux/ode-a-la-joie');
    await screen.findByRole('heading', { name: 'Ode à la joie' });
    await activerLeMicro();
    const frapper = (midi: number) => {
      envoyer(son(midi, 6 * TAILLE_BLOC));
      envoyer(new Float32Array(6 * TAILLE_BLOC));
    };

    frapper(64);
    frapper(64);
    expect(screen.getByText('curseur 2')).toBeTruthy();

    frapper(77);
    expect(screen.getByText(/Entendu : Fa4. Bonne note, mais à une autre hauteur/)).toBeTruthy();
    expect(screen.getByText('curseur 2')).toBeTruthy();
  });

  const frapper = (midi: number) => {
    envoyer(son(midi, 6 * TAILLE_BLOC));
    envoyer(new Float32Array(6 * TAILLE_BLOC));
  };

  it('enregistre un exercice de leçon réussi', async () => {
    afficher('/lecons/clavier');
    await screen.findByRole('heading', { name: 'Découvrir le clavier' });
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    await activerLeMicro();
    [60, 60, 60].forEach(frapper);

    expect(screen.getByText('Bravo, terminé avec 0 erreur.')).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Toutes les leçons' }));
    expect(await screen.findByText('1 exercices sur 2')).toBeTruthy();
    expect(localStorage.getItem('freepiano.progres')).toBe('["clavier-do-central"]');
  });

  it('écrit les notes des leçons dans la notation choisie', async () => {
    afficher('/lecons/clavier');
    await screen.findByText(/toujours un Do\./);
    fireEvent.change(screen.getByLabelText('Notation'), { target: { value: 'anglaise' } });
    expect(screen.getByText(/toujours un C\./)).toBeTruthy();
  });

  it('ne démarre le rythme que micro ouvert', async () => {
    afficher('/morceaux/ode-a-la-joie');
    await screen.findByRole('heading', { name: 'Ode à la joie' });
    fireEvent.click(screen.getByRole('button', { name: 'Notes qui tombent' }));
    fireEvent.click(screen.getByRole('button', { name: 'En rythme' }));
    const demarrer = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Démarrer' });
    expect(demarrer().disabled).toBe(true);

    await activerLeMicro();
    expect(demarrer().disabled).toBe(false);
    fireEvent.click(demarrer());
    expect(screen.getByRole('button', { name: 'Arrêter' })).toBeTruthy();
  });

  it('classe les morceaux par niveau et ouvre celui choisi', async () => {
    afficher('/morceaux');
    expect(await screen.findByRole('heading', { name: 'Niveau 5' })).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'La lanterne' }));
    expect(await screen.findByRole('heading', { name: 'La lanterne' })).toBeTruthy();
    expect(screen.getByLabelText('Mains')).toBeTruthy();
  });

  it('ne juge au tempo qu’une main à la fois', async () => {
    afficher('/morceaux/menuet-en-sol');
    await screen.findByLabelText('Mains');
    fireEvent.click(screen.getByRole('button', { name: 'Notes qui tombent' }));
    fireEvent.click(screen.getByRole('button', { name: 'En rythme' }));
    expect(screen.getByText(/travaille une main à la fois/)).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Mains'), { target: { value: 'droite' } });
    expect(screen.getByRole('button', { name: 'Démarrer' })).toBeTruthy();
  });

  it('importe une partition et la garde', async () => {
    afficher('/importer');
    const champ = await screen.findByLabelText<HTMLInputElement>(/Glisse un fichier/);
    const xml = ecrireSerie([60, 62, 64, 65, 67, 65, 64, 62], 'sol');
    fireEvent.change(champ, { target: { files: [new File([xml], 'essai.musicxml')] } });

    expect(await screen.findByText(/« essai » est dans tes partitions/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'MIDI' })).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Morceaux' }));
    expect(await screen.findByRole('link', { name: 'essai' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }));
    expect(screen.queryByRole('link', { name: 'essai' })).toBeNull();
  });

  it('refuse un fichier qui n’est pas une partition', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    afficher('/importer');
    const champ = await screen.findByLabelText(/Glisse un fichier/);
    fireEvent.change(champ, { target: { files: [new File(['bonjour'], 'notes.xml')] } });

    expect(await screen.findByText(/pas pu être lu/)).toBeTruthy();
  });

  it('fait avancer la partition pendant l’écoute, puis la remet à sa place', async () => {
    let secondes = 0;
    const arreter = vi.fn();
    vi.mocked(jouer).mockReturnValue({ arreter, position: () => secondes });
    const { tempo } = MORCEAUX.find((morceau) => morceau.id === 'ode-a-la-joie')!;

    afficher('/morceaux/ode-a-la-joie');
    expect(await screen.findByText('curseur 0')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Écouter' }));
    // Au milieu de la troisième note.
    secondes = (2.5 * 60) / tempo;
    expect(await screen.findByText('curseur 2')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: "Arrêter l'écoute" }));
    expect(arreter).toHaveBeenCalled();
    expect(screen.getByText('curseur 0')).toBeTruthy();
  });

  it('ne fait travailler que les mesures choisies', async () => {
    afficher('/morceaux/ode-a-la-joie');
    expect(await screen.findByText('0 notes sur 30')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('à la mesure'), { target: { value: '1' } });
    expect(screen.getByText('0 notes sur 4')).toBeTruthy();

    await activerLeMicro();
    [64, 64, 65, 67].forEach(frapper);
    expect(screen.getByText('Bravo, terminé avec 0 erreur.')).toBeTruthy();
    // Un passage ne valide pas le morceau entier.
    expect(localStorage.getItem('freepiano.progres') ?? '').not.toContain('morceau-');
  });

  it('coupe le micro quand on quitte la page', async () => {
    afficher('/micro');
    await activerLeMicro();
    fireEvent.click(screen.getByRole('link', { name: 'Accueil' }));
    expect(fermer).toHaveBeenCalled();
  });
});
