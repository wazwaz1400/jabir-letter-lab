export interface BilingualText {
  en: string;
  ar: string;
}

export const UI_TEXT = {
  appTitle: {
    en: 'Jabir Letter Lab',
    ar: 'مختبر ميزان الحروف – عقل جابر'
  },
  appSubtitle: {
    en: 'Alchemical Letter Balance Analysis – Research Console',
    ar: 'تحليل ميزان الحروف الكيميائي – وحدة البحث'
  },
  appTagline: {
    en: 'Computational reconstruction of Jabirian theory for research purposes',
    ar: 'إعادة بناء حسابية لنظرية جابر للأغراض البحثية'
  },
  
  tabs: {
    singleAnalysis: {
      en: 'Single Analysis',
      ar: 'تحليل واحد'
    },
    compare: {
      en: 'Compare',
      ar: 'مقارنة'
    },
    history: {
      en: 'History & Notes',
      ar: 'السجل والملاحظات'
    }
  },
  
  buttons: {
    analyze: {
      en: 'Analyze Balance',
      ar: 'تحليل الميزان'
    },
    reset: {
      en: 'Reset',
      ar: 'إعادة تعيين'
    },
    export: {
      en: 'Export',
      ar: 'تصدير'
    },
    clear: {
      en: 'Clear',
      ar: 'مسح'
    },
    close: {
      en: 'Close',
      ar: 'إغلاق'
    },
    retry: {
      en: 'Retry',
      ar: 'إعادة المحاولة'
    },
    filter: {
      en: 'Filter',
      ar: 'تصفية'
    },
    sort: {
      en: 'Sort',
      ar: 'ترتيب'
    },
    copy: {
      en: 'Copy',
      ar: 'نسخ'
    },
    insertSummary: {
      en: 'Insert Last Analysis',
      ar: 'إدراج آخر تحليل'
    }
  },
  
  labels: {
    substanceName: {
      en: 'Substance Name',
      ar: 'اسم المادة'
    },
    letterSystem: {
      en: 'Letter System',
      ar: 'نظام الحروف'
    },
    dominantElement: {
      en: 'Dominant Element',
      ar: 'العنصر الغالب'
    },
    hotCold: {
      en: 'Hot/Cold',
      ar: 'حار/بارد'
    },
    wetDry: {
      en: 'Moist/Dry',
      ar: 'رطب/يابس'
    },
    distanceFromIdeal: {
      en: 'Distance from Ideal',
      ar: 'البعد عن المثالية'
    },
    balance: {
      en: 'Balance',
      ar: 'التوازن'
    },
    elementalNature: {
      en: 'Elemental Nature',
      ar: 'الطبيعة العنصرية'
    },
    notes: {
      en: 'Notes',
      ar: 'ملاحظات'
    },
    tags: {
      en: 'Tags',
      ar: 'الوسوم'
    },
    timestamp: {
      en: 'Timestamp',
      ar: 'الوقت'
    },
    source: {
      en: 'Source',
      ar: 'المصدر'
    }
  },
  
  status: {
    demoMode: {
      en: 'Demo Mode',
      ar: 'وضع العرض'
    },
    liveAPI: {
      en: 'Live API',
      ar: 'واجهة مباشرة'
    },
    loading: {
      en: 'Loading...',
      ar: 'جاري التحميل...'
    },
    analyzing: {
      en: 'Analyzing...',
      ar: 'جاري التحليل...'
    },
    ready: {
      en: 'Ready',
      ar: 'جاهز'
    }
  },
  
  placeholders: {
    substanceName: {
      en: 'Enter substance name in Arabic',
      ar: 'أدخل اسم المادة بالعربية'
    },
    searchHistory: {
      en: 'Search history...',
      ar: 'البحث في السجل...'
    },
    addNote: {
      en: 'Add research notes...',
      ar: 'أضف ملاحظات بحثية...'
    },
    addTag: {
      en: 'Add tag',
      ar: 'أضف وسمًا'
    }
  },
  
  messages: {
    noAnalysisYet: {
      en: 'No analysis yet',
      ar: 'لم تقم بأي تحليل بعد'
    },
    noAnalysisYetDescription: {
      en: 'Enter a substance name and select a system to begin your analysis',
      ar: 'أدخل اسم المادة واختر نظامًا لبدء التحليل'
    },
    noHistory: {
      en: 'No analysis history',
      ar: 'لا يوجد سجل تحليل'
    },
    noHistoryDescription: {
      en: 'Your completed analyses will appear here',
      ar: 'ستظهر تحليلاتك المكتملة هنا'
    },
    analysisComplete: {
      en: 'Analysis completed',
      ar: 'اكتمل التحليل'
    },
    historyCleared: {
      en: 'History cleared',
      ar: 'تم مسح السجل'
    },
    copiedToClipboard: {
      en: 'Copied to clipboard',
      ar: 'تم النسخ إلى الحافظة'
    },
    exportSuccess: {
      en: 'Export successful',
      ar: 'نجح التصدير'
    },
    exportError: {
      en: 'Export failed',
      ar: 'فشل التصدير'
    }
  },
  
  errors: {
    loadingSystemsError: {
      en: 'Error Loading Letter Systems',
      ar: 'خطأ في تحميل أنظمة الحروف'
    },
    noSystemsAvailable: {
      en: 'No Letter Systems Available',
      ar: 'لا توجد أنظمة حروف متاحة'
    },
    noSystemsDescription: {
      en: 'No letter systems could be loaded from the API. Please check that the server is running and try again.',
      ar: 'لم يتم تحميل أي أنظمة حروف من الواجهة البرمجية. يرجى التحقق من تشغيل الخادم والمحاولة مرة أخرى.'
    },
    networkError: {
      en: 'Unable to connect to the server. Please check your connection.',
      ar: 'غير قادر على الاتصال بالخادم. يرجى التحقق من اتصالك.'
    },
    timeoutError: {
      en: 'Request timeout. The server may be slow or unavailable.',
      ar: 'انتهت مهلة الطلب. قد يكون الخادم بطيئًا أو غير متاح.'
    },
    httpError: {
      en: 'Server error. Please try again later.',
      ar: 'خطأ في الخادم. يرجى المحاولة مرة أخرى لاحقًا.'
    },
    unknownError: {
      en: 'An unexpected error occurred.',
      ar: 'حدث خطأ غير متوقع.'
    }
  },
  
  elements: {
    fire: {
      en: 'Fire',
      ar: 'النار'
    },
    air: {
      en: 'Air',
      ar: 'الهواء'
    },
    water: {
      en: 'Water',
      ar: 'الماء'
    },
    earth: {
      en: 'Earth',
      ar: 'التراب'
    }
  },
  
  tooltips: {
    dominantElement: {
      en: 'The element with the strongest influence in this substance',
      ar: 'العنصر ذو التأثير الأقوى في هذه المادة'
    },
    hotCold: {
      en: 'Thermal quality: ranges from -4 (extremely cold) to +4 (extremely hot)',
      ar: 'الصفة الحرارية: تتراوح من -4 (بارد جدًا) إلى +4 (حار جدًا)'
    },
    wetDry: {
      en: 'Moisture quality: ranges from -4 (extremely dry) to +4 (extremely moist)',
      ar: 'صفة الرطوبة: تتراوح من -4 (يابس جدًا) إلى +4 (رطب جدًا)'
    },
    distanceFromIdeal: {
      en: 'Mathematical distance from perfect elemental balance. Lower values indicate greater balance.',
      ar: 'المسافة الرياضية من التوازن العنصري المثالي. القيم الأقل تشير إلى توازن أكبر.'
    },
    demoData: {
      en: 'This result is from demo data, not live backend calculations',
      ar: 'هذه النتيجة من بيانات العرض التوضيحي، وليست من حسابات الخادم المباشرة'
    }
  },
  
  filters: {
    allSystems: {
      en: 'All Systems',
      ar: 'جميع الأنظمة'
    },
    allElements: {
      en: 'All Elements',
      ar: 'جميع العناصر'
    },
    allSources: {
      en: 'All Sources',
      ar: 'جميع المصادر'
    },
    liveOnly: {
      en: 'Live Only',
      ar: 'مباشر فقط'
    },
    demoOnly: {
      en: 'Demo Only',
      ar: 'عرض توضيحي فقط'
    }
  },
  
  sort: {
    newestFirst: {
      en: 'Newest First',
      ar: 'الأحدث أولاً'
    },
    oldestFirst: {
      en: 'Oldest First',
      ar: 'الأقدم أولاً'
    },
    mostBalanced: {
      en: 'Most Balanced',
      ar: 'الأكثر توازنًا'
    },
    leastBalanced: {
      en: 'Least Balanced',
      ar: 'الأقل توازنًا'
    }
  },
  
  notebook: {
    title: {
      en: 'Lab Notebook',
      ar: 'دفتر المختبر'
    },
    description: {
      en: 'Use this space for your research notes. Supports basic markdown formatting.',
      ar: 'استخدم هذه المساحة لملاحظاتك البحثية. يدعم تنسيق الماركداون الأساسي.'
    },
    sessionName: {
      en: 'Session Name',
      ar: 'اسم الجلسة'
    },
    placeholder: {
      en: 'Your research notes...',
      ar: 'ملاحظاتك البحثية...'
    }
  },
  
  statistics: {
    title: {
      en: 'Statistics',
      ar: 'الإحصائيات'
    },
    totalAnalyses: {
      en: 'Total Analyses',
      ar: 'مجموع التحليلات'
    },
    averageBalance: {
      en: 'Average Distance from Ideal',
      ar: 'متوسط البعد عن المثالية'
    },
    elementDistribution: {
      en: 'Element Distribution',
      ar: 'توزيع العناصر'
    },
    systemDistribution: {
      en: 'System Distribution',
      ar: 'توزيع الأنظمة'
    }
  }
} as const;

export function getErrorMessage(errorType: string): BilingualText {
  switch (errorType) {
    case 'NETWORK_ERROR':
      return UI_TEXT.errors.networkError;
    case 'TIMEOUT_ERROR':
      return UI_TEXT.errors.timeoutError;
    case 'HTTP_ERROR':
      return UI_TEXT.errors.httpError;
    default:
      return UI_TEXT.errors.unknownError;
  }
}

export function getElementName(element: string): BilingualText {
  const normalized = element.toLowerCase();
  if (normalized.includes('fire') || normalized.includes('نار')) {
    return UI_TEXT.elements.fire;
  }
  if (normalized.includes('air') || normalized.includes('هواء')) {
    return UI_TEXT.elements.air;
  }
  if (normalized.includes('water') || normalized.includes('ماء')) {
    return UI_TEXT.elements.water;
  }
  if (normalized.includes('earth') || normalized.includes('تراب')) {
    return UI_TEXT.elements.earth;
  }
  return { en: element, ar: element };
}
