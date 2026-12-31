const AloFontShape = ({ glyph }: { glyph: string }) => (
  <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    {glyph === 'pa' && (
      <>
        <polyline points="2,2 12,22 22,2" />
        <polyline points="2,12 22,12" />
      </>
    )}

    {glyph === 'ma' && <polyline points="2,22 2,12 12,2 22,12 22,22 12,22" />}

    {glyph === 'ga' && <polyline points="2,22 12,2 22,7" />}
  </g>
);

export const AloFontPaShape = () => <AloFontShape glyph="pa" />;
export const AloFontMaShape = () => <AloFontShape glyph="ma" />;
export const AloFontGaShape = () => <AloFontShape glyph="ga" />;
