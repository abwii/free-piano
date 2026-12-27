/** Propose un fichier en téléchargement, sans rien envoyer nulle part. */
export function telecharger(nom: string, contenu: BlobPart, type: string): void {
  const adresse = URL.createObjectURL(new Blob([contenu], { type }));
  const lien = document.createElement('a');
  lien.href = adresse;
  lien.download = nom.replace(/[\\/:*?"<>|]+/g, ' ').trim();
  lien.click();
  // Le navigateur a besoin de l'adresse le temps de lancer le téléchargement.
  setTimeout(() => URL.revokeObjectURL(adresse), 10_000);
}
