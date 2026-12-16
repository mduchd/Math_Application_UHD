export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  messages: ChatTurn[];
  userQuery: string;
  studentName: string;
  gradeLabel: string;
}

export class InvalidChatRequestError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 413,
  ) {
    super(message);
  }
}

const MAX_BODY_CHARS = 64_000;
const MAX_HISTORY = 6;
const MAX_USER_CHARS = 1_000;
const MAX_ASSISTANT_CHARS = 2_000;
const MAX_NAME_CHARS = 60;
// Dùng constructor vì cờ `u` dạng literal cần target ES2015, còn web đang biên dịch ES5.
const NOT_NAME_CHARS = new RegExp("[^\\p{L}\\p{M}\\p{N} .'-]", 'gu');

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseTurn(value: unknown): ChatTurn {
  if (!isRecord(value) || typeof value.content !== 'string') {
    throw new InvalidChatRequestError('Vui lòng cung cấp nội dung tin nhắn hợp lệ.', 400);
  }
  // Client chỉ được gửi lời của bé và lời Cú Bi; `system` do server tự dựng.
  if (value.role !== 'user' && value.role !== 'assistant') {
    throw new InvalidChatRequestError('Vai trò tin nhắn không hợp lệ.', 400);
  }
  return { role: value.role, content: value.content };
}

function sanitizeName(value: unknown): string {
  if (typeof value !== 'string') return '';
  // Tên được chèn vào system prompt: chỉ giữ chữ, số, khoảng trắng và vài dấu thường gặp trong tên.
  return value
    .normalize('NFC')
    .replace(NOT_NAME_CHARS, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME_CHARS);
}

export function parseChatRequest(rawBody: string): ChatRequest {
  if (rawBody.length > MAX_BODY_CHARS) {
    throw new InvalidChatRequestError('Tin nhắn dài quá rồi, bé viết ngắn lại nhé.', 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    throw new InvalidChatRequestError('Vui lòng cung cấp nội dung tin nhắn hợp lệ.', 400);
  }
  if (!isRecord(body) || !Array.isArray(body.messages) || body.messages.length === 0) {
    throw new InvalidChatRequestError('Vui lòng cung cấp nội dung tin nhắn hợp lệ.', 400);
  }

  const turns = body.messages.map(parseTurn);
  const last = turns[turns.length - 1];
  if (last.role !== 'user' || !last.content.trim()) {
    throw new InvalidChatRequestError('Vui lòng cung cấp nội dung tin nhắn hợp lệ.', 400);
  }
  if (last.content.length > MAX_USER_CHARS) {
    throw new InvalidChatRequestError('Tin nhắn dài quá rồi, bé viết ngắn lại nhé.', 413);
  }

  const context = isRecord(body.studentContext) ? body.studentContext : {};
  const name = sanitizeName(context.name);
  const grade = context.gradeLevel;

  return {
    messages: turns.slice(-MAX_HISTORY).map((turn) => ({
      role: turn.role,
      content: turn.content.slice(0, turn.role === 'user' ? MAX_USER_CHARS : MAX_ASSISTANT_CHARS),
    })),
    userQuery: last.content,
    studentName: name ? `Bạn nhỏ "${name}"` : 'bé',
    gradeLabel:
      typeof grade === 'number' && Number.isInteger(grade) && grade >= 1 && grade <= 5
        ? `Lớp ${grade}`
        : 'Tiểu học (Lớp 1 - 5)',
  };
}
