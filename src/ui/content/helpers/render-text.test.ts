import { render } from '@testing-library/react';
import { createElement } from 'react';
import { renderText } from './render-text';

describe('renderText', () => {
  it('renders two spaces as a line break and three as an empty gap', () => {
    const { container } = render(createElement('div', null, renderText('First  Second   Third')));

    expect(container.querySelectorAll('br')).toHaveLength(1);
    expect(container.querySelector('.content-gap')).toBeEmptyDOMElement();
    expect(container.textContent).toBe('FirstSecondThird');
  });

  it('preserves indentation after a line break using non-breaking spaces', () => {
    const { container } = render(createElement('div', null, renderText('First    Second')));

    expect(container.querySelector('br')).not.toBeNull();
    expect(container.textContent).toBe('First\u00a0\u00a0Second');
  });
});
