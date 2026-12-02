import { render } from '@testing-library/react';
import { Icon } from './index';

describe('Icon', () => {
  it('renders a basic SVG container for supported icon names', () => {
    const names = [
      'check',
      'face-no',
      'face-yes',
      'flame',
      'moon',
      'point-down',
      'point-right',
      'reset',
      'sun',
      'tile',
      'x',
    ] as const;

    names.forEach((name) => {
      const { container, unmount } = render(<Icon name={name} />);
      const svg = container.querySelector('svg');

      expect(svg).toBeInTheDocument();
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg).toHaveClass('icon');
      unmount();
    });
  });

  it('uses a distinct cutout mask for each help icon', () => {
    const { container } = render(
      <>
        <Icon name="help" />
        <Icon name="help" />
      </>,
    );
    const icons = container.querySelectorAll('svg');
    const masks = container.querySelectorAll('mask');

    expect(masks).toHaveLength(2);
    expect(masks[0].id).not.toBe(masks[1].id);
    icons.forEach((icon, index) => {
      expect(icon.querySelector('circle[fill="currentColor"]')).toHaveAttribute('mask', `url(#${masks[index].id})`);
      expect(masks[index].querySelector('path')).toHaveAttribute('stroke', 'black');
      expect(masks[index].querySelector('circle')).toHaveAttribute('fill', 'black');
    });
  });
});
