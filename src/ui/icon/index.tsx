import { useId } from 'react';
import { IconName } from './types';

export const Icon = ({ name }: { name: IconName }) => {
  const maskId = useId();

  return (
    <svg className="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none">
      {name === 'check' && (
        <path d="m4 12 5 9L20 3" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      )}

      {name === 'deck' && (
        <g fill="currentColor">
          <path d="M13.84 2.56 C14.96 2.11 16.08 2.22 16.97 2.89 L22.11 6.58 C23.00 7.25 22.78 8.14 21.66 8.59 L9.60 13.17 C8.48 13.61 7.37 13.50 6.47 12.83 L1.89 9.26 C1.00 8.59 1.22 7.70 2.34 7.25 Z" />
          <path d="M1.34 10.49 L6.47 14.51 C7.37 15.18 8.48 15.29 9.60 14.84 L21.66 10.26 C22.22 10.04 22.55 9.71 22.78 9.37 L22.78 10.60 C22.55 10.93 22.22 11.27 21.66 11.49 L9.60 16.07 C8.48 16.52 7.37 16.41 6.47 15.74 L1.34 11.72 Z" />
          <path d="M1.34 12.94 L6.47 16.96 C7.37 17.63 8.48 17.75 9.60 17.30 L21.66 12.72 C22.22 12.50 22.55 12.16 22.78 11.83 L22.78 13.06 C22.55 13.39 22.22 13.73 21.66 13.95 L9.60 18.53 C8.48 18.97 7.37 18.86 6.47 18.19 L1.34 14.17 Z" />
          <path d="M1.34 15.40 L6.47 19.42 C7.37 20.09 8.48 20.20 9.60 19.76 L21.66 15.18 C22.22 14.95 22.55 14.62 22.78 14.28 L22.78 15.51 C22.55 15.85 22.22 16.18 21.66 16.41 L9.60 20.98 C8.48 21.43 7.37 21.32 6.47 20.65 L1.34 16.63 Z" />
          <path d="M1.34 17.86 L6.47 21.88 C7.37 22.55 8.48 22.66 9.60 22.21 L21.66 17.63 C22.22 17.41 22.55 17.08 22.78 16.74 L22.78 17.97 C22.55 18.30 22.22 18.64 21.66 18.86 L9.60 23.44 C8.48 23.89 7.37 23.78 6.47 23.11 L1.34 19.09 Z" />
        </g>
      )}

      {name.startsWith('face-') && (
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
      )}

      {name === 'flame' && (
        <path
          d="M12 2c.5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5A2.5 2.5 0 0 0 11 11c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6zM12 13.5c-.65 1.7-2.25 2.85-2.25 4.65C9.75 19.6 10.8 21 12 21s2.25-1.4 2.25-2.85c0-1.8-1.6-2.95-2.25-4.65z"
          fill="currentColor"
          fillRule="evenodd"
        />
      )}

      {name === 'globe' && (
        <g transform="matrix(1.3 0 0 1.3 -4.25 -4.25)">
          <path
            d="M5.5 16.5H19.5M5.5 8.5H19.5M4.5 12.5H20.5M12.5 20.5C12.5 20.5 8 18.5 8 12.5C8 6.5 12.5 4.5 12.5 4.5M12.5 4.5C12.5 4.5 17 6.5 17 12.5C17 18.5 12.5 20.5 12.5 20.5M12.5 4.5V20.5M20.5 12.5C20.5 16.9183 16.9183 20.5 12.5 20.5C8.08172 20.5 4.5 16.9183 4.5 12.5C4.5 8.08172 8.08172 4.5 12.5 4.5C16.9183 4.5 20.5 8.08172 20.5 12.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
          ></path>
        </g>
      )}

      {name === 'heart' && (
        <path
          d="M12 23 C6 16 0 11 0 6 C0 2 4 0 7 0 C9 0 11 2 12 4 C13 2 15 0 17 0 C20 0 24 2 24 6 C24 11 18 16 12 23 Z"
          fill="currentColor"
        />
      )}

      {name === 'help' && (
        <>
          <mask id={maskId} maskUnits="userSpaceOnUse">
            <rect width="24" height="24" fill="white" />
            <path
              d="M7.2 8 L7.2 7.6 C7.2 5.7 9 4.6 12 4.6 C15 4.6 16.8 5.7 16.8 7.6 C16.8 9.2 15.5 10.3 14 11.3 C13 12 12.2 12.5 12.2 13 L12.2 14.6"
              stroke="black"
              strokeWidth="3.2"
            />
            <circle cx="12.2" cy="18.6" r="1.65" fill="black" />
          </mask>
          <circle cx="12" cy="12" r="12" fill="currentColor" mask={`url(#${maskId})`} />
        </>
      )}

      {name === 'moon' && (
        <path
          d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z"
          transform="translate(12 12) scale(1.4) translate(-12 -12)"
          fill="currentColor"
        />
      )}

      {name === 'point-down' && <polygon points="2,6 22,6 12,22" fill="currentColor" />}

      {name === 'point-right' && <polygon points="6,2 22,12 6,22" fill="currentColor" />}

      {name === 'reset' && (
        <>
          <path
            d="M13.656854 2.343146a8 8 0 1 1-9.67033024-1.26507532"
            transform="rotate(90 12 12) matrix(0 1 1 0 4 4)"
            fillRule="evenodd"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m4 1v4h-4"
            transform="rotate(90 12 12) matrix(0 1 1 0 4 4) matrix(1 0 0 -1 0 6)"
            fillRule="evenodd"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {name === 'share' && (
        <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4" />
        </g>
      )}

      {name === 'sun' && (
        <>
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="3" />
          <path
            d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}

      {name === 'tile' && (
        <path
          d="M12.885 2.77 16.615 10.23 Q17.5 12 16.615 13.77 L12.885 21.23 Q12 23 11.115 21.23 L7.385 13.77 Q6.5 12 7.385 10.23 L11.115 2.77 Q12 1 12.885 2.77Z"
          fill="currentColor"
        />
      )}

      {name === 'x' && <path d="m4 4 16 16M20 4 4 20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />}
    </svg>
  );
};
