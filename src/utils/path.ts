// Normalized page path: "" for home, "/veille" for /veille, /veille/ or /veille.html
export function currentPath(url: URL): string {
  return url.pathname.replace(/\.html$/, '').replace(/\/(index)?$/, '');
}
