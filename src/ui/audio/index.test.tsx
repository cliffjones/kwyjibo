import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createAppStore } from '../../store';
import { setLightMode } from '../../store/actions';
import { Audio } from './index';

describe('Audio', () => {
  const renderAudio = (audio: React.ReactNode, lightMode = false) => {
    const store = createAppStore('/', {}, []);
    store.dispatch(setLightMode(lightMode));
    return render(<Provider store={store}>{audio}</Provider>);
  };

  it('renders a player iframe with a default title', () => {
    renderAudio(<Audio src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/example" />);

    const audio = screen.getByTitle('Audio player');
    const player = new URL(audio.getAttribute('src') ?? '');
    expect(player.origin + player.pathname).toBe('https://w.soundcloud.com/player/');
    expect(player.searchParams.get('auto_play')).toBe('true');
    expect(player.searchParams.get('visual')).toBe('false');
    expect(audio).toHaveAttribute('height', '20');
    expect(audio).toHaveAttribute('allow', 'autoplay; encrypted-media');
    expect(audio).toHaveClass('audio');
  });

  it('converts share links and uses alt text as the title', () => {
    renderAudio(
      <Audio src="https://soundcloud.com/adventuretimeofficial/dreams-and-smells" alt="Dreams and Smells" />,
      true,
    );

    const audio = screen.getByTitle('Dreams and Smells');
    const player = new URL(audio.getAttribute('src') ?? '');
    expect(player.searchParams.get('url')).toBe(
      'https://soundcloud.com/adventuretimeofficial/dreams-and-smells',
    );
    expect(player.searchParams.get('inverse')).toBe('false');
  });
});
