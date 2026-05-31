import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import { MemoryRouter } from 'react-router';
import Home from './Home';

describe('Home', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(
      'starwords-progress',
      JSON.stringify({
        currentWeek: 1,
        words: [
          {
            wordId: 'w1-1',
            learned: true,
            score: 95,
            attempts: 1,
            lastAttemptAt: new Date().toISOString(),
          },
        ],
        streakDays: 1,
        lastLearnedDate: new Date().toISOString().split('T')[0],
        achievements: [],
        settings: { voiceSpeed: 0.8, difficulty: 'easy' },
      })
    );
  });

  test('renders achievement icons without broken image placeholders', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByText('初次启航')).toBeTruthy();
    expect(screen.getByText('完美发音')).toBeTruthy();
    expect(screen.queryByRole('img', { name: '初次启航' })).toBeNull();
    expect(screen.queryByRole('img', { name: '完美发音' })).toBeNull();
  });
});
