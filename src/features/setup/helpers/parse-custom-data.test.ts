import { loadRemoteData } from '../../../helpers/load-remote-data';
import { parseCustomData } from './parse-custom-data';

vi.mock('../../../helpers/load-remote-data', () => ({
  loadRemoteData: vi.fn(),
}));

describe('parseCustomData', () => {
  it('parses local blocks directly into config and task data', async () => {
    await expect(
      parseCustomData('# Science\n\nWhat is gravity?\nA force that pulls objects together.'),
    ).resolves.toEqual([
      { mode: 'mix' },
      { topic: 'Science', task: 'What is gravity?', solution: 'A force that pulls objects together.' },
    ]);
  });

  it('loads and merges remote blocks in addition to local blocks', async () => {
    vi.mocked(loadRemoteData).mockResolvedValue([
      { title: 'Remote deck', mode: 'mix' },
      { task: 'Remote question?', solution: 'Remote answer.' },
    ]);

    await expect(parseCustomData('https://example.com/cards.k\n\n# Math\n\n2 + 2\n4')).resolves.toEqual([
      { title: 'Remote deck', mode: 'mix' },
      { task: 'Remote question?', solution: 'Remote answer.' },
      { topic: 'Math', task: '2 + 2', solution: '4' },
    ]);
  });

  it('preserves escaped headings on both sides of a remote reference', async () => {
    vi.mocked(loadRemoteData).mockResolvedValue([{}, { task: 'Remote' }]);

    await expect(parseCustomData('  # First\n\nhttps://example.com/cards.k\n\n  # Last')).resolves.toEqual([
      { mode: 'mix' },
      { topic: '', task: '  # First', solution: '' },
      { task: 'Remote' },
      { topic: '', task: '  # Last', solution: '' },
    ]);
  });

  it('normalizes local and remote modes', async () => {
    vi.mocked(loadRemoteData).mockResolvedValue([
      { mode: 'invalid' },
    ]);

    await expect(parseCustomData('{ mode: "table" }\n\nhttps://example.com/cards.k')).resolves.toEqual([
      { mode: 'mix' },
    ]);

    await expect(parseCustomData('{ mode: "invalid" }\n\nQuestion?')).resolves.toEqual([
      { mode: 'mix' },
      { topic: '', task: 'Question?', solution: '' },
    ]);
  });
});
