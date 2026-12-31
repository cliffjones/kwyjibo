const AloFontShape = ({ glyph }: { glyph: string }) => (
  <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <>{glyph === 'pa' && <polyline points="2,2 12,22 22,2" />}</>
  </g>
);

export const AloFontPaShape = () => <AloFontShape glyph="pa" />;
