import { expect, it } from 'vitest';
import { buildReport } from '../../src/risk-check/report';

it('says "not tested" instead of guessing', () => {
  const report = buildReport({}, ['x', 'y']);
  expect(report).toContain('Hindi speech: not tested');
  expect(report).toContain('1. What opened? not tested');
});
it('counts only the phrases that were marked', () => {
  const report = buildReport({ 'speech.0': 'Correct', 'speech.1': 'Wrong', 'a.opens': 'Uber app' }, ['x', 'y', 'z']);
  expect(report).toContain('1 correct of 2 tested');
  expect(report).toContain('Link A\n1. What opened? Uber app');
});
