import { render, screen } from '@testing-library/react';
import { Video } from './index';

describe('Video', () => {
  it('renders a YouTube-compatible iframe with a default title', () => {
    render(<Video src="https://www.youtube.com/embed/example" />);

    const video = screen.getByTitle('Video player');
    expect(video).toHaveAttribute('src', 'https://www.youtube.com/embed/example');
    expect(video).toHaveAttribute('allowfullscreen');
    expect(video).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    expect(video).toHaveClass('video');
  });

  it('uses the supplied alt text as the iframe title', () => {
    render(<Video src="https://www.youtube.com/embed/example" alt="Example video" />);

    expect(screen.getByTitle('Example video')).toBeInTheDocument();
  });

  it('converts watch URLs before rendering', () => {
    render(<Video src="https://www.youtube.com/watch?v=0WsWJTnVg-M" alt="Watch video" />);

    expect(screen.getByTitle('Watch video')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/0WsWJTnVg-M',
    );
  });
});
