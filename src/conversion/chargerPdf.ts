/* Chargé à la demande : la lecture des PDF pèse lourd et sert rarement. */
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import adresseTravailleur from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { lireGravure, type Lecture } from './gravure';
import { extrairePages } from './pdf';

pdfjs.GlobalWorkerOptions.workerSrc = adresseTravailleur;

export async function lirePdf(octets: Uint8Array, nom: string): Promise<Lecture> {
  return lireGravure(await extrairePages(pdfjs, octets), nom);
}
