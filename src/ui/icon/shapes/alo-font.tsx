const AloFontShape = ({ glyph }: { glyph: string }) => (
  <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    {glyph === 'pa' && (
      <>
        <polyline points="22,2 12,22 2,2" />
        <polyline points="2,12 22,12" />
      </>
    )}

    {glyph === 'ma' && <polyline points="2,22 2,12 12,2 22,12 22,22 12,22" />}

    {glyph === 'ga' && <polyline points="2,22 12,2 22,7" />}

    {glyph === 'na' && (
      <>
        <polyline points="2,2 22,2" />
        <polyline points="7,2 7,22 17,22 17,2" />
      </>
    )}

    {glyph === 's' && (
      <>
        <polyline points="2,2 2,12 12,7 22,12 22,2" />
        <polyline points="12,2, 12,22" />
      </>
    )}

    {glyph === 'u' && (
      <>
        <polyline points="7,2 12,7 17,2" />
        <polyline points="12,7 12,22" />
      </>
    )}

    {glyph === 'za' && <polyline points="12,7 2,2 22,2 22,12 12,7 12,22" />}

    {glyph === 'sa' && (
      <>
        <polyline points="2,22 2,2 22,2 22,22" />
        <polyline points="12,2 12,22" />
      </>
    )}

    {glyph === 'ta' && (
      <>
        <polyline points="7,17 17,7 12,2 2,12 12,22 22,12 17,7" />
        <polyline points="7,7 17,17" />
      </>
    )}

    {glyph === 'i' && <polyline points="7,7 2,12, 12,22 22,2" />}

    {glyph === 'k' && <polyline points="17,12 17,2 2,2 2,17 12,22 22,17 22,7" />}

    {glyph === 'r' && <polyline points="12,12 7,7 12,2 17,7 17,22" />}

    {glyph === 'm' && <polyline points="2,7 7,2 12,7 17,2 22,7 22,22" />}

    {glyph === 'n' && <polyline points="2,22 7,17 7,12 12,7 17,7 17,2 22,2" />}

    {glyph === 'z' && <polyline points="7,22 17,2 7,2 17,22" />}

    {glyph === 'g' && <polyline points="2,12 7,7 12,7 17,12 12,17 7,12 12,7 17,7 22,12" />}

    {glyph === 'p' && <polyline points="22,17 12,17 2,7 22,7" />}

    {glyph === 'ha' && (
      <>
        <polyline points="2,12 12,22 12,2" />
        <polyline points="12,22 22,12" />
      </>
    )}

    {glyph === 'ka' && <polyline points="12,12 7,7 12,2 17,7 12,12 12,22" />}

    {glyph === 'ra' && <polyline points="17,17 17,22 7,22 2,17 2,7 7,2 17,2 22,12 17,12" />}

    {glyph === 'h' && <polyline points="17,2 7,7 12,12 7,17 17,22" />}

    {glyph === 't' && (
      <>
        <polyline points="2,7 22,7" />
        <polyline points="12,2 12,22" />
      </>
    )}
  </g>
);

export const AloFontPa = () => <AloFontShape glyph="pa" />;
export const AloFontMa = () => <AloFontShape glyph="ma" />;
export const AloFontGa = () => <AloFontShape glyph="ga" />;
export const AloFontNa = () => <AloFontShape glyph="na" />;
export const AloFontS = () => <AloFontShape glyph="s" />;
export const AloFontU = () => <AloFontShape glyph="u" />;
export const AloFontZa = () => <AloFontShape glyph="za" />;
export const AloFontSa = () => <AloFontShape glyph="sa" />;
export const AloFontTa = () => <AloFontShape glyph="ta" />;
export const AloFontI = () => <AloFontShape glyph="i" />;
export const AloFontK = () => <AloFontShape glyph="k" />;
export const AloFontR = () => <AloFontShape glyph="r" />;
export const AloFontM = () => <AloFontShape glyph="m" />;
export const AloFontN = () => <AloFontShape glyph="n" />;
export const AloFontZ = () => <AloFontShape glyph="z" />;
export const AloFontG = () => <AloFontShape glyph="g" />;
export const AloFontP = () => <AloFontShape glyph="p" />;
export const AloFontHa = () => <AloFontShape glyph="ha" />;
export const AloFontKa = () => <AloFontShape glyph="ka" />;
export const AloFontRa = () => <AloFontShape glyph="ra" />;
export const AloFontH = () => <AloFontShape glyph="h" />;
export const AloFontT = () => <AloFontShape glyph="t" />;
