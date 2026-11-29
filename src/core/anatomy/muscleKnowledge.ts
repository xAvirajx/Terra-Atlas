import type { InteractiveMuscleId } from '../types/domain';

export interface MuscleBrief {
  id: InteractiveMuscleId;
  name: string;
  scientificName: string;
  region: 'Upper Push' | 'Upper Pull' | 'Trunk & Core' | 'Lower Body';
  functionSummary: string;
  movementPattern: string;
  synergists: InteractiveMuscleId[];
  antagonists: InteractiveMuscleId[];
  weeklySetTarget: string;
  recoveryHours: string;
  formCue: string;
}

export const MUSCLE_KNOWLEDGE: Record<InteractiveMuscleId, MuscleBrief> = {
  chest: {
    id: 'chest',
    name: 'Pectorals',
    scientificName: 'Pectoralis Major & Minor',
    region: 'Upper Push',
    functionSummary:
      'Originates along the sternum, clavicle, and upper ribs and inserts on the humerus to horizontally adduct, flex, and internally rotate the upper arm.',
    movementPattern: 'Horizontal Push & Chest Fly',
    synergists: ['front-deltoids', 'triceps'],
    antagonists: ['middle-back', 'lats', 'back-deltoids'],
    weeklySetTarget: '10 to 16 hard sets/week',
    recoveryHours: '48 to 72 hours',
    formCue: 'Keep shoulder blades retracted and depressed while controlling the eccentric stretch across the chest.',
  },
  'front-deltoids': {
    id: 'front-deltoids',
    name: 'Anterior & Lateral Deltoids',
    scientificName: 'Deltoideus (Pars Clavicularis & Acromialis)',
    region: 'Upper Push',
    functionSummary:
      'Originates from the lateral clavicle and acromion to raise the arm forward (flexion) and out to the side (abduction).',
    movementPattern: 'Vertical Press & Lateral Raise',
    synergists: ['chest', 'triceps', 'trapezius'],
    antagonists: ['lats', 'back-deltoids'],
    weeklySetTarget: '8 to 16 direct + indirect sets/week',
    recoveryHours: '36 to 48 hours',
    formCue: 'Press slightly in the scapular plane (30 degrees forward) rather than flaring elbows straight out.',
  },
  'back-deltoids': {
    id: 'back-deltoids',
    name: 'Posterior Deltoids',
    scientificName: 'Deltoideus (Pars Spinalis)',
    region: 'Upper Pull',
    functionSummary:
      'Originates on the scapular spine and pulls the upper arm backward (horizontal abduction) and rotates it outward.',
    movementPattern: 'Reverse Fly & Face Pull',
    synergists: ['middle-back', 'trapezius', 'lats'],
    antagonists: ['chest', 'front-deltoids'],
    weeklySetTarget: '8 to 14 sets/week',
    recoveryHours: '36 to 48 hours',
    formCue: 'Lead with the elbows wide and avoid shrugging the upper traps toward the ears.',
  },
  biceps: {
    id: 'biceps',
    name: 'Biceps Brachii',
    scientificName: 'Biceps Brachii & Brachialis',
    region: 'Upper Pull',
    functionSummary:
      'Crosses both shoulder and elbow joints to flex the elbow and supinate the forearm during rows, chin-ups, and curls.',
    movementPattern: 'Elbow Flexion & Supination',
    synergists: ['forearm', 'lats', 'middle-back'],
    antagonists: ['triceps'],
    weeklySetTarget: '8 to 14 sets/week',
    recoveryHours: '36 to 48 hours',
    formCue: 'Keep the upper arm anchored beside the ribs and lower to a full straight-arm stretch.',
  },
  triceps: {
    id: 'triceps',
    name: 'Triceps Brachii',
    scientificName: 'Triceps Brachii (Long, Lateral, Medial Heads)',
    region: 'Upper Push',
    functionSummary:
      'Originates on the scapula and posterior humerus to extend the elbow across presses, dips, and overhead extensions.',
    movementPattern: 'Elbow Extension & Press Lockout',
    synergists: ['chest', 'front-deltoids'],
    antagonists: ['biceps'],
    weeklySetTarget: '8 to 14 sets/week',
    recoveryHours: '36 to 48 hours',
    formCue: 'Include at least one overhead movement to load the long head in its stretched position.',
  },
  forearm: {
    id: 'forearm',
    name: 'Forearms & Grip',
    scientificName: 'Brachioradialis & Wrist Flexors/Extensors',
    region: 'Upper Pull',
    functionSummary:
      'Stabilizes the wrist, drives pronation/supination, and supplies grip force across carries, deadlifts, and pull-ups.',
    movementPattern: 'Grip Carry & Wrist Flexion',
    synergists: ['biceps', 'lats'],
    antagonists: ['triceps'],
    weeklySetTarget: '4 to 10 direct sets/week',
    recoveryHours: '24 to 48 hours',
    formCue: 'Keep wrists stacked neutral during presses and squeeze the bar through the pinky and ring fingers on pulls.',
  },
  trapezius: {
    id: 'trapezius',
    name: 'Trapezius',
    scientificName: 'Trapezius (Upper, Middle, Lower Fibers)',
    region: 'Upper Pull',
    functionSummary:
      'Spans the occipital base and thoracic spine to elevate, retract, depress, and upward-rotate the shoulder blades.',
    movementPattern: 'Scapular Elevation & Retraction',
    synergists: ['middle-back', 'back-deltoids', 'neck'],
    antagonists: ['chest'],
    weeklySetTarget: '6 to 12 sets/week',
    recoveryHours: '48 hours',
    formCue: 'Pull shoulders back and slightly up toward the ears on shrugs; pause 1 second at peak contraction.',
  },
  lats: {
    id: 'lats',
    name: 'Latissimus Dorsi',
    scientificName: 'Latissimus Dorsi',
    region: 'Upper Pull',
    functionSummary:
      'Broad back fan originating from the thoracolumbar fascia and iliac crest to pull the upper arm down and back (shoulder extension and adduction).',
    movementPattern: 'Vertical Pull & Narrow-Arc Row',
    synergists: ['biceps', 'middle-back', 'back-deltoids'],
    antagonists: ['chest', 'front-deltoids'],
    weeklySetTarget: '10 to 16 sets/week',
    recoveryHours: '48 to 72 hours',
    formCue: 'Drive elbows down toward the hips rather than pulling with the hands behind the torso.',
  },
  'middle-back': {
    id: 'middle-back',
    name: 'Middle Back & Rhomboids',
    scientificName: 'Rhomboideus Major/Minor & Teres Major',
    region: 'Upper Pull',
    functionSummary:
      'Connects the thoracic spine to the medial scapula to squeeze the shoulder blades together and stabilize posture.',
    movementPattern: 'Horizontal Row & Scapular Retraction',
    synergists: ['lats', 'trapezius', 'back-deltoids', 'biceps'],
    antagonists: ['chest'],
    weeklySetTarget: '8 to 14 sets/week',
    recoveryHours: '48 hours',
    formCue: 'Let the shoulder blades protract gently on the stretch before pulling them cleanly around the ribcage.',
  },
  'lower-back': {
    id: 'lower-back',
    name: 'Erector Spinae',
    scientificName: 'Erector Spinae (Iliocostalis, Longissimus, Spinalis)',
    region: 'Trunk & Core',
    functionSummary:
      'Runs along the vertebral column to resist spinal flexion under heavy hinges and extend the torso.',
    movementPattern: 'Spinal Stabilization & Hip Hinge',
    synergists: ['gluteal', 'hamstring', 'abs'],
    antagonists: ['abs'],
    weeklySetTarget: '4 to 10 direct + hinge sets/week',
    recoveryHours: '48 to 72 hours',
    formCue: 'Brace the ribcage over the pelvis before initiating hip hinges rather than hyperextending the lumbar spine.',
  },
  abs: {
    id: 'abs',
    name: 'Rectus Abdominis',
    scientificName: 'Rectus Abdominis & Transverse Abdominis',
    region: 'Trunk & Core',
    functionSummary:
      'Connects the ribs to the pubic crest to flex the trunk, tilt the pelvis posteriorly, and resist spinal extension.',
    movementPattern: 'Spinal Flexion & Anti-Extension Brace',
    synergists: ['obliques', 'lower-back'],
    antagonists: ['lower-back'],
    weeklySetTarget: '6 to 12 direct sets/week',
    recoveryHours: '24 to 48 hours',
    formCue: 'Curl the ribcage toward the pelvis smoothly instead of swinging at the hip flexors.',
  },
  obliques: {
    id: 'obliques',
    name: 'External & Internal Obliques',
    scientificName: 'Obliquus Externus & Internus Abdominis',
    region: 'Trunk & Core',
    functionSummary:
      'Wraps the lateral torso diagonally to rotate the trunk, bend laterally, and resist rotational shear during carries and lunges.',
    movementPattern: 'Anti-Rotation & Lateral Flexion',
    synergists: ['abs', 'lower-back'],
    antagonists: ['obliques'],
    weeklySetTarget: '4 to 10 sets/week',
    recoveryHours: '24 to 48 hours',
    formCue: 'Exhale forcefully at peak brace to engage deep lateral core stiffness without lower-back twist.',
  },
  gluteal: {
    id: 'gluteal',
    name: 'Glutes',
    scientificName: 'Gluteus Maximus',
    region: 'Lower Body',
    functionSummary:
      'Largest hip extensor originating on the ilium and sacrum to lock out squats, hinges, bridges, and sprints.',
    movementPattern: 'Hip Extension & Squat Lockout',
    synergists: ['hamstring', 'quadriceps', 'abductors'],
    antagonists: ['quadriceps'],
    weeklySetTarget: '8 to 16 sets/week',
    recoveryHours: '48 to 72 hours',
    formCue: 'Tuck the ribs down at hip lockout so the glutes finish the extension rather thanarching the lower back.',
  },
  abductors: {
    id: 'abductors',
    name: 'Hip Abductors',
    scientificName: 'Gluteus Medius, Minimus & TFL',
    region: 'Lower Body',
    functionSummary:
      'Stabilizes the pelvis during single-leg stance (walking, running, split squats) and abducts the thigh.',
    movementPattern: 'Hip Abduction & Single-Leg Pelvic Control',
    synergists: ['gluteal', 'quadriceps'],
    antagonists: ['adductor'],
    weeklySetTarget: '4 to 10 sets/week',
    recoveryHours: '24 to 48 hours',
    formCue: 'Keep the pelvis level during single-leg lunges and avoid letting the knee collapse inward.',
  },
  adductor: {
    id: 'adductor',
    name: 'Hip Adductors',
    scientificName: 'Adductor Magnus, Longus & Gracilis',
    region: 'Lower Body',
    functionSummary:
      'Lines the inner thigh to pull the femur toward the midline and powerfully assist hip extension out of deep squats.',
    movementPattern: 'Deep Squat Extension & Hip Adduction',
    synergists: ['quadriceps', 'gluteal'],
    antagonists: ['abductors'],
    weeklySetTarget: '4 to 8 sets/week',
    recoveryHours: '48 hours',
    formCue: 'Control the bottom of deep squats and Cossack lunges to stretch and load the inner thigh safely.',
  },
  quadriceps: {
    id: 'quadriceps',
    name: 'Quadriceps',
    scientificName: 'Rectus Femoris & Vastus Lateralis/Medialis/Intermedius',
    region: 'Lower Body',
    functionSummary:
      'Extends the knee across squats, lunges, step-ups, and leg extensions while the rectus femoris also assists hip flexion.',
    movementPattern: 'Knee-Dominant Squat & Lunge',
    synergists: ['gluteal', 'adductor', 'calves'],
    antagonists: ['hamstring'],
    weeklySetTarget: '10 to 16 sets/week',
    recoveryHours: '48 to 72 hours',
    formCue: 'Allow the knees to track smoothly over the second and third toes to maximize deep quad knee flexion.',
  },
  hamstring: {
    id: 'hamstring',
    name: 'Hamstrings',
    scientificName: 'Biceps Femoris, Semitendinosus & Semimembranosus',
    region: 'Lower Body',
    functionSummary:
      'Crosses both hip and knee posteriorly to drive hip hinges (RDLs) and flex the knee (leg curls).',
    movementPattern: 'Hip Hinge & Knee Flexion',
    synergists: ['gluteal', 'lower-back', 'calves'],
    antagonists: ['quadriceps'],
    weeklySetTarget: '8 to 14 sets/week',
    recoveryHours: '48 to 72 hours',
    formCue: 'Pair a hip-hinge stretch (RDL) with a dedicated knee-flexion curl to train all hamstring heads.',
  },
  calves: {
    id: 'calves',
    name: 'Calves & Tibialis',
    scientificName: 'Gastrocnemius, Soleus & Tibialis Anterior',
    region: 'Lower Body',
    functionSummary:
      'Plantarflexes the ankle during propulsion and stabilizes ankle dorsiflexion during squats and running.',
    movementPattern: 'Ankle Plantarflexion & Gait Propulsion',
    synergists: ['quadriceps', 'hamstring'],
    antagonists: ['calves'],
    weeklySetTarget: '8 to 14 sets/week',
    recoveryHours: '24 to 48 hours',
    formCue: 'Pause for 1 to 2 seconds in the full bottom dorsiflexion stretch before pressing forcefully through the big toe.',
  },
  neck: {
    id: 'neck',
    name: 'Cervical Neck Stabilizers',
    scientificName: 'Sternocleidomastoid & Deep Cervical Flexors/Extensors',
    region: 'Upper Pull',
    functionSummary:
      'Stabilizes head alignment during heavy loaded carries, presses, and contact athletics.',
    movementPattern: 'Isometric Cervical Stabilization',
    synergists: ['trapezius'],
    antagonists: ['neck'],
    weeklySetTarget: '2 to 6 gentle sets/week',
    recoveryHours: '24 to 48 hours',
    formCue: 'Keep the chin gently tucked neutral during heavy lifts rather than craning forward.',
  },
};
