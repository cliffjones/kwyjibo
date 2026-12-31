import { useId } from 'react';

export const HelpShape = () => {
  const maskId = useId();

  return (
    <>
      <mask id={maskId} maskUnits="userSpaceOnUse">
        <rect fill="white" width="24" height="24" />
        <path
          stroke="black"
          strokeWidth="3.2"
          d="M7.2,8 L7.2,7.6 C7.2,5.7 9,4.6 12,4.6 C15,4.6 16.8,5.7 16.8,7.6 C16.8,9.2 15.5,10.3 14,11.3 C13,12 12.2,12.5 12.2,13 L12.2,14.6"
        />
        <circle fill="black" cx="12.2" cy="18.6" r="1.65" />
      </mask>
      <circle fill="currentColor" mask={`url(#${maskId})`} cx="12" cy="12" r="12" />
    </>
  );
};
