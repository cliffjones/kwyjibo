const FaceShape = ({ name }: { name: string }) => (
  <>
    {name === 'no' && (
      <>
        <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" d="m6.5,10 3,-1 m8,1 -3,-1" />
        <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" d="M8,17 q4,-5 8,0" />
      </>
    )}

    {name === 'yes' && <path fill="currentColor" d="M2,7 h9 l-1,5 H3 L2,6 Z m11,0 h9 l-1,5 h-7 l-1,-5 Z M11,9 h2" />}

    {name !== 'no' && name !== 'yes' && (
      <>
        <circle fill="currentColor" cx="9" cy="9" r="2" />
        <circle fill="currentColor" cx="15" cy="9" r="2" />
      </>
    )}

    {name === 'negative' && <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" d="M8,16 q4,-4 8,0" />}

    {name === 'neutral' && <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" d="M8,16 h8" />}

    {(name === 'positive' || name === 'yes') && (
      <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" d="M8,16 q4,4 8,0" />
    )}
  </>
);

export const FaceNegativeShape = () => <FaceShape name="negative" />;
export const FaceNeutralShape = () => <FaceShape name="neutral" />;
export const FaceNoShape = () => <FaceShape name="no" />;
export const FacePositiveShape = () => <FaceShape name="positive" />;
export const FaceYesShape = () => <FaceShape name="yes" />;
