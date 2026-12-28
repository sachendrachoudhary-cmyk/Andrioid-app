import ncertCatalogRaw from './ncertCatalog.json';
import pyqCatalogRaw from './pyqCatalog.json';
import practiceBankRaw from './practiceBank.json';
import flashcardsSeedRaw from './flashcardsSeed.json';
import cheatSheetsSeedRaw from './cheatSheetsSeed.json';
import cloudinaryManifestRaw from './cloudinaryManifest.json';
import catalogSummaryRaw from './catalogSummary.json';

import type {
  CatalogSummary,
  CheatSheetItem,
  ClassLevel,
  CloudinaryAssetRecord,
  CloudinaryManifest,
  Difficulty,
  ExamName,
  FlashcardItem,
  PracticeQuestion,
  PyqItem,
  ResourceType,
  StudyMaterialItem,
  Subject,
} from './types';

export * from './types';

export const STUDY_MATERIALS = ncertCatalogRaw as StudyMaterialItem[];
export const PYQ_CATALOG = pyqCatalogRaw as PyqItem[];
export const PRACTICE_BANK = practiceBankRaw as PracticeQuestion[];
export const FLASHCARDS_SEED = flashcardsSeedRaw as FlashcardItem[];
export const CHEAT_SHEETS_SEED = cheatSheetsSeedRaw as CheatSheetItem[];
export const CLOUDINARY_MANIFEST = cloudinaryManifestRaw as CloudinaryManifest;
export const CATALOG_SUMMARY = catalogSummaryRaw as CatalogSummary;

export const SUBJECTS: Subject[] = ['Physics', 'Chemistry', 'Mathematics', 'Biology'];

export const EXAM_NAMES: ExamName[] = [
  'Class 11',
  'Class 12',
  'JEE Main',
  'JEE Advanced',
  'NEET',
  'IISER',
  'NEST',
  'BSc-MSc Dual',
];

export interface MaterialFilterOptions {
  subject?: Subject | 'All';
  classLevel?: ClassLevel | 'All';
  resourceType?: ResourceType | 'All';
  exam?: ExamName | 'All';
  chapterName?: string;
  query?: string;
}

export interface PyqFilterOptions {
  subject?: Subject | 'All';
  examName?: ExamName | 'All';
  examYear?: number | 'All';
  difficulty?: Difficulty | 'All';
  chapterName?: string;
  query?: string;
}

