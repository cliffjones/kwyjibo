import { Fragment, type ReactNode } from 'react';

// Converts runs of spaces into line breaks or gaps while preserving indentation.
export const renderText = (value: string): ReactNode[] => {
  const lines = value.split(/( {2} *)/g);
  return lines.map((part, index) => {
    if (index % 2 === 0) {
      return part;
    }

    // Preserve indentation after the line break, since HTML collapses regular spaces.
    const spaceCount = part.startsWith('   ') && !part.startsWith('    ') ? 3 : 2;
    return (
      <Fragment key={index}>
        {spaceCount === 2 ? <br /> : <div className="content-gap"></div>}
        {part.slice(spaceCount).replaceAll(' ', '\u00a0')}
      </Fragment>
    );
  });
};
