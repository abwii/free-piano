/**
 * Garde l'application utilisable sans connexion. La version et la liste des
 * fichiers sont inscrites à la construction du site.
 */
const PREFIXE = 'freepiano-';
const CACHE = PREFIXE + '__VERSION__';
const FICHIERS = __FICHIERS__;

self.addEventListener('install', (evenement) => {
  // « reload » : ne pas reprendre une ancienne copie du cache du navigateur.
  const requetes = FICHIERS.map((fichier) => new Request(fichier, { cache: 'reload' }));
  evenement.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requetes)));
});

// Une nouvelle version ne prend la place qu'une fois l'application refermée.
self.addEventListener('activate', (evenement) => {
  evenement.waitUntil(
    caches.keys().then((noms) => {
      // D'autres sites partagent la même origine : ne toucher qu'à nos caches.
      const perimes = noms.filter((nom) => nom.startsWith(PREFIXE) && nom !== CACHE);
      return Promise.all(perimes.map((nom) => caches.delete(nom)));
    }),
  );
});

self.addEventListener('fetch', (evenement) => {
  const { request } = evenement;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;

  const enCache = (cible) =>
    caches.open(CACHE).then((cache) => cache.match(cible, { ignoreVary: true }));

  // La page vient du réseau quand il répond, pour recevoir les mises à jour.
  evenement.respondWith(
    request.mode === 'navigate'
      ? fetch(request).catch(() => enCache('./index.html'))
      : enCache(request).then((reponse) => reponse ?? fetch(request)),
  );
});
