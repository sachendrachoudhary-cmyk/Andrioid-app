/**
 * GYAVU Supabase Academic Catalog Seeder
 * ======================================
 * Reads SUPABASE_URL and SUPABASE_SECRET_KEY from Gyavu/.env (NEVER hardcodes secrets).
 * Tests connectivity to Supabase PostgREST, verifies whether schema.sql tables exist,
 * and upserts all 1,600+ study materials, PYQs, flashcards, cheat sheets, and Cloudinary
 * media asset records in clean batches.
 *
 * If tables have not yet been migrated (HTTP 404 / PGRST205), prints a clear actionable
 * message stating supabase/schema.sql must be executed in Supabase SQL Editor first and
 * exits gracefully (code 0) with a structured report.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const GYAVU_DIR = path.resolve(__dirname, '..', '..');
const ENV_PATH = path.join(GYAVU_DIR, '.env');
const DATA_DIR = path.join(GYAVU_DIR, 'src', 'data');

function loadEnv(envPath) {
  const env = {};
  if (!fs.existsSync(envPath)) return env;
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#') || !line.includes('=')) continue;
    const eq = line.indexOf('=');
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    env[key] = val;
  }
  return env;
}

function readJson(filename) {
  const full = path.join(DATA_DIR, filename);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing catalog JSON: ${full}. Run fetch_and_verify_materials.py first.`);
  }
  return JSON.parse(fs.readFileSync(full, 'utf-8'));
}

async function checkTableExists(baseUrl, headers, table) {
  const url = `${baseUrl}/rest/v1/${table}?select=id&limit=1`;
  const resp = await fetch(url, { method: 'GET', headers });
  if (resp.ok) return { exists: true, status: resp.status };
  let body = '';
  try {
    body = await resp.text();
  } catch {
    body = '';
  }
  if (resp.status === 404 || body.includes('PGRST205') || body.includes('does not exist')) {
    return { exists: false, status: resp.status, detail: body.slice(0, 200) };
  }
  return { exists: false, status: resp.status, detail: body.slice(0, 200), fatal: true };
}

async function upsertBatch(baseUrl, headers, table, rows, onConflict = 'id', batchSize = 100) {
  let upserted = 0;
  for (let i = 0; i < rows.length; i += batchSize) {
    const chunk = rows.slice(i, i + batchSize);
    const url = `${baseUrl}/rest/v1/${table}?on_conflict=${encodeURIComponent(onConflict)}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(chunk),
    });
    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Upsert failed on ${table} batch ${i}-${i + chunk.length} (HTTP ${resp.status}): ${errText.slice(0, 300)}`);
    }
    upserted += chunk.length;
  }
  return upserted;
}

async function main() {
  const env = loadEnv(ENV_PATH);
  const supabaseUrl = (env.SUPABASE_URL || env.EXPO_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY || '';

  if (!supabaseUrl || !serviceKey) {
    console.error('[GYAVU Seed] Missing SUPABASE_URL or SUPABASE_SECRET_KEY in Gyavu/.env');
    process.exit(1);
  }

  console.log(`[GYAVU Seed] Target Supabase project: ${supabaseUrl}`);

  const studyMaterials = readJson('ncertCatalog.json');
  const pyqs = readJson('pyqCatalog.json');
  const flashcards = readJson('flashcardsSeed.json');
  const cheatSheets = readJson('cheatSheetsSeed.json');
  const manifest = readJson('cloudinaryManifest.json');

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
  };

  // Step 1: Test connectivity & check core schema tables
  const requiredTables = ['study_materials', 'pyqs', 'flashcards', 'cheat_sheets', 'media_assets'];
  const missingTables = [];
  let connectivityError = null;

  for (const table of requiredTables) {
    try {
      const check = await checkTableExists(supabaseUrl, headers, table);
      if (!check.exists) {
        if (check.fatal && check.status !== 404) {
          connectivityError = `HTTP ${check.status} on ${table}: ${check.detail}`;
          break;
        }
        missingTables.push(table);
      }
    } catch (err) {
      connectivityError = String(err);
      break;
    }
  }

  if (connectivityError) {
    console.error(`[GYAVU Seed] Supabase connectivity/auth error: ${connectivityError}`);
    process.exit(1);
  }

  if (missingTables.length > 0) {
    console.log('\n================================================================');
    console.log('[GYAVU Seed] SCHEMA MIGRATION REQUIRED BEFORE SEEDING');
    console.log('================================================================');
    console.log(`Supabase connection succeeded, but tables do not exist yet: ${missingTables.join(', ')}`);
    console.log('Action required: Execute d:\\Desktop\\PREPVIA-main\\Gyavu\\supabase\\schema.sql');
    console.log('inside the Supabase SQL Editor, then re-run: node supabase/seeds/seed_supabase.mjs');
    console.log('\nVerified local seed payload ready to upsert:');
    console.log(`  - study_materials : ${studyMaterials.length} rows`);
    console.log(`  - pyqs            : ${pyqs.length} rows`);
    console.log(`  - flashcards      : ${flashcards.length} rows`);
    console.log(`  - cheat_sheets    : ${cheatSheets.length} rows`);
    console.log(`  - media_assets    : ${manifest.all_assets.length} rows`);
    console.log(`  - TOTAL READY     : ${studyMaterials.length + pyqs.length + flashcards.length + cheatSheets.length + manifest.all_assets.length} rows`);
    process.exit(0);
  }

  // Step 2: Shape records cleanly to match supabase/schema.sql columns
  const matRows = studyMaterials.map((m) => ({
    id: m.id,
    slug: m.slug,
    subject: m.subject,
    class_level: m.class_level,
    exam_tags: m.exam_tags,
    chapter_number: m.chapter_number,
    chapter_name: m.chapter_name,
    resource_type: m.resource_type,
    title: m.title,
    summary: m.summary,
    content_markdown: m.content_markdown,
    pdf_url: m.pdf_url,
    image_url: m.image_url,
    cloudinary_public_id: m.cloudinary_public_id,
    exam_year: m.exam_year,
    is_verified: m.is_verified,
  }));

  const pyqRows = pyqs.map((p) => ({
    id: p.id,
    slug: p.slug,
    subject: p.subject,
    class_level: p.class_level,
    exam_name: p.exam_name,
    exam_year: p.exam_year,
    difficulty: p.difficulty,
    chapter_name: p.chapter_name,
    question_text: p.question_text,
    solution_text: p.solution_text,
    pdf_url: p.pdf_url,
    image_url: p.image_url,
    video_url: p.video_url,
    cloudinary_public_id: p.cloudinary_public_id,
    is_verified: p.is_verified,
  }));

  const flashcardRows = flashcards.map((f) => ({
    id: f.id,
    student_id: null,
    material_id: f.material_id,
    subject: f.subject,
    chapter_name: f.chapter_name,
    front_text: f.front_text,
    back_text: f.back_text,
    diagram_url: f.diagram_url,
    mastery_level: f.mastery_level ?? 0,
  }));

  const cheatSheetRows = cheatSheets.map((c) => ({
    id: c.id,
    student_id: null,
    material_id: c.material_id,
    title: c.title,
    subject: c.subject,
    chapter_name: c.chapter_name,
    formulas: c.formulas,
    key_points: c.key_points,
    pdf_or_image_url: c.pdf_or_image_url,
  }));

  const mediaRows = manifest.all_assets.map((a) => ({
    id: a.id,
    uploader_id: null,
    uploader_role: 'system',
    uploader_email: 'curriculum@gyavu.edu.in',
    cloudinary_public_id: a.cloudinary_public_id,
    secure_url: a.secure_url,
    resource_type: a.resource_type,
    folder: a.folder,
    context_tag: a.context_tag,
    bytes: a.bytes,
  }));

  // Step 3: Batch upsert in FK-safe order
  console.log('[GYAVU Seed] All schema.sql tables detected! Starting idempotent batch upserts...');
  const matCount = await upsertBatch(supabaseUrl, headers, 'study_materials', matRows, 'id', 100);
  console.log(`  [OK] study_materials : ${matCount} rows upserted`);
  const pyqCount = await upsertBatch(supabaseUrl, headers, 'pyqs', pyqRows, 'id', 100);
  console.log(`  [OK] pyqs            : ${pyqCount} rows upserted`);
  const fcCount = await upsertBatch(supabaseUrl, headers, 'flashcards', flashcardRows, 'id', 100);
  console.log(`  [OK] flashcards      : ${fcCount} rows upserted`);
  const csCount = await upsertBatch(supabaseUrl, headers, 'cheat_sheets', cheatSheetRows, 'id', 100);
  console.log(`  [OK] cheat_sheets    : ${csCount} rows upserted`);
  const medCount = await upsertBatch(supabaseUrl, headers, 'media_assets', mediaRows, 'cloudinary_public_id', 50);
  console.log(`  [OK] media_assets    : ${medCount} rows upserted`);

  const total = matCount + pyqCount + fcCount + csCount + medCount;
  console.log(`\n[GYAVU Seed] COMPLETE — ${total} total verified academic & media records seeded into Supabase!`);
}

main().catch((err) => {
  console.error('[GYAVU Seed] Fatal error:', err.message || err);
  process.exit(1);
});
