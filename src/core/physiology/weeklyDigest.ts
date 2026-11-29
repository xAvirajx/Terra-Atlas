import type { PhysiqueGoal, TrainingModality } from '../types/domain';

export interface PhysiologyInsightInput {
  weekNumber: number; // 1 to 24+
  goal: PhysiqueGoal;
  modality: TrainingModality;
  adherencePct: number; // 0 to 100
  weightChangeWeekKg: number | null;
  avgHunger: number; // 1 to 5
  consecutiveHighHungerDays: number;
  plateauDays: number;
  weeklySetsTotal: number;
}

export interface CitationItem {
  label: string;
  detail: string;
}

export interface PhysiologyDigest {
  phaseTitle: string;
  weekRangeLabel: string;
  internalChanges: Array<{
    heading: string;
    summary: string;
    citation: CitationItem;
  }>;
  physicalChanges: Array<{
    heading: string;
    summary: string;
  }>;
  reactiveCallout: {
    tone: 'sage' | 'ochre' | 'rust';
    title: string;
    guidance: string;
  } | null;
  disclaimer: string;
}

const DISCLAIMER =
  'Educational physiology summary grounded in peer-reviewed sports science ranges. Individual responses vary; this is not medical diagnosis or clinical advice.';

export function generateWeeklyPhysiologyDigest(input: PhysiologyInsightInput): PhysiologyDigest {
  const week = Math.max(1, Math.round(input.weekNumber));
  const isDeficit = input.goal === 'fat_loss' || input.goal === 'recomposition';
  const isEndurance = input.modality === 'cardio' || input.modality === 'hybrid' || input.goal === 'endurance';

  // Phase 1: Weeks 1 to 2
  if (week <= 2) {
    const internalChanges = [
      {
        heading: 'Glycogen & Intracellular Fluid Flux',
        summary:
          'Skeletal muscle stores roughly 500 g of glycogen, and each gram binds 3 to 4 g of water. Initial carbohydrate or training-volume shifts commonly swing scale weight by +/-1.0 to 2.5 kg within days without reflecting rapid fat gain or loss.',
        citation: {
          label: 'Bioenergetics Glycogen-Water Model',
          detail: 'Intracellular muscle glycogen binding (~3-4 g H2O per g glycogen) explains rapid Week 1-2 scale shifts.',
        },
      },
      {
        heading: 'Neural Drive & Transient Edema',
        summary:
          'Early strength improvements come primarily from motor-unit recruitment and firing-rate increases (+3.3 +/- 2.5 pps) rather than new contractile tissue. Immediate fullness or soreness reflects transient muscle-damage edema.',
        citation: {
          label: 'Damas et al. (2016)',
          detail: 'Initial resistance-training weeks exhibit elevated damage edema before repeated-bout attenuation.',
        },
      },
      {
        heading: 'Acute Post-Exercise Appetite Signaling',
        summary:
          'Single training sessions transiently suppress acylated ghrelin (-16.5%) and raise satiety peptides PYY (+8.9%) and PP (+15%), with GLP-1 showing a +13.1% median trend (p = 0.078). Note that trials measure acute multi-hour windows; chronic hunger still tracks overall energy balance.',
        citation: {
          label: 'Schubert et al. (2014) Meta-Analysis',
          detail: 'Acute exercise appetite-hormone review (multi-hour post-exercise window; publication bias caveat noted).',
        },
      },
    ];

    if (isEndurance) {
      internalChanges.push({
        heading: 'Plasma Volume Expansion',
        summary:
          'Consistent aerobic work expands blood plasma volume within 10 to 14 days, supporting stroke volume and thermoregulation even before structural cardiac remodeling occurs.',
        citation: {
          label: 'Endurance Cardiovascular Adaptation',
          detail: 'Early plasma volume expansion precedes slower resting heart rate shifts seen across 20-week blocks (HERITAGE Study).',
        },
      });
    }

    let reactiveCallout: PhysiologyDigest['reactiveCallout'] = null;
    if (input.weightChangeWeekKg !== null && input.weightChangeWeekKg > 1.0) {
      reactiveCallout = {
        tone: 'sage',
        title: 'Week 1 Scale Jump Logged (+' + input.weightChangeWeekKg.toFixed(1) + ' kg)',
        guidance:
          'A >1 kg jump right after starting lifting reflects intracellular glycogen replenishment and repair fluid inside trained muscles, not sudden adipose gain. Keep targets steady.',
      };
    }

    return {
      phaseTitle: 'Fluid, Neural & Acute Appetite Phase',
      weekRangeLabel: `Week ${week} (Weeks 1 to 2 Window)`,
      internalChanges,
      physicalChanges: [
        {
          heading: 'Scale Noise vs. Tissue Signal',
          summary:
            'Daily scale weight fluctuates from sodium, glycogen, and repair fluid. Watch the 7-day moving average instead of single morning weigh-ins.',
        },
        {
          heading: 'Coordination & Muscular Fullness',
          summary:
            `With ${input.weeklySetsTotal} logged sets this week, expect steadier bar/bodyweight control and local muscle fullness from acute blood flow and glycogen uptake.`,
        },
      ],
      reactiveCallout,
      disclaimer: DISCLAIMER,
    };
  }

  // Phase 2: Weeks 3 to 6
  if (week <= 6) {
    const internalChanges = [
      {
        heading: 'Repeated-Bout Attenuation & True MyoPS',
        summary:
          'By weeks 3 to 6, repeated-bout adaptation dampens acute muscle-damage edema so elevated myofibrillar protein synthesis (MyoPS) directs energy toward true structural fiber cross-sectional growth.',
        citation: {
          label: 'Damas et al. (2016)',
          detail: 'MyoPS correlates with hypertrophy once early training-induced muscle damage attenuates.',
        },
      },
      {
        heading: isDeficit ? 'Endocrine Hunger & NEAT Drift' : 'Mitochondrial & Metabolic Remodeling',
        summary: isDeficit
          ? 'During sustained deficits beyond week 3, declining leptin and rising baseline ghrelin elevate food focus while spontaneous non-exercise movement (NEAT) can subtly drift downward.'
          : 'Sustained training volume stimulates mitochondrial network remodeling by week 6 alongside improved work capacity between sets.',
        citation: {
          label: 'ISSN Position Stand (2026) / Endocrine Review',
          detail: 'Chronic energy deficits drive gradual appetite signaling and movement-economy adjustments.',
        },
      },
    ];

    let reactiveCallout: PhysiologyDigest['reactiveCallout'] = null;
    if (isDeficit && (input.consecutiveHighHungerDays >= 7 || input.avgHunger >= 4)) {
      reactiveCallout = {
        tone: 'ochre',
        title: 'Elevated Deficit Hunger Detected',
        guidance:
          'Logged hunger averaged >=4/5 across recent days. Distribute protein across 3 to 4 solid meals (2.3+ g/kg LBM or 1.9+ g/kg BW) and prioritize high-volume fibrous vegetables, potatoes, or soups.',
      };
    } else if (input.adherencePct < 60) {
      reactiveCallout = {
        tone: 'ochre',
        title: 'Lower Weekly Adherence (' + Math.round(input.adherencePct) + '%)',
        guidance:
          'Missed days simply extend the timeline smoothly without erasing earlier neural adaptations. Aim for 2 to 3 anchor sessions this week before chasing extra volume.',
      };
    }

    return {
      phaseTitle: 'Damage Attenuation & Endocrine Drift',
      weekRangeLabel: `Week ${week} (Weeks 3 to 6 Window)`,
      internalChanges,
      physicalChanges: [
        {
          heading: 'Clearer Weight-Trend Velocity',
          summary:
            'Early glycogen water noise settles, allowing true weekly weight-trend velocity (target ~0.5% to 0.7% loss/week in cuts or gradual gain in surpluses) to emerge.',
        },
        {
          heading: 'Progressive Load & Rep Progression',
          summary:
            'Soreness stabilizes at manageable levels while logged reps and loads climb across core compound movements.',
        },
      ],
      reactiveCallout,
      disclaimer: DISCLAIMER,
    };
  }

  // Phase 3: Weeks 7 to 12+
  const internalChanges = [
    {
      heading: 'Movement Economy & Adaptive Thermogenesis',
      summary:
        'Sustained weight loss reduces the mechanical energy cost of moving (e.g., 6 kg loss cuts walking cost ~22%; 13% loss lowers activity expenditure ~143 kcal/day) and can trigger modest drops in resting expenditure and NEAT. ISSN 2026 notes adaptive thermogenesis is not inevitable and typically attenuates once weight stabilizes.',
      citation: {
        label: 'ISSN Position Stand (2026)',
        detail: 'Energy cost of movement falls with body mass; maintenance diet breaks relieve subjective fatigue.',
      },
    },
    {
      heading: 'Cumulative Structural Remodeling',
      summary:
        'Consistent resistance overload drives measurable myofibrillar cross-sectional growth, while endurance work yields gradual aerobic efficiency and a modest resting heart rate drop over 20-week blocks.',
      citation: {
        label: 'HERITAGE Family Study / Morton et al. (2018)',
        detail: '20-week endurance adaptation shows modest RHR drop; chronic protein + overload supports lean mass accretion.',
        },
    },
  ];

  let reactiveCallout: PhysiologyDigest['reactiveCallout'] = null;
  if (isDeficit && input.plateauDays >= 14 && input.adherencePct >= 85) {
    reactiveCallout = {
      tone: 'ochre',
      title: '14-Day Weight Plateau at High Adherence',
      guidance:
        'Despite >=85% adherence, scale trend held flat for 14+ days. Consider either a 1-week maintenance diet break (shown in trials to lower hunger/irritability) or a -100 kcal / +1,500 daily steps step-wise adjustment.',
    };
  } else if (input.adherencePct >= 80) {
    reactiveCallout = {
      tone: 'sage',
      title: 'Steady Structural Momentum',
      guidance:
        'Consistent logging at ' + Math.round(input.adherencePct) + '% adherence supports cumulative myofibrillar and silhouette changes reflected in your Physique Projection.',
    };
  }

  return {
    phaseTitle: 'Visible Hypertrophy & Metabolic Adaptation',
    weekRangeLabel: `Week ${week} (Weeks 7 to 12+ Window)`,
    internalChanges,
    physicalChanges: [
      {
        heading: 'Measurable Silhouette & Posture Changes',
        summary:
          'Cumulative fiber cross-sectional growth and adipose reduction translate into noticeable shoulder-to-waist taper, upper-back thickness, and limb definition.',
      },
      {
        heading: 'Empirical Target Calibration',
        summary:
          'Compare your 3-week moving average weight against plan pacing to decide whether to hold steady, adjust by +/-100 kcal, or take a planned maintenance week.',
      },
    ],
    reactiveCallout,
    disclaimer: DISCLAIMER,
  };
}
