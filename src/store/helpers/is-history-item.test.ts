import { isHistoryItem } from './is-history-item';

describe('isHistoryItem', () => {
  const item = { time: 100, type: 'choice', topic: 'Science', task: 'Question', rating: 3 };

  it('accepts entries with an optional string response', () => {
    expect(isHistoryItem(item)).toBe(true);
    expect(isHistoryItem({ ...item, response: 'Answer' })).toBe(true);
  });

  it('rejects invalid entries', () => {
    expect(isHistoryItem(null)).toBe(false);
    expect(isHistoryItem({ ...item, time: '100' })).toBe(false);
    expect(isHistoryItem({ ...item, response: 1 })).toBe(false);
    expect(isHistoryItem({ ...item, task: undefined })).toBe(false);
  });
});
