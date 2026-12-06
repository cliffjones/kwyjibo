import { render, screen } from '@testing-library/react';
import { Audio } from './index';

describe('Audio', () => {
  it('renders a player iframe with a default title', () => {
    render(<Audio src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/example" />);

    const audio = screen.getByTitle('Audio player');
    expect(audio).toHaveAttribute('src', expect.stringContaining('w.soundcloud.com/player/'));
    expect(audio).toHaveAttribute('height', '166');
    expect(audio).toHaveAttribute('allow', 'autoplay; encrypted-media');
    expect(audio).toHaveClass('audio');
  });

  it('converts share links and uses alt text as the title', () => {
    render(<Audio src="https://soundcloud.com/adventuretimeofficial/dreams-and-smells" alt="Dreams and Smells" />);

    const audio = screen.getByTitle('Dreams and Smells');
    const player = new URL(audio.getAttribute('src') ?? '');
    expect(player.searchParams.get('url')).toBe(
      'https://soundcloud.com/adventuretimeofficial/dreams-and-smells',
    );
  });
});