export function filterStudyMaterials(opts: MaterialFilterOptions = {}): StudyMaterialItem[] {
  const q = opts.query?.trim().toLowerCase() ?? '';
  return STUDY_MATERIALS.filter((item) => {
    if (opts.subject && opts.subject !== 'All' && item.subject !== opts.subject) return false;
    if (opts.classLevel && opts.classLevel !== 'All' && item.class_level !== opts.classLevel) return false;
    if (opts.resourceType && opts.resourceType !== 'All' && item.resource_type !== opts.resourceType) return false;
    if (opts.exam && opts.exam !== 'All' && !item.exam_tags.includes(opts.exam)) return false;
    if (opts.chapterName && item.chapter_name !== opts.chapterName) return false;
    if (q) {
      const hay = `${item.title} ${item.chapter_name} ${item.subject} ${item.summary}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getChaptersBySubject(subject: Subject, classLevel?: ClassLevel): Array<{
  chapter_number: number;
  chapter_name: string;
  class_level: ClassLevel;
  pdf_url: string | null;
  image_url: string | null;
  exam_tags: ExamName[];
  material_count: number;
}> {
  const map = new Map<string, {
    chapter_number: number;
    chapter_name: string;
    class_level: ClassLevel;
    pdf_url: string | null;
    image_url: string | null;
    exam_tags: ExamName[];
    material_count: number;
  }>();

  for (const item of STUDY_MATERIALS) {
    if (item.subject !== subject) continue;
    if (classLevel && item.class_level !== classLevel) continue;
    const key = `${item.class_level}:${item.chapter_number}:${item.chapter_name}`;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        chapter_number: item.chapter_number,
        chapter_name: item.chapter_name,
        class_level: item.class_level,
        pdf_url: item.resource_type === 'ncert_pdf' ? item.pdf_url : null,
        image_url: item.image_url,
        exam_tags: item.exam_tags,
        material_count: 1,
      });
    } else {
      existing.material_count += 1;
      if (item.resource_type === 'ncert_pdf' && item.pdf_url) {
        existing.pdf_url = item.pdf_url;
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    const lvlRank = (l: ClassLevel) => (l === '11' ? 1 : l === '12' ? 2 : 3);
    if (lvlRank(a.class_level) !== lvlRank(b.class_level)) {
      return lvlRank(a.class_level) - lvlRank(b.class_level);
    }
    return a.chapter_number - b.chapter_number;
  });
}

export function getChapterBundle(subject: Subject, chapterName: string) {
  const materials = STUDY_MATERIALS.filter(
    (m) => m.subject === subject && m.chapter_name === chapterName
  );
  const flashcards = FLASHCARDS_SEED.filter(
    (f) => f.subject === subject && f.chapter_name === chapterName
  );
  const practiceQuestions = PRACTICE_BANK.filter(
    (q) => q.subject === subject && q.chapter_name === chapterName
  );
  const cheatSheet = CHEAT_SHEETS_SEED.find(
    (c) => c.subject === subject && c.chapter_name === chapterName
  ) ?? null;
  const pyqs = PYQ_CATALOG.filter(
    (p) => p.subject === subject && p.chapter_name === chapterName
  );

  return {
    ncertPdf: materials.find((m) => m.resource_type === 'ncert_pdf') ?? null,
    conceptNotes: materials.find((m) => m.resource_type === 'concept_notes') ?? null,
    diagram: materials.find((m) => m.resource_type === 'diagram') ?? null,
    cheatSheetMaterial: materials.find((m) => m.resource_type === 'cheat_sheet') ?? null,
    practiceSetMaterial: materials.find((m) => m.resource_type === 'practice_set') ?? null,
    cheatSheet,
    flashcards,
    practiceQuestions,
    pyqs,
  };
}

export function filterPyqs(opts: PyqFilterOptions = {}): PyqItem[] {
  const q = opts.query?.trim().toLowerCase() ?? '';
  return PYQ_CATALOG.filter((item) => {
    if (opts.subject && opts.subject !== 'All' && item.subject !== opts.subject) return false;
    if (opts.examName && opts.examName !== 'All' && item.exam_name !== opts.examName) return false;
    if (opts.examYear && opts.examYear !== 'All' && item.exam_year !== opts.examYear) return false;
    if (opts.difficulty && opts.difficulty !== 'All' && item.difficulty !== opts.difficulty) return false;
    if (opts.chapterName && item.chapter_name !== opts.chapterName) return false;
    if (q) {
      const hay = `${item.question_text} ${item.chapter_name} ${item.exam_name} ${item.subject} ${item.exam_year}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getPyqYears(): number[] {
  return Array.from(new Set(PYQ_CATALOG.map((p) => p.exam_year))).sort((a, b) => b - a);
}

export function getFlashcards(subject?: Subject | 'All', chapterName?: string): FlashcardItem[] {
  return FLASHCARDS_SEED.filter((f) => {
    if (subject && subject !== 'All' && f.subject !== subject) return false;
    if (chapterName && f.chapter_name !== chapterName) return false;
    return true;
  });
}

export function getCheatSheets(subject?: Subject | 'All'): CheatSheetItem[] {
  if (!subject || subject === 'All') return CHEAT_SHEETS_SEED;
  return CHEAT_SHEETS_SEED.filter((c) => c.subject === subject);
}

export function getPracticeQuestions(subject?: Subject | 'All', chapterName?: string): PracticeQuestion[] {
  return PRACTICE_BANK.filter((q) => {
    if (subject && subject !== 'All' && q.subject !== subject) return false;
    if (chapterName && q.chapter_name !== chapterName) return false;
    return true;
  });
}

/**
 * Generates a personalized 25-question (100-mark, +4 each) Sunday All-India Test
 * strictly drawn from the chapters a student actually opened during the week,
 * falling back to balanced PCMB target-exam questions if fewer chapters were opened.
 */
export function buildPersonalizedTestQuestions(
  studiedChapters: string[],
  targetExam: ExamName = 'JEE Main',
  questionCount = 25
): PracticeQuestion[] {
  const studiedSet = new Set(studiedChapters.map((c) => c.toLowerCase()));
  const prioritized = PRACTICE_BANK.filter((q) =>
    studiedSet.has(q.chapter_name.toLowerCase())
  );
  const examFallback = PRACTICE_BANK.filter(
    (q) => !studiedSet.has(q.chapter_name.toLowerCase()) && q.exam_tags.includes(targetExam)
  );
  const remaining = PRACTICE_BANK.filter(
    (q) => !studiedSet.has(q.chapter_name.toLowerCase()) && !q.exam_tags.includes(targetExam)
  );
  return [...prioritized, ...examFallback, ...remaining].slice(0, questionCount);
}

export function getBrandAssetUrl(key: 'gyavu-logo' | 'welcome-student' | 'mentorship-live' | 'sunday-test' | 'doubt-scanner'): string | null {
  return CLOUDINARY_MANIFEST.brand_assets[key]?.secure_url ?? null;
}

export function getDiagramAsset(key: string): CloudinaryAssetRecord | null {
  return CLOUDINARY_MANIFEST.diagrams[key] ?? null;
}
