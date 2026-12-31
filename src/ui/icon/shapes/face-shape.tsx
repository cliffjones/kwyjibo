const FaceShape = ({ name }: { name: string }) => (
  <>
    {name === 'no' && (
      <>
        <path d="m6.5,10 3,-1 m8,1 -3,-1" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M8,17 q4,-5 8,0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </>
    )}

    {name === 'yes' && <path d="M2,7 h9 l-1,5 H3 L2,6 Z m11,0 h9 l-1,5 h-7 l-1,-5 Z M11,9 h2" fill="currentColor" />}

    {name !== 'no' && name !== 'yes' && (
      <>
        <circle cx="9" cy="9" r="2" fill="currentColor" />
        <circle cx="15" cy="9" r="2" fill="currentColor" />
      </>
    )}

    {name === 'negative' && <path d="M8,16 q4,-4 8,0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />}

    {name === 'neutral' && <path d="M8,16 h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />}

    {(name === 'positive' || name === 'yes') && (
      <path d="M8,16 q4,4 8,0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    )}
  </>
);

export const FaceNegativeShape = () => <FaceShape name="negative" />;
export const FaceNeutralShape = () => <FaceShape name="neutral" />;
export const FaceNoShape = () => <FaceShape name="no" />;
export const FacePositiveShape = () => <FaceShape name="positive" />;
export const FaceYesShape = () => <FaceShape name="yes" />;
