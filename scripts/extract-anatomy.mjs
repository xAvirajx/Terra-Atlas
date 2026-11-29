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

// Calibrated radial explosion vectors (dx, dy in canonical 724x1448 viewBox units)
const EXPLOSION_VECTORS = {
  head: { left: [0, -14], right: [0, -14], common: [0, -14] },
  hair: { left: [0, -14], right: [0, -14], common: [0, -14] },
  neck: { left: [-4, -10], right: [4, -10], common: [0, -10] },
  trapezius: { left: [-10, -12], right: [10, -12] },
  'front-deltoids': { left: [-18, -8], right: [18, -8] },
  'back-deltoids': { left: [-18, -8], right: [18, -8] },
  chest: { left: [-12, -4], right: [12, -4] },
  'middle-back': { left: [-11, -6], right: [11, -6] },
  lats: { left: [-16, 2], right: [16, 2] },
  'lower-back': { left: [-9, 4], right: [9, 4] },
  biceps: { left: [-22, 0], right: [22, 0] },
  triceps: { left: [-22, 2], right: [22, 2] },
  forearm: { left: [-26, 6], right: [26, 6] },
  hands: { left: [-26, 10], right: [26, 10] },
  abs: { left: [-6, 0], right: [6, 0] },
  obliques: { left: [-15, 2], right: [15, 2] },
  gluteal: { left: [-11, 8], right: [11, 8] },
  abductors: { left: [-18, 4], right: [18, 4] },
  adductor: { left: [-5, 10], right: [5, 10] },
  quadriceps: { left: [-13, 12], right: [13, 12] },
  hamstring: { left: [-13, 12], right: [13, 12] },
  knees: { left: [-12, 14], right: [12, 14] },
  tibialis: { left: [-13, 18], right: [13, 18] },
  calves: { left: [-13, 18], right: [13, 18] },
  ankles: { left: [-12, 20], right: [12, 20] },
  feet: { left: [-12, 22], right: [12, 22] },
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

function transformBodyEntries(entries, sex, view) {
  const result = [];

  for (const entry of entries) {
    const slug = entry.slug;

    // Remediate v3 gap #1: Split posterior upper-back into lats and middle-back
    if (slug === 'upper-back') {
      if (sex === 'male') {
        result.push({
          id: 'middle-back',
          interactive: true,
          path: {
            left: [entry.path.left[0], entry.path.left[2]].filter(Boolean),
            right: [entry.path.right[0], entry.path.right[1]].filter(Boolean),
          },
        });
        result.push({
          id: 'lats',
          interactive: true,
          path: {
            left: [entry.path.left[1]].filter(Boolean),
            right: [entry.path.right[2]].filter(Boolean),
          },
        });
      } else {
        result.push({
          id: 'middle-back',
          interactive: true,
          path: {
            left: [entry.path.left[0]].filter(Boolean),
            right: [entry.path.right[0]].filter(Boolean),
          },
        });
        result.push({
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
        result.push({
          id: 'abductors',
          interactive: true,
          path: {
            left: [entry.path.left[0]].filter(Boolean),
            right: [entry.path.right[0]].filter(Boolean),
          },
        });
        result.push({
          id: 'gluteal',
          interactive: true,
          path: {
            left: [entry.path.left[1]].filter(Boolean),
            right: [entry.path.right[1]].filter(Boolean),
          },
        });
      } else {
        result.push({
          id: 'abductors',
          interactive: true,
          path: {
            left: [entry.path.left[0]].filter(Boolean),
            right: [entry.path.right[1]].filter(Boolean),
          },
        });
        result.push({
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
    }

    // Remediate anterior calves vs tibialis: map tibialis as calves interactive or non-interactive calves
    if (slug === 'tibialis') {
      mappedId = 'calves';
    }

    result.push({
      id: mappedId,
      interactive: INTERACTIVE_IDS.has(mappedId),
      path: entry.path,
    });
  }

  // Remediate v3 gap #3: Supply posterior head and ankle paths on female posterior model
  if (sex === 'female' && view === 'posterior') {
    result.push({
      id: 'head',
      interactive: false,
      path: {
        common: [
          'M 1094 206 C 1105 214 1126 220 1146 220 C 1166 220 1184 214 1194 206 C 1189 220 1180 230 1166 234 L 1118 234 C 1105 230 1097 220 1094 206 Z',
        ],
      },
    });
    result.push({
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

  // Attach explosion vectors
  return result.map((part) => {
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

// Canonical viewBox is 0 0 724 1448 across all 4 models via viewTransform
const registry = {
  canonicalViewBox: '0 0 724 1448',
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
