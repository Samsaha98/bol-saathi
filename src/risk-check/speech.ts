interface RecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}
interface Recognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}
type RecognitionConstructor = new () => Recognition;

function recognitionConstructor(): RecognitionConstructor | undefined {
  const w = window as unknown as Record<string, RecognitionConstructor | undefined>;
  return w['SpeechRecognition'] ?? w['webkitSpeechRecognition'];
}

export const canListen = () => recognitionConstructor() !== undefined;

let current: Recognition | null = null;

/** Resolves with the heard text. Rejects with a plain message that is safe to show. */
export function listen(lang: string): Promise<string> {
  current?.abort();
  return new Promise((resolve, reject) => {
    const Constructor = recognitionConstructor();
    if (!Constructor) return reject(new Error('This browser cannot listen. Please use Chrome.'));
    const recognition = new Constructor();
    current = recognition;
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => resolve(event.results[0]?.[0]?.transcript ?? '');
    recognition.onerror = ({ error }) => {
      const messages: Record<string, string> = {
        'not-allowed': 'The microphone is blocked. Allow it in the site settings, then try again.',
        'no-speech': 'Nothing was heard. Please try again.',
        network: 'Listening needs the internet. Check your connection and try again.',
      };
      reject(new Error(messages[error] ?? 'Listening stopped. Please try again.'));
    };
    // Runs after a result or error too, where it has no effect.
    recognition.onend = () => reject(new Error('Nothing was heard. Please try again.'));
    recognition.start();
  });
}

export function speak(text: string, onProblem: () => void): void {
  if (!('speechSynthesis' in window)) return onProblem();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'hi-IN';
  utterance.rate = 0.9;
  utterance.onerror = onProblem;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}
