const types: Record<string, { name: string; color: string }> = {
  pdf: { name: 'PDF', color: '#b3261e' },
  doc: { name: 'Word', color: '#185abd' },
  docx: { name: 'Word', color: '#185abd' },
  xls: { name: 'Excel', color: '#107c41' },
  xlsx: { name: 'Excel', color: '#107c41' },
  ppt: { name: 'PPT', color: '#b7472a' },
  pptx: { name: 'PPT', color: '#b7472a' },
};

/** Feuille au coin plié, dans la couleur du logiciel qui ouvre le document. */
export default function FileMark({ extension, size = 44 }: { extension: string; size?: number }) {
  const { name, color } = types[extension] ?? { name: extension.slice(0, 4).toUpperCase(), color: 'var(--brand)' };

  return (
    <svg viewBox="0 0 40 48" width={(size * 40) / 48} height={size} role="img" aria-label={name} className="shrink-0">
      <path d="M4 1h22l13 13v30a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3z" fill="#fff" stroke={color} strokeWidth="2" />
      <path d="M26 1v10a3 3 0 0 0 3 3h10z" fill={color} />
      <path d="M1 24h38v15H1z" fill={color} />
      <text x="20" y="35.2" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff" fontFamily="Arial, sans-serif">
        {name}
      </text>
    </svg>
  );
}
