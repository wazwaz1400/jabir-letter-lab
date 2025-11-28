export type IssueSeverity = 'info' | 'warning' | 'error';
export type IssueId = 'too_short' | 'too_long' | 'unknown_chars' | 'suspicious_pattern' | 'empty';

export interface NameIssue {
  id: IssueId;
  severity: IssueSeverity;
  messageEn: string;
  messageAr: string;
}

export interface NameDiagnostics {
  issues: NameIssue[];
}

const ARABIC_LETTER_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 50;
const REPEATED_CHAR_THRESHOLD = 4;

const COMMON_ARABIC_LETTERS = [
  'ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ',
  'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', 'ى', 'ة', 'ء', 'آ', 'أ', 'إ', 'ؤ', 'ئ'
];

function hasRepeatedCharacters(text: string): boolean {
  for (let i = 0; i <= text.length - REPEATED_CHAR_THRESHOLD; i++) {
    const char = text[i];
    let count = 1;
    for (let j = i + 1; j < text.length; j++) {
      if (text[j] === char) {
        count++;
        if (count >= REPEATED_CHAR_THRESHOLD) {
          return true;
        }
      } else {
        break;
      }
    }
  }
  return false;
}

function hasUnknownCharacters(text: string): boolean {
  for (const char of text) {
    if (char === ' ') continue;
    if (!ARABIC_LETTER_REGEX.test(char)) {
      return true;
    }
  }
  return false;
}

export function analyzeNameInput(name: string, systemId?: string): NameDiagnostics {
  const issues: NameIssue[] = [];
  const trimmed = name.trim();

  if (!trimmed) {
    issues.push({
      id: 'empty',
      severity: 'error',
      messageEn: 'Name cannot be empty',
      messageAr: 'لا يمكن أن يكون الاسم فارغًا'
    });
    return { issues };
  }

  if (trimmed.length < MIN_NAME_LENGTH) {
    issues.push({
      id: 'too_short',
      severity: 'warning',
      messageEn: `Name is very short (minimum ${MIN_NAME_LENGTH} letters recommended)`,
      messageAr: `الاسم قصير جدًا (يوصى بـ ${MIN_NAME_LENGTH} حرف على الأقل)`
    });
  }

  if (trimmed.length > MAX_NAME_LENGTH) {
    issues.push({
      id: 'too_long',
      severity: 'warning',
      messageEn: `Name is very long (maximum ${MAX_NAME_LENGTH} characters recommended)`,
      messageAr: `الاسم طويل جدًا (يوصى بـ ${MAX_NAME_LENGTH} حرفًا كحد أقصى)`
    });
  }

  if (hasUnknownCharacters(trimmed)) {
    issues.push({
      id: 'unknown_chars',
      severity: 'info',
      messageEn: 'Contains non-Arabic characters that may be ignored',
      messageAr: 'يحتوي على أحرف غير عربية قد يتم تجاهلها'
    });
  }

  if (hasRepeatedCharacters(trimmed)) {
    issues.push({
      id: 'suspicious_pattern',
      severity: 'info',
      messageEn: 'Contains repeated characters which may affect results',
      messageAr: 'يحتوي على أحرف متكررة قد تؤثر على النتائج'
    });
  }

  return { issues };
}

export function hasBlockingIssues(diagnostics: NameDiagnostics): boolean {
  return diagnostics.issues.some(issue => issue.severity === 'error');
}

export function getHighestSeverity(diagnostics: NameDiagnostics): IssueSeverity | null {
  if (diagnostics.issues.length === 0) return null;
  
  if (diagnostics.issues.some(i => i.severity === 'error')) return 'error';
  if (diagnostics.issues.some(i => i.severity === 'warning')) return 'warning';
  return 'info';
}
