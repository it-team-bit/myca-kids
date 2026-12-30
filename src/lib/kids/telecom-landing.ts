import { z } from 'zod';
import { telecomLandingMessages } from './messages/telecom-landing';

export type StationNumber = 1 | 2 | 3 | 4;

export type RouteNodeId = 'start' | '1' | '2' | '3' | '4' | 'end';

export interface SignalRow {
  char: string;
  bits: readonly boolean[];
}

export const ALL_STATIONS: readonly StationNumber[] = [1, 2, 3, 4];

const ARABIC_DIACRITICS = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const CONTROL_CHARS = /[\u0000-\u001F\u007F]/g;

export function sanitizeKidMessage(raw: string, fallback = telecomLandingMessages.journey.defaultMessage): string {
  const cleaned = raw.replace(CONTROL_CHARS, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function textToSignalRows(message: string, maxChars = 4): SignalRow[] {
  const safe = sanitizeKidMessage(message);
  const letters = Array.from(safe.replace(ARABIC_DIACRITICS, '').replace(/\s+/g, '')).slice(0, maxChars);
  const effective = letters.length > 0 ? letters : Array.from('أهلا');

  return effective.map((char) => {
    const code = char.charCodeAt(0) & 0xff;
    const bits: boolean[] = [];
    for (let bit = 7; bit >= 0; bit -= 1) {
      bits.push(((code >> bit) & 1) === 1);
    }
    return { char, bits };
  });
}

const ROUTE_ADJACENCY: Record<RouteNodeId, readonly RouteNodeId[]> = {
  start: ['1', '2'],
  '1': ['3', '4'],
  '2': ['3', '4'],
  '3': ['end'],
  '4': ['end'],
  end: [],
};

export function initialRoutePath(): RouteNodeId[] {
  return ['start'];
}

export function nextRouteCandidates(path: readonly RouteNodeId[]): readonly RouteNodeId[] {
  const current = path[path.length - 1];
  if (!current) return [];
  return ROUTE_ADJACENCY[current];
}

export function isRouteComplete(path: readonly RouteNodeId[]): boolean {
  return path[path.length - 1] === 'end';
}

export function advanceRoutePath(path: readonly RouteNodeId[], target: RouteNodeId): RouteNodeId[] {
  const allowed = nextRouteCandidates(path);
  if (!allowed.includes(target)) return [...path];
  return [...path, target];
}

export function isRouteEdgeActive(path: readonly RouteNodeId[], from: RouteNodeId, to: RouteNodeId): boolean {
  for (let index = 0; index < path.length - 1; index += 1) {
    if (path[index] === from && path[index + 1] === to) return true;
  }
  return false;
}

export function isQuizAnswerCorrect(questionIndex: number, optionIndex: number): boolean {
  const question = telecomLandingMessages.station4.questions[questionIndex];
  if (!question) return false;
  return question.correctIndex === optionIndex;
}

export function nextIncompleteStation(completed: ReadonlySet<StationNumber>): StationNumber | null {
  for (const station of ALL_STATIONS) {
    if (!completed.has(station)) return station;
  }
  return null;
}

export function buildCourseInfoMessage(topics: readonly string[]): string {
  const cleanTopics = topics.map((topic) => topic.trim()).filter((topic) => topic.length > 0);
  const header = 'السلام عليكم، حاب أعرف تفاصيل كورس الاتصالات المتكاملة للأطفال.';
  if (cleanTopics.length === 0) {
    return `${header}\nشكرًا.`;
  }
  const lines = cleanTopics.map((topic) => `- ${topic}`).join('\n');
  return `${header}\nمحتاج أعرف عن:\n${lines}\nشكرًا.`;
}

export const telecomRegistrationSchema = z.object({
  parentName: z
    .string()
    .trim()
    .min(2, telecomLandingMessages.registration.errors.parentName)
    .max(80, telecomLandingMessages.registration.errors.parentName),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{8,20}$/, telecomLandingMessages.registration.errors.phone),
  childName: z
    .string()
    .trim()
    .min(2, telecomLandingMessages.registration.errors.childName)
    .max(60, telecomLandingMessages.registration.errors.childName),
  childAge: z
    .number()
    .int()
    .min(6, telecomLandingMessages.registration.errors.childAge)
    .max(12, telecomLandingMessages.registration.errors.childAge),
  consent: z.literal(true, {
    message: telecomLandingMessages.registration.errors.consent,
  }),
});

export type TelecomRegistrationInput = z.infer<typeof telecomRegistrationSchema>;

export function buildRegistrationMessage(data: TelecomRegistrationInput): string {
  return [
    'السلام عليكم، أرغب في تسجيل طفلي في كورس الاتصالات المتكاملة للأطفال:',
    `- اسم ولي الأمر: ${data.parentName.trim()}`,
    `- رقم الواتساب: ${data.phone.trim()}`,
    `- اسم الطفل: ${data.childName.trim()}`,
    `- عمر الطفل: ${data.childAge} سنة`,
  ].join('\n');
}

export interface MiniDemoSelection {
  sender: string;
  path: string;
  receiver: string;
}

export type MiniDemoValidation =
  | { ok: true; message: string }
  | { ok: false; missingField: 'sender' | 'path' | 'receiver'; error: string };

export function evaluateMiniDemo(selection: MiniDemoSelection): MiniDemoValidation {
  const sender = selection.sender.trim();
  const path = selection.path.trim();
  const receiver = selection.receiver.trim();

  if (!sender) {
    return {
      ok: false,
      missingField: 'sender',
      error: telecomLandingMessages.home.miniDemo.missingSender,
    };
  }
  if (!path) {
    return {
      ok: false,
      missingField: 'path',
      error: telecomLandingMessages.home.miniDemo.missingPath,
    };
  }
  if (!receiver) {
    return {
      ok: false,
      missingField: 'receiver',
      error: telecomLandingMessages.home.miniDemo.missingReceiver,
    };
  }

  return {
    ok: true,
    message: telecomLandingMessages.home.miniDemo.success(sender, path, receiver),
  };
}

export function miniDemoSelectionLine(selection: MiniDemoSelection): string {
  const { selectionEmpty, selectionLine } = telecomLandingMessages.home.miniDemo;
  const pick = (value: string) => value.trim() || selectionEmpty;
  return selectionLine(pick(selection.sender), pick(selection.path), pick(selection.receiver));
}

export function extractAnchorId(href: string): string | null {
  const hashIndex = href.indexOf('#');
  if (hashIndex === -1) return null;
  const id = href.slice(hashIndex + 1).trim();
  return id.length > 0 ? id : null;
}

export const TELECOM_WHATSAPP_NUMBER = '962797435966';

const DEFAULT_TELECOM_SITE_URL = 'https://kids.my-communication.com';

export function buildTelecomWhatsAppHref(options?: {
  pagePath?: string;
  customMessage?: string;
  siteUrl?: string;
}): string {
  const baseOrigin = (options?.siteUrl || DEFAULT_TELECOM_SITE_URL).replace(/\/+$/, '');
  const cleanPath = options?.pagePath?.startsWith('/')
    ? options.pagePath
    : '/kids/landing/telecom';
  const pageUrl = `${baseOrigin}${cleanPath}`;
  const text =
    options?.customMessage?.trim() ||
    [
      'أهلًا يا أبطال اتصالاتي! 👋🚀',
      'أتواصل معكم من صفحة: كورس الاتصالات المتكاملة للأطفال (من 6 إلى 12 سنة)',
      'حاب أعرف تفاصيل أكثر عن الكورس والمواعيد!',
      pageUrl,
    ].join('\n');

  return `https://wa.me/${TELECOM_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export const FLOATS_REVEAL_AFTER = 0.3;

const FLOAT_BOTTOM_OFFSET = 20;
const FLOAT_CTA_HEIGHT = 36;
const FLOAT_WHATSAPP_SIZE = 44;
const FLOAT_GAP = 8;

export const TELECOM_LAUNCHER_OFFSET_Y =
  FLOAT_BOTTOM_OFFSET + FLOAT_CTA_HEIGHT + FLOAT_GAP + FLOAT_WHATSAPP_SIZE + FLOAT_GAP;

export function pageScrollProgress(
  scrollY: number,
  scrollHeight: number,
  viewportHeight: number,
): number {
  const scrollable = scrollHeight - viewportHeight;
  if (!(scrollable > 0)) return 0;
  return Math.min(1, Math.max(0, scrollY / scrollable));
}
