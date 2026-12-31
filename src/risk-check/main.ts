import '../ui/tokens.css';
import '../ui/base.css';
import { UBER_CLIENT_ID } from '../config';
import { normaliseIndianMobile, whatsappLink } from '../features/family-share/whatsapp';
import { schemeLink, universalLink, type Place } from '../features/ride-handoff/links';
import { buildReport, CHECKS, LINKS, QUESTIONS, type Answers } from './report';
import { canListen, listen, speak } from './speech';

const STORE = 'phase0-answers';
const DROP: Place = {
  name: 'India Gate',
  address: 'India Gate, New Delhi, Delhi',
  latitude: 28.612912,
  longitude: 77.22951,
};
const PHRASES = [
  'इंडिया गेट जाना है',
  'एम्स अस्पताल ले चलो',
  'नई दिल्ली रेलवे स्टेशन',
  'करोल बाग़ जाना है',
  'चांदनी चौक ले चलो',
  'लाजपत नगर मार्केट',
  'नोएडा सेक्टर अठारह',
  'गुरुग्राम साइबर सिटी',
  'अक्षरधाम मंदिर जाना है',
  'सफदरजंग अस्पताल ले चलो',
];
const MESSAGE = 'Namaste. Mujhe India Gate, New Delhi jaana hai. Kya aap ride book kar sakte hain? (Yeh ek test message hai.)';

function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element: ${id}`);
  return element as T;
}

function loadAnswers(): Answers {
  try {
    return JSON.parse(localStorage.getItem(STORE) ?? '{}') as Answers;
  } catch {
    return {};
  }
}

let answers = loadAnswers();

// Answers are kept because Android may close this page while Uber is open.
function save(key: string, value: string): void {
  answers[key] = value;
  try {
    localStorage.setItem(STORE, JSON.stringify(answers));
  } catch {
    byId('results-status').textContent = 'Answers cannot be saved on this phone. Do not close this page.';
  }
}

function choice(key: string, label: string, options: readonly string[]): HTMLElement {
  const wrapper = document.createElement('label');
  wrapper.className = 'field';
  wrapper.append(label);
  const select = document.createElement('select');
  select.name = key;
  select.append(new Option('Not tested', ''), ...options.map((option) => new Option(option, option)));
  select.value = answers[key] ?? '';
  select.addEventListener('change', () => save(key, select.value));
  wrapper.append(select);
  return wrapper;
}

function setUpSpeech(): void {
  const list = byId('phrases');
  if (!canListen()) {
    byId('speech-status').textContent = 'This browser cannot listen. Please open this page in Chrome.';
  }
  PHRASES.forEach((phrase, index) => {
    const item = document.createElement('li');
    const text = document.createElement('p');
    text.lang = 'hi';
    text.className = 'phrase';
    text.textContent = phrase;
    const heard = document.createElement('p');
    heard.setAttribute('role', 'status');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `Speak phrase ${index + 1}`;
    button.disabled = !canListen();
    button.addEventListener('click', async () => {
      heard.textContent = 'Listening…';
      try {
        heard.textContent = `Heard: ${await listen('hi-IN')}`;
      } catch (error) {
        heard.textContent = (error as Error).message;
      }
    });
    item.append(text, button, heard, choice(`speech.${index}`, `Was phrase ${index + 1} right?`, ['Correct', 'Wrong']));
    list.append(item);
  });
}

function setUpSpokenHindi(): void {
  byId('speak').addEventListener('click', () => {
    const status = byId('speak-status');
    status.textContent = 'Playing. If you hear nothing, check the volume.';
    speak('इंडिया गेट, नई दिल्ली। सही है?', () => {
      status.textContent = 'This phone could not speak Hindi.';
    });
  });
}

function setUpLocation(): void {
  byId('locate').addEventListener('click', () => {
    const status = byId('location-status');
    if (!('geolocation' in navigator)) {
      status.textContent = 'This browser cannot find your location.';
      return;
    }
    status.textContent = 'Finding your location…';
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        status.textContent = `Location found, accurate to about ${Math.round(coords.accuracy)} metres.`;
      },
      (error) => {
        status.textContent =
          error.code === error.PERMISSION_DENIED
            ? 'Location is blocked. Allow it in the site settings, then try again.'
            : 'Location was not found. Move near a window and try again.';
      },
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  });
}

function setUpHandoff(): void {
  const clientId = UBER_CLIENT_ID;
  byId('client-id-warning').hidden = clientId !== '';
  const hrefs = {
    a: universalLink(DROP, { clientId }),
    a2: universalLink(DROP, { clientId, pickup: 'my_location' }),
    b: schemeLink(DROP, { clientId }),
  };
  const number = byId<HTMLInputElement>('family-number');

  // Links to other apps get an address only after the destination is confirmed.
  const setConfirmed = (confirmed: boolean) => {
    byId('handoff').hidden = !confirmed;
    for (const { id } of LINKS) {
      const link = byId<HTMLAnchorElement>(`link-${id}`);
      if (confirmed) link.href = hrefs[id];
      else link.removeAttribute('href');
    }
    updateWhatsapp(confirmed);
  };
  const updateWhatsapp = (confirmed: boolean) => {
    const link = byId<HTMLAnchorElement>('link-whatsapp');
    const normalised = normaliseIndianMobile(number.value);
    const invalid = number.value.trim() !== '' && !normalised;
    byId('number-status').textContent = invalid ? 'Enter a 10-digit Indian mobile number, or leave this empty.' : '';
    if (confirmed && !invalid) link.href = whatsappLink(MESSAGE, normalised ?? undefined);
    else link.removeAttribute('href');
  };

  byId('confirm-yes').addEventListener('click', () => {
    setConfirmed(true);
    byId('confirm-status').textContent = 'Confirmed. The Uber and WhatsApp tests are open below.';
  });
  byId('confirm-no').addEventListener('click', () => {
    setConfirmed(false);
    byId('confirm-status').textContent = 'Not confirmed. Uber and WhatsApp stay closed.';
  });
  number.addEventListener('input', () => updateWhatsapp(true));
  setConfirmed(false);
}

function setUpResults(): void {
  for (const check of CHECKS) byId(`check-${check.id}`).append(choice(check.id, check.label, check.options));
  for (const link of LINKS) {
    byId(`questions-${link.id}`).append(
      ...QUESTIONS.map((question) => choice(`${link.id}.${question.id}`, question.label, question.options)),
    );
  }
  const phone = byId<HTMLInputElement>('phone');
  phone.value = answers['phone'] ?? '';
  phone.addEventListener('input', () => save('phone', phone.value));

  byId('copy').addEventListener('click', async () => {
    const report = buildReport(answers, PHRASES);
    const output = byId<HTMLTextAreaElement>('report');
    output.value = report;
    byId('report-field').hidden = false;
    try {
      await navigator.clipboard.writeText(report);
      byId('results-status').textContent = 'Copied. Paste it into your chat with Claude.';
    } catch {
      byId('results-status').textContent = 'Could not copy. Select the text below and copy it yourself.';
    }
  });
  byId('clear').addEventListener('click', () => {
    if (!confirm('Delete all answers saved on this phone?')) return;
    answers = {};
    localStorage.removeItem(STORE);
    location.reload();
  });
}

setUpSpeech();
setUpSpokenHindi();
setUpLocation();
setUpResults();
setUpHandoff();
