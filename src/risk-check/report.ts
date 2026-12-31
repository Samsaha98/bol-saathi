export const LINKS = [
  { id: 'a', label: 'Link A' },
  { id: 'a2', label: 'Link A2' },
  { id: 'b', label: 'Link B' },
] as const;

export const QUESTIONS = [
  { id: 'opens', label: '1. What opened?', options: ['Uber app', 'Website', 'Nothing'] },
  { id: 'drop', label: '2. Was the drop correct, with its name?', options: ['Yes, with name', 'Correct, no name', 'Wrong or missing'] },
  { id: 'pickup', label: '3. Was the pickup your current location?', options: ['Yes', 'No', 'Pickup was empty'] },
  { id: 'taps', label: '4. Taps until the Confirm screen?', options: ['0', '1', '2', '3', '4', '5 or more', 'Never reached'] },
  { id: 'setPickup', label: 'Did you have to tap "Set Pickup Location" before the drop appeared?', options: ['Yes', 'No'] },
  { id: 'missing', label: '5. What happened without Uber installed? (do this last)', options: ['Play Store', 'Website', 'Choice page', 'Nothing', 'Error'] },
] as const;

export const CHECKS = [
  { id: 'spoken', label: 'Was the spoken Hindi clear?', options: ['Yes', 'No', 'No sound'] },
  { id: 'location', label: 'Did location work?', options: ['Yes', 'No'] },
  { id: 'whatsappText', label: 'Did WhatsApp open with the message filled in?', options: ['Yes', 'No'] },
  { id: 'whatsappChat', label: 'With a number, did the right chat open?', options: ['Yes', 'No'] },
] as const;

export type Answers = Record<string, string>;

/** Plain text for the owner to send back. Unanswered items say so; nothing is guessed. */
export function buildReport(answers: Answers, phrases: readonly string[]): string {
  const answer = (key: string) => answers[key]?.trim() || 'not tested';
  const marks = phrases.map((_, i) => answers[`speech.${i}`]);
  const tested = marks.filter(Boolean).length;
  const correct = marks.filter((mark) => mark === 'Correct').length;
  return [
    'Phase 0 results',
    `Phone: ${answer('phone')}`,
    `Hindi speech: ${tested ? `${correct} correct of ${tested} tested` : 'not tested'}`,
    ...CHECKS.map((check) => `${check.label} ${answer(check.id)}`),
    ...LINKS.flatMap((link) => [
      '',
      link.label,
      ...QUESTIONS.map((question) => `${question.label} ${answer(`${link.id}.${question.id}`)}`),
    ]),
  ].join('\n');
}
