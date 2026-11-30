import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const { bodyFront } = require('../node_modules/react-native-body-highlighter/dist/assets/bodyFront.js');
const { bodyBack } = require('../node_modules/react-native-body-highlighter/dist/assets/bodyBack.js');
const { bodyFemaleFront } = require('../node_modules/react-native-body-highlighter/dist/assets/bodyFemaleFront.js');
const { bodyFemaleBack } = require('../node_modules/react-native-body-highlighter/dist/assets/bodyFemaleBack.js');

const wrapperMaleSrc = fs.readFileSync(
  path.join(rootDir, 'node_modules/react-native-body-highlighter/dist/components/SvgMaleWrapper.js'),
  'utf8',
);
const wrapperFemaleSrc = fs.readFileSync(
  path.join(rootDir, 'node_modules/react-native-body-highlighter/dist/components/SvgFemaleWrapper.js'),
  'utf8',
);

function extractOutlinePath(source, accessibilityLabel) {
  const regex = new RegExp(`d="([^"]+)"\\s+accessible={true}\\s+accessibilityLabel="${accessibilityLabel}"`);
  const match = source.match(regex);
  if (!match) throw new Error(`Could not find outline path for ${accessibilityLabel}`);
  return match[1];
}

// Calibrated radial explosion vectors (dx, dy in canonical 724x1448 space, expanded for clear separation on desktop & 390px mobile)
const EXPLOSION_VECTORS = {
  head: { left: [0, -32], right: [0, -32], common: [0, -32] },
  hair: { left: [0, -32], right: [0, -32], common: [0, -32] },
  neck: { left: [-18, -46], right: [18, -46], common: [0, -48] },
  trapezius: { left: [-42, -56], right: [42, -56], common: [0, -50] },
  'front-deltoids': { left: [-92, -38], right: [92, -38] },
  'back-deltoids': { left: [-92, -38], right: [92, -38] },
  chest: { left: [-46, -20], right: [46, -20] },
  'middle-back': { left: [-40, -24], right: [40, -24] },
  lats: { left: [-80, 4], right: [80, 4] },
  'lower-back': { left: [-30, 18], right: [30, 18] },
  biceps: { left: [-112, -2], right: [112, -2] },
  triceps: { left: [-114, 10], right: [114, 10] },
  forearm: { left: [-138, 34], right: [138, 34] },
  hands: { left: [-148, 44], right: [148, 44] },
  abs: { left: [-26, 6], right: [26, 6] },
  obliques: { left: [-70, 12], right: [70, 12] },
  gluteal: { left: [-46, 32], right: [46, 32] },
  abductors: { left: [-84, 24], right: [84, 24] },
  adductor: { left: [-20, 48], right: [20, 48] },
  quadriceps: { left: [-62, 50], right: [62, 50] },
  hamstring: { left: [-62, 50], right: [62, 50] },
  knees: { left: [-62, 66], right: [62, 66] },
  tibialis: { left: [-62, 86], right: [62, 86] },
  calves: { left: [-62, 86], right: [62, 86] },
  ankles: { left: [-62, 102], right: [62, 102] },
  feet: { left: [-62, 104], right: [62, 104] },
};

const INTERACTIVE_IDS = new Set([
  'trapezius',
  'lats',
  'middle-back',
  'lower-back',
  'chest',
  'biceps',
  'triceps',
  'forearm',
  'back-deltoids',
  'front-deltoids',
  'abs',
  'obliques',
  'adductor',
  'abductors',
  'quadriceps',
  'hamstring',
  'gluteal',
  'calves',
  'neck',
]);

function mergePartPaths(existing, incoming) {
  const merged = { ...existing };
  for (const side of ['left', 'right', 'common']) {
    const a = existing[side] ?? [];
    const b = incoming[side] ?? [];
    if (a.length > 0 || b.length > 0) {
      merged[side] = [...a, ...b];
    }
  }
  return merged;
}

