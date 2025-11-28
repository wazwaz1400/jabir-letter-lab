import type { ResearchProtocol } from '@/types/api';

export const RESEARCH_PROTOCOLS: ResearchProtocol[] = [
  {
    id: 'single-deep-decode',
    nameEn: 'Single Name Deep Decode',
    nameAr: 'فك شفرة اسم واحد بعمق',
    descriptionEn: 'Comprehensive analysis of a single substance name through all analytical lenses',
    descriptionAr: 'تحليل شامل لاسم مادة واحدة من خلال جميع العدسات التحليلية',
    steps: [
      {
        id: 'initial-analysis',
        titleEn: 'Run Initial Analysis',
        titleAr: 'تشغيل التحليل الأولي',
        descriptionEn: 'Enter the Arabic name in Single Analysis and run the analysis to get baseline elemental properties',
        descriptionAr: 'أدخل الاسم العربي في التحليل الواحد وقم بتشغيل التحليل للحصول على الخصائص العنصرية الأساسية',
        view: 'single'
      },
      {
        id: 'inspect-letters',
        titleEn: 'Inspect Letter Contributions',
        titleAr: 'فحص مساهمات الحروف',
        descriptionEn: 'Use the Letter Inspector to examine how each letter contributes to the overall balance',
        descriptionAr: 'استخدم مفتش الحروف لفحص كيفية مساهمة كل حرف في التوازن العام',
        view: 'single'
      },
      {
        id: 'review-derived-metrics',
        titleEn: 'Review Derived Metrics',
        titleAr: 'مراجعة المقاييس المشتقة',
        descriptionEn: 'Examine the balance index, polarity index, and element vector to understand structural properties',
        descriptionAr: 'افحص مؤشر التوازن ومؤشر القطبية ومتجه العناصر لفهم الخصائص الهيكلية',
        view: 'single'
      },
      {
        id: 'document-findings',
        titleEn: 'Document in Lab Notebook',
        titleAr: 'التوثيق في دفتر المختبر',
        descriptionEn: 'Switch to History & Notes, create or select a session, and document your observations',
        descriptionAr: 'انتقل إلى التاريخ والملاحظات، وأنشئ جلسة أو حددها، ووثق ملاحظاتك',
        view: 'history'
      }
    ]
  },
  {
    id: 'family-comparison',
    nameEn: 'Family Comparison Study',
    nameAr: 'دراسة مقارنة العائلة',
    descriptionEn: 'Analyze a group of related substances to identify patterns and relationships',
    descriptionAr: 'تحليل مجموعة من المواد ذات الصلة لتحديد الأنماط والعلاقات',
    steps: [
      {
        id: 'batch-analysis',
        titleEn: 'Batch Analysis in Cipher Workspace',
        titleAr: 'التحليل الدفعي في مساحة العمل',
        descriptionEn: 'Enter multiple related names (one per line) in Cipher Workspace and run batch analysis',
        descriptionAr: 'أدخل أسماء متعددة ذات صلة (اسم واحد لكل سطر) في مساحة عمل الشفرة وقم بتشغيل التحليل الدفعي',
        view: 'cipher'
      },
      {
        id: 'examine-clusters',
        titleEn: 'Examine Pattern Clusters',
        titleAr: 'فحص عناقيد الأنماط',
        descriptionEn: 'Review the clustering results to identify groups with similar elemental signatures',
        descriptionAr: 'راجع نتائج التجميع لتحديد المجموعات ذات التواقيع العنصرية المشابهة',
        view: 'cipher'
      },
      {
        id: 'compare-outliers',
        titleEn: 'Compare Key Examples',
        titleAr: 'مقارنة الأمثلة الرئيسية',
        descriptionEn: 'Select 2-3 representatives from different clusters and compare them side-by-side',
        descriptionAr: 'حدد 2-3 ممثلين من عناقيد مختلفة وقارنهم جنبًا إلى جنب',
        view: 'compare'
      },
      {
        id: 'synthesize',
        titleEn: 'Synthesize Findings',
        titleAr: 'تركيب النتائج',
        descriptionEn: 'Document the family patterns, outliers, and hypotheses in your lab notebook',
        descriptionAr: 'وثق أنماط العائلة والقيم الشاذة والفرضيات في دفتر مختبرك',
        view: 'history'
      }
    ]
  },
  {
    id: 'hypothesis-validation',
    nameEn: 'Hypothesis Validation Protocol',
    nameAr: 'بروتوكول التحقق من الفرضية',
    descriptionEn: 'Systematically test a hypothesis using tagged analyses',
    descriptionAr: 'اختبر فرضية بشكل منهجي باستخدام التحليلات الموسومة',
    steps: [
      {
        id: 'define-hypothesis',
        titleEn: 'Define Hypothesis',
        titleAr: 'تحديد الفرضية',
        descriptionEn: 'Create a new session with clear purpose, author, and context fields describing your hypothesis',
        descriptionAr: 'أنشئ جلسة جديدة بحقول غرض ومؤلف وسياق واضحة تصف فرضيتك',
        view: 'history'
      },
      {
        id: 'collect-data',
        titleEn: 'Collect Supporting Data',
        titleAr: 'جمع البيانات الداعمة',
        descriptionEn: 'Run analyses of relevant substances and tag them with your hypothesis tag',
        descriptionAr: 'قم بإجراء تحليلات للمواد ذات الصلة ووسمها بعلامة فرضيتك',
        view: 'single'
      },
      {
        id: 'filter-review',
        titleEn: 'Filter and Review',
        titleAr: 'التصفية والمراجعة',
        descriptionEn: 'In History & Notes, filter by your hypothesis tag and review all tagged analyses',
        descriptionAr: 'في التاريخ والملاحظات، قم بالتصفية حسب علامة فرضيتك ومراجعة جميع التحليلات الموسومة',
        view: 'history'
      },
      {
        id: 'export-results',
        titleEn: 'Export Results',
        titleAr: 'تصدير النتائج',
        descriptionEn: 'Export your session with all annotations and metadata as JSON or Markdown for external analysis',
        descriptionAr: 'صدّر جلستك مع جميع التعليقات التوضيحية والبيانات الوصفية كـ JSON أو Markdown للتحليل الخارجي',
        view: 'history'
      }
    ]
  },
  {
    id: 'systematic-catalog',
    nameEn: 'Systematic Catalog Building',
    nameAr: 'بناء الكتالوج المنهجي',
    descriptionEn: 'Build a comprehensive catalog of substances with consistent annotations',
    descriptionAr: 'بناء كتالوج شامل للمواد مع تعليقات توضيحية متسقة',
    steps: [
      {
        id: 'setup-session',
        titleEn: 'Setup Catalog Session',
        titleAr: 'إعداد جلسة الكتالوج',
        descriptionEn: 'Create a new session with purpose "Catalog", add author and context information',
        descriptionAr: 'أنشئ جلسة جديدة بغرض "كتالوج"، وأضف معلومات المؤلف والسياق',
        view: 'history'
      },
      {
        id: 'analyze-systematically',
        titleEn: 'Analyze Systematically',
        titleAr: 'التحليل بشكل منهجي',
        descriptionEn: 'Work through your list, analyzing each substance and adding consistent annotations',
        descriptionAr: 'اعمل من خلال قائمتك، وقم بتحليل كل مادة وإضافة تعليقات توضيحية متسقة',
        view: 'single'
      },
      {
        id: 'cross-reference',
        titleEn: 'Cross-Reference',
        titleAr: 'الإشارات المرجعية',
        descriptionEn: 'Add links and notes to each analysis to reference external sources or related analyses',
        descriptionAr: 'أضف روابط وملاحظات لكل تحليل للإشارة إلى المصادر الخارجية أو التحليلات ذات الصلة',
        view: 'single'
      },
      {
        id: 'backup-catalog',
        titleEn: 'Backup Your Catalog',
        titleAr: 'نسخ احتياطي للكتالوج',
        descriptionEn: 'Export a full workspace backup to preserve your catalog with all metadata',
        descriptionAr: 'صدّر نسخة احتياطية كاملة لمساحة العمل للحفاظ على الكتالوج مع جميع البيانات الوصفية',
        view: 'history'
      }
    ]
  }
];

export function getProtocolById(id: string): ResearchProtocol | undefined {
  return RESEARCH_PROTOCOLS.find(p => p.id === id);
}

export function getAllProtocols(): ResearchProtocol[] {
  return RESEARCH_PROTOCOLS;
}
