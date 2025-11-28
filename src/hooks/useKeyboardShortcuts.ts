import { useEffect } from 'react';

interface KeyboardShortcutsConfig {
  onTab1?: () => void;
  onTab2?: () => void;
  onTab3?: () => void;
  onSubmit?: () => void;
  enabled?: boolean;
}

export function useKeyboardShortcuts(config: KeyboardShortcutsConfig) {
  const {
    onTab1,
    onTab2,
    onTab3,
    onSubmit,
    enabled = true,
  } = config;

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isTextInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      if (isTextInput && event.key !== 'Enter') {
        return;
      }

      if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
        if (event.key === '1' && onTab1) {
          event.preventDefault();
          onTab1();
        } else if (event.key === '2' && onTab2) {
          event.preventDefault();
          onTab2();
        } else if (event.key === '3' && onTab3) {
          event.preventDefault();
          onTab3();
        }
      }

      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && onSubmit) {
        if (!isTextInput || (target.tagName === 'INPUT' && (target as HTMLInputElement).type !== 'textarea')) {
          event.preventDefault();
          onSubmit();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, onTab1, onTab2, onTab3, onSubmit]);
}

export const KEYBOARD_SHORTCUTS_HELP = [
  { key: 'Alt+1', description: 'Switch to Single Analysis tab', ar: 'التبديل إلى تبويب التحليل الفردي' },
  { key: 'Alt+2', description: 'Switch to Compare tab', ar: 'التبديل إلى تبويب المقارنة' },
  { key: 'Alt+3', description: 'Switch to History & Notes tab', ar: 'التبديل إلى تبويب السجل والملاحظات' },
  { key: 'Ctrl/Cmd+Enter', description: 'Submit analysis form', ar: 'إرسال نموذج التحليل' },
];
