/** The five-pointed star of the Somali flag. Each point is one level learned. */
const SVG = 'http://www.w3.org/2000/svg';
const INNER = 0.382; // The proportion of a regular five-pointed star.

const point = (radius, turns) => {
  const angle = (turns - 0.25) * 2 * Math.PI;
  return `${(50 + radius * Math.cos(angle)).toFixed(2)},${(50 + radius * Math.sin(angle)).toFixed(2)}`;
};

export function star(level, label) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('class', 'star');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);
  for (let i = 0; i < 5; i += 1) {
    const kite = document.createElementNS(SVG, 'polygon');
    const at = i / 5;
    kite.setAttribute(
      'points',
      ['50,50', point(48 * INNER, at - 0.1), point(48, at), point(48 * INNER, at + 0.1)].join(' '),
    );
    if (i < level) kite.setAttribute('class', 'on');
    svg.append(kite);
  }
  return svg;
}