function transformBodyEntries(entries, sex, view) {
  const rawResult = [];

  for (const entry of entries) {
    const slug = entry.slug;

    // Remediate v3 gap #1: Split posterior upper-back into lats and middle-back
    if (slug === 'upper-back') {
      if (sex === 'male') {
        rawResult.push({
          id: 'middle-back',
          interactive: true,
          path: {
            left: [entry.path.left[0], entry.path.left[2]].filter(Boolean),
            right: [entry.path.right[0], entry.path.right[1]].filter(Boolean),
          },
        });
        rawResult.push({
          id: 'lats',
          interactive: true,
          path: {
            left: [entry.path.left[1]].filter(Boolean),
            right: [entry.path.right[2]].filter(Boolean),
          },
        });
      } else {
        rawResult.push({
          id: 'middle-back',
          interactive: true,
          path: {
            left: [entry.path.left[0]].filter(Boolean),
            right: [entry.path.right[0]].filter(Boolean),
          },
        });
        rawResult.push({
          id: 'lats',
          interactive: true,
          path: {
            left: [entry.path.left[1]].filter(Boolean),
            right: [entry.path.right[1]].filter(Boolean),
          },
        });
      }
      continue;
    }

    // Remediate v3 gap #2: Split outer gluteal medius wing into dedicated abductors
    if (slug === 'gluteal') {
      if (sex === 'male') {
        rawResult.push({
          id: 'abductors',
          interactive: true,
          path: {
            left: [entry.path.left[0]].filter(Boolean),
            right: [entry.path.right[0]].filter(Boolean),
          },
        });
        rawResult.push({
          id: 'gluteal',
          interactive: true,
          path: {
            left: [entry.path.left[1]].filter(Boolean),
            right: [entry.path.right[1]].filter(Boolean),
          },
        });
      } else {
        rawResult.push({
          id: 'abductors',
          interactive: true,
          path: {
            left: [entry.path.left[0]].filter(Boolean),
            right: [entry.path.right[1]].filter(Boolean),
          },
        });
        rawResult.push({
          id: 'gluteal',
          interactive: true,
          path: {
            left: [entry.path.left[1]].filter(Boolean),
            right: [entry.path.right[0]].filter(Boolean),
          },
        });
      }
      continue;
    }

    let mappedId = slug;
    if (slug === 'deltoids') {
      mappedId = view === 'anterior' ? 'front-deltoids' : 'back-deltoids';
    } else if (slug === 'adductors') {
      mappedId = 'adductor';
    } else if (slug === 'tibialis') {
      mappedId = 'calves';
    }

    rawResult.push({
      id: mappedId,
      interactive: INTERACTIVE_IDS.has(mappedId),
      path: entry.path,
    });
  }

  // Remediate v3 gap #3: Supply posterior head and ankle paths on female posterior model
  if (sex === 'female' && view === 'posterior') {
    rawResult.push({
      id: 'head',
      interactive: false,
      path: {
        common: [
          'M 1094 206 C 1105 214 1126 220 1146 220 C 1166 220 1184 214 1194 206 C 1189 220 1180 230 1166 234 L 1118 234 C 1105 230 1097 220 1094 206 Z',
        ],
      },
    });
    rawResult.push({
      id: 'ankles',
      interactive: false,
      path: {
        left: [
          'M 1079 1352 C 1084 1358 1098 1359 1105 1354 L 1108 1371 C 1098 1375 1084 1374 1077 1370 Z',
        ],
        right: [
          'M 1179 1354 C 1186 1359 1200 1358 1206 1352 L 1208 1370 C 1200 1374 1186 1375 1177 1371 Z',
        ],
      },
    });
  }

  // Deduplicate parts by id (e.g., anterior calves + tibialis merged into one calves part) (L-008)
  const deduped = [];
  const byId = new Map();
  for (const part of rawResult) {
    const existing = byId.get(part.id);
    if (existing) {
      existing.path = mergePartPaths(existing.path, part.path);
    } else {
      const cloned = {
        ...part,
        path: {
          ...(part.path.left ? { left: [...part.path.left] } : {}),
          ...(part.path.right ? { right: [...part.path.right] } : {}),
          ...(part.path.common ? { common: [...part.path.common] } : {}),
        },
      };
      byId.set(part.id, cloned);
      deduped.push(cloned);
    }
  }

  // Attach calibrated explosion vectors
  return deduped.map((part) => {
    const vec = EXPLOSION_VECTORS[part.id] ?? { left: [0, 0], right: [0, 0], common: [0, 0] };
    return {
      ...part,
      vectors: {
        left: vec.left ?? [0, 0],
        right: vec.right ?? [0, 0],
        common: vec.common ?? [0, 0],
      },
    };
  });
}

// Canonical viewBox is padded to -170 -80 1064 1680 so zero exploded paths clip at 390px or 1440px
const registry = {
  canonicalViewBox: '-170 -80 1064 1680',
  male: {
    anterior: {
      normalizeTransform: 'translate(0, 0)',
      outlinePath: extractOutlinePath(wrapperMaleSrc, 'male-body-outline-front'),
      parts: transformBodyEntries(bodyFront, 'male', 'anterior'),
    },
    posterior: {
      normalizeTransform: 'translate(-724, 0)',
      outlinePath: extractOutlinePath(wrapperMaleSrc, 'male-body-outline-back'),
      parts: transformBodyEntries(bodyBack, 'male', 'posterior'),
    },
  },
  female: {
    anterior: {
      normalizeTransform: 'translate(16.48, 0) scale(0.94148) translate(50, 40)',
      outlinePath: extractOutlinePath(wrapperFemaleSrc, 'female-body-outline-front'),
      parts: transformBodyEntries(bodyFemaleFront, 'female', 'anterior'),
    },
    posterior: {
      normalizeTransform: 'translate(0, 46.77) scale(0.9354) translate(-756, 0)',
      outlinePath: extractOutlinePath(wrapperFemaleSrc, 'female-body-outline-back'),
      parts: transformBodyEntries(bodyFemaleBack, 'female', 'posterior'),
    },
  },
};

const outDir = path.join(rootDir, 'src', 'core', 'anatomy');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'anatomyData.generated.json');
fs.writeFileSync(outFile, JSON.stringify(registry));
console.log(`Generated canonical dual-gender anatomy registry -> ${outFile}`);
