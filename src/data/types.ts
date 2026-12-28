export type Subject = 'Physics' | 'Chemistry' | 'Mathematics' | 'Biology';

export type ClassLevel = '11' | '12' | 'Entrance';

export type ExamName =
  | 'Class 11'
  | 'Class 12'
  | 'JEE Main'
  | 'JEE Advanced'
  | 'NEET'
  | 'IISER'
  | 'NEST'
  | 'BSc-MSc Dual';

export type ResourceType =
  | 'ncert_pdf'
  | 'concept_notes'
  | 'diagram'
  | 'cheat_sheet'
  | 'practice_set';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface StudyMaterialItem {
  id: string;
  slug: string;
  subject: Subject;
  class_level: ClassLevel;
  exam_tags: ExamName[];
  chapter_number: number;
  chapter_name: string;
  resource_type: ResourceType;
  title: string;
  summary: string;
  content_markdown: string;
  pdf_url: string | null;
  image_url: string | null;
  cloudinary_public_id: string | null;
  exam_year: number;
  is_verified: boolean;
  http_status?: number;
}

export interface PyqItem {
  id: string;
  subject: Subject;
  class_level: ClassLevel;
  exam_name: ExamName;
  exam_year: number;
  difficulty: Difficulty;
  chapter_name: string;
  question_text: string;
  options: string[];
  correct_option_index: number;
  solution_text: string;
  pdf_url: string;
  image_url: string;
  video_url: string;
  cloudinary_public_id: string;
  is_verified: boolean;
}

export interface PracticeQuestion {
  id: string;
  material_id: string;
  subject: Subject;
  class_level: ClassLevel;
  chapter_number: number;
  chapter_name: string;
  exam_tags: ExamName[];
  difficulty: Difficulty;
  question_text: string;
  options: [string, string, string, string];
  correct_index: number;
  explanation: string;
  formula_hint?: string;
  diagram_url: string | null;
}

export interface FlashcardItem {
  id: string;
  material_id: string;
  subject: Subject;
  class_level: ClassLevel;
  chapter_number: number;
  chapter_name: string;
  front_text: string;
  back_text: string;
  diagram_url: string | null;
  mastery_level: number;
  exam_tags: ExamName[];
}

export interface CheatSheetFormula {
  name: string;
  expression: string;
  units?: string;
  note?: string;
}

export interface CheatSheetItem {
  id: string;
  material_id: string;
  title: string;
  subject: Subject;
  class_level: ClassLevel;
  chapter_number: number;
  chapter_name: string;
  formulas: CheatSheetFormula[];
  key_points: string[];
  common_traps: string[];
  exam_tips: string[];
  pdf_or_image_url: string;
}

export interface CloudinaryAssetRecord {
  id: string;
  key: string;
  title: string;
  category: 'brand' | 'diagram';
  subject?: Subject;
  topic?: string;
  folder: string;
  cloudinary_public_id: string;
  secure_url: string;
  resource_type: 'image' | 'raw';
  width: number;
  height: number;
  bytes: number;
  format: string;
  context_tag: string;
}

export interface CloudinaryManifest {
  cloud_name: string;
  generated_at: string;
  brand_assets: Record<string, CloudinaryAssetRecord>;
  diagrams: Record<string, CloudinaryAssetRecord>;
  all_assets: CloudinaryAssetRecord[];
}

export interface CatalogSummary {
  generated_at: string;
  exam_cycle: string;
  total_chapters: number;
  total_study_materials: number;
  total_pyqs: number;
  total_flashcards: number;
  total_practice_questions: number;
  total_cheat_sheets: number;
  total_cloudinary_assets: number;
  total_catalog_items: number;
  by_subject: Record<Subject, number>;
  by_exam: Record<ExamName, number>;
}
