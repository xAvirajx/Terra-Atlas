import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const rawPath = path.join(rootDir, 'src', 'data', 'exercises-raw.json');
const outPath = path.join(rootDir, 'src', 'data', 'exercises.generated.json');

/**
 * Deterministic 1:1 mapping from yuhonas/free-exercise-db muscle names
 * to Terra Atlas SVG InteractiveMuscleId.
 */
export const FREE_EXERCISE_DB_MUSCLE_MAP = {
  abdominals: 'abs',
  abductors: 'abductors',
  adductors: 'adductor',
  biceps: 'biceps',
  calves: 'calves',
  chest: 'chest',
  forearms: 'forearm',
  glutes: 'gluteal',
  hamstrings: 'hamstring',
  lats: 'lats',
  'lower back': 'lower-back',
  'middle back': 'middle-back',
  neck: 'neck',
  quadriceps: 'quadriceps',
  shoulders: 'front-deltoids',
  traps: 'trapezius',
  triceps: 'triceps',
};

function normalizeEquipment(raw) {
  if (!raw || raw === 'body only') return 'bodyweight';
  return String(raw).toLowerCase().trim();
}

function mapMuscleList(list, exerciseName) {
  const mapped = [];
  for (const item of list || []) {
    const key = String(item).toLowerCase().trim();
    let target = FREE_EXERCISE_DB_MUSCLE_MAP[key];
    // Refine posterior deltoid exercises when name indicates rear/reverse/face pull
    if (key === 'shoulders' && /rear|reverse|face pull|external rotation|band pull apart/i.test(exerciseName)) {
      target = 'back-deltoids';
    }
    if (!target) {
      throw new Error(`Unmapped free-exercise-db muscle slug: "${item}" in "${exerciseName}"`);
    }
    if (!mapped.includes(target)) mapped.push(target);
  }
  return mapped;
}

const raw = JSON.parse(fs.readFileSync(rawPath, 'utf8'));
const exercises = raw.map((ex) => {
  const name = ex.name;
  return {
    id: ex.id,
    name,
    force: ex.force ?? null,
    level: ex.level ?? 'beginner',
    mechanic: ex.mechanic ?? null,
    equipment: normalizeEquipment(ex.equipment),
    primaryMuscles: mapMuscleList(ex.primaryMuscles, name),
    secondaryMuscles: mapMuscleList(ex.secondaryMuscles, name),
    rawPrimaryMuscles: ex.primaryMuscles ?? [],
    rawSecondaryMuscles: ex.secondaryMuscles ?? [],
    instructions: Array.isArray(ex.instructions) ? ex.instructions : [],
    category: ex.category ?? 'strength',
    images: Array.isArray(ex.images) ? ex.images : [],
  };
});

fs.writeFileSync(outPath, JSON.stringify(exercises));
console.log(`Generated ${exercises.length} normalized exercises -> ${outPath}`);
