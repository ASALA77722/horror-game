// Base du site, déduite de l'adresse de la page.
// - Serveur local / app native / site à la racine : "/"
// - GitHub Pages (projet) : "/horror-game/"
// Les fichiers de public/ (audio, images) sont toujours cherchés sous
// cette base, pour que le même build marche partout.
// En test Node (sans document), la base vaut "/" comme avant.
export const APP_BASE_URL = (() => {
  if (typeof document === 'undefined' || !document.baseURI) return '/';
  try {
    const pathname = new URL('.', document.baseURI).pathname;
    return pathname.endsWith('/') ? pathname : `${pathname}/`;
  } catch {
    return '/';
  }
})();
