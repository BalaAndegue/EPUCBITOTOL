/** Tracés faits pour le site. Uniquement des commandes : pas d'icône décorative. */
const paths = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5L5 19',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21',
  previous: 'M15 4l-8 8 8 8',
  next: 'M9 4l8 8-8 8',
  play: 'M8 5l11 7-11 7z',
} as const;

export default function Icon({ name, className = 'h-5 w-5' }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={name === 'play' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2.25"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
