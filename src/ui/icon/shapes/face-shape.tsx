import type { IconName } from '../types';

type FaceName = Extract<IconName, `face-${string}`>;

const FaceShape = ({ name }: { name: FaceName }) => (
  <>
    {name === 'face-no' && (
      <>
        <path d="m6.5 10 3-1m8 1-3-1" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M8 17q4-5 8 0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </>
    )}
    {name === 'face-yes' && <path d="M2 7h9l-1 5H3L2 6Zm11 0h9l-1 5h-7l-1-5ZM11 9h2" fill="currentColor" />}
    {name !== 'face-no' && name !== 'face-yes' && (
      <>
        <circle cx="9" cy="9" r="2" fill="currentColor" />
        <circle cx="15" cy="9" r="2" fill="currentColor" />
      </>
    )}
    {name === 'face-negative' && (
      <path d="M8 16q4-4 8 0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    )}
    {name === 'face-neutral' && <path d="M8 16h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />}
    {(name === 'face-positive' || name === 'face-yes') && (
      <path d="M8 16q4 4 8 0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    )}
  </>
);

export const FaceNegativeShape = () => <FaceShape name="face-negative" />;
export const FaceNeutralShape = () => <FaceShape name="face-neutral" />;
export const FaceNoShape = () => <FaceShape name="face-no" />;
export const FacePositiveShape = () => <FaceShape name="face-positive" />;
export const FaceYesShape = () => <FaceShape name="face-yes" />;
