export interface OnboardingStep {
  id: string;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  targetSelector?: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    titleEn: 'Welcome to Jabir Letter Lab',
    titleAr: 'مرحبًا بك في مختبر ميزان الحروف',
    bodyEn: 'A computational reconstruction of Jabirian alchemical theory. This tool analyzes Arabic substance names using traditional letter balance systems to calculate elemental properties.',
    bodyAr: 'إعادة بناء حسابية لنظرية جابر الكيميائية. يحلل هذا المختبر أسماء المواد العربية باستخدام أنظمة ميزان الحروف التقليدية لحساب الخواص العنصرية.',
  },
  {
    id: 'single-analysis',
    titleEn: 'Single Analysis',
    titleAr: 'التحليل الفردي',
    bodyEn: 'Enter an Arabic substance name and select a letter system to analyze its elemental balance. Results show hot/cold and moist/dry values, dominant element, and distance from ideal balance.',
    bodyAr: 'أدخل اسم مادة عربية واختر نظام حروف لتحليل توازنها العنصري. تظهر النتائج قيم الحار/البارد والرطب/الجاف والعنصر المهيمن والمسافة من التوازن المثالي.',
    targetSelector: '[role="tab"][aria-controls="single-panel"]',
  },
  {
    id: 'compare-mode',
    titleEn: 'Compare Mode',
    titleAr: 'وضع المقارنة',
    bodyEn: 'Compare 2-3 substances side-by-side to study their relative properties. Visualize differences in elemental nature and qualities using charts and comparative summaries.',
    bodyAr: 'قارن بين 2-3 مواد جنبًا إلى جنب لدراسة خصائصها النسبية. تصور الاختلافات في الطبيعة العنصرية والصفات باستخدام المخططات والملخصات المقارنة.',
    targetSelector: '[role="tab"][aria-controls="compare-panel"]',
  },
  {
    id: 'history-notebook',
    titleEn: 'History & Lab Notebook',
    titleAr: 'التاريخ ودفتر المختبر',
    bodyEn: 'All analyses are automatically saved. Add research notes, tag entries, filter by properties, and export data as JSON or CSV. Use the lab notebook for detailed research observations.',
    bodyAr: 'يتم حفظ جميع التحليلات تلقائيًا. أضف ملاحظات بحثية ووسم الإدخالات والتصفية حسب الخصائص وتصدير البيانات بتنسيق JSON أو CSV. استخدم دفتر المختبر لملاحظات البحث التفصيلية.',
    targetSelector: '[role="tab"][aria-controls="history-panel"]',
  },
  {
    id: 'status-badges',
    titleEn: 'Status & System Info',
    titleAr: 'الحالة ومعلومات النظام',
    bodyEn: 'Status badges show whether you\'re using live backend data or demo mode, which letter system is active, and your most recent analysis.',
    bodyAr: 'تُظهر شارات الحالة ما إذا كنت تستخدم بيانات الخادم المباشرة أو الوضع التجريبي، وأي نظام حروف نشط، وأحدث تحليل لك.',
  },
  {
    id: 'shortcuts-theme',
    titleEn: 'Shortcuts & Customization',
    titleAr: 'الاختصارات والتخصيص',
    bodyEn: 'Use keyboard shortcuts (1, 2, 3 for tabs, Cmd/Ctrl+Enter to submit). Toggle dark mode for comfortable viewing. Access the glossary for term definitions.',
    bodyAr: 'استخدم اختصارات لوحة المفاتيح (1، 2، 3 للتبويبات، Cmd/Ctrl+Enter للإرسال). بدّل الوضع الداكن للعرض المريح. الوصول إلى المسرد لتعريفات المصطلحات.',
  },
];

const STORAGE_KEY = 'jabir-onboarding-seen';

export function hasSeenOnboarding(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markOnboardingSeen(): void {
  try {
    localStorage.setItem(STORAGE_KEY, 'true');
  } catch {
    console.warn('Failed to save onboarding status');
  }
}

export function resetOnboarding(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    console.warn('Failed to reset onboarding status');
  }
}
