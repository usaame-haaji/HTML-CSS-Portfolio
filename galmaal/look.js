/* Runs before the page is drawn, so that the chosen colour is there from the first moment. */
try {
  document.documentElement.dataset.look = localStorage.getItem('galmaal-look') === 'white' ? 'white' : 'black';
} catch {
  // The page stays dark.
}
