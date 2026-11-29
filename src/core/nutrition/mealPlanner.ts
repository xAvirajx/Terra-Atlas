import type { CuisineStyle, DietaryPattern, UserProfile } from '../types/domain';
import type { NutritionPlan } from './nutritionEngine';

export interface MealBlueprint {
  slot: string;
  title: string;
  items: string[];
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  calories: number;
  tags: string[];
}

interface MealTemplate {
  title: string;
  items: string[];
  dietary: DietaryPattern[];
  allergens: string[];
  macroSplit: { p: number; c: number; f: number }; // relative proportions summing ~1
}

const REGIONAL_LIBRARY: Record<CuisineStyle, Record<'breakfast' | 'lunch' | 'snack' | 'dinner' | 'evening', MealTemplate[]>> = {
  indian_south_asian: {
    breakfast: [
      {
        title: 'Moong Dal Chilla & Hung Curd Plate',
        items: ['2 savory green moong dal chillas', '150g low-fat hung curd / dahi', 'Mint-coriander chutney'],
        dietary: ['vegetarian', 'eggetarian', 'omnivore', 'pescatarian', 'vegan'],
        allergens: ['dairy'],
        macroSplit: { p: 0.3, c: 0.5, f: 0.2 },
      },
      {
        title: 'Masala Egg Bhurji & Multigrain Roti',
        items: ['3 whole eggs + 3 egg whites bhurji with onion & tomato', '2 phulkas (whole wheat)', 'Sliced cucumber'],
        dietary: ['eggetarian', 'omnivore'],
        allergens: ['eggs', 'gluten'],
        macroSplit: { p: 0.36, c: 0.38, f: 0.26 },
      },
      {
        title: 'Tofu & Besan Scramble with Poha',
        items: ['150g spiced crumbled firm tofu', 'Flattened rice (poha) with peas & roasted peanuts', 'Lemon wedge'],
        dietary: ['vegan', 'vegetarian', 'eggetarian', 'omnivore', 'pescatarian'],
        allergens: ['soy', 'peanuts'],
        macroSplit: { p: 0.28, c: 0.52, f: 0.2 },
      },
    ],
    lunch: [
      {
        title: 'Tandoori Chicken / Paneer Tikka Thali',
        items: ['Grilled chicken breast OR low-fat paneer tikka', 'Steamed basmati rice or 2 rotis', 'Tadka dal & kachumber salad'],
        dietary: ['omnivore', 'vegetarian', 'eggetarian'],
        allergens: ['dairy'],
        macroSplit: { p: 0.35, c: 0.45, f: 0.2 },
      },
      {
        title: 'Rajma & Quinoa-Rice Bowl with Soya Chunks',
        items: ['Simmered kidney beans (rajma)', 'Spiced soya chunks stir-fry', 'Steamed brown & white rice blend', 'Onion-lemon salad'],
        dietary: ['vegan', 'vegetarian', 'eggetarian', 'omnivore', 'pescatarian'],
        allergens: ['soy'],
        macroSplit: { p: 0.32, c: 0.52, f: 0.16 },
      },
      {
        title: 'Malabar Grilled Fish & Red Matta Rice',
        items: ['Turmeric-pepper seared fish fillet', 'Red matta rice', 'Cabbage thoran & rasam'],
        dietary: ['pescatarian', 'omnivore'],
        allergens: ['fish'],
        macroSplit: { p: 0.36, c: 0.44, f: 0.2 },
      },
    ],
    snack: [
      {
        title: 'Roasted Chana, Sprouts & Whey/Plant Shake',
        items: ['1 scoop whey or pea-rice protein in water', 'Roasted black chana & sprouted moong chaat', '1 medium guava or apple'],
        dietary: ['vegetarian', 'eggetarian', 'omnivore', 'pescatarian', 'vegan'],
        allergens: [],
        macroSplit: { p: 0.45, c: 0.42, f: 0.13 },
      },
    ],
    dinner: [
      {
        title: 'Palak Paneer / Palak Tofu & Jowar Bhakri',
        items: ['Spinach puree simmered with paneer or extra-firm tofu', '2 jowar/bajra rotis', 'Roasted cumin raita or salad'],
        dietary: ['vegetarian', 'eggetarian', 'omnivore', 'pescatarian', 'vegan'],
        allergens: ['dairy', 'soy'],
        macroSplit: { p: 0.32, c: 0.42, f: 0.26 },
      },
      {
        title: 'Homestyle Chicken Curry & Steamed Jeera Rice',
        items: ['Lean chicken thigh & breast curry (measured oil)', 'Jeera rice', 'Steamed French beans & carrots'],
        dietary: ['omnivore'],
        allergens: [],
        macroSplit: { p: 0.38, c: 0.42, f: 0.2 },
      },
    ],
    evening: [
      {
        title: 'Warm Casein / Spiced Almond Milk & Chia',
        items: ['250ml warm milk or fortified soy milk with cardamom', '1 tbsp soaked chia seeds'],
        dietary: ['vegetarian', 'eggetarian', 'omnivore', 'pescatarian', 'vegan'],
        allergens: ['dairy', 'soy'],
        macroSplit: { p: 0.34, c: 0.32, f: 0.34 },
      },
    ],
  },
  mediterranean: {
    breakfast: [
      {
        title: 'Greek Yogurt Bowl with Walnuts & Berries',
        items: ['250g 0% strained Greek yogurt', 'Mixed berries & rolled oats', 'Toasted walnuts & cinnamon'],
        dietary: ['vegetarian', 'eggetarian', 'omnivore', 'pescatarian'],
        allergens: ['dairy', 'tree nuts'],
        macroSplit: { p: 0.35, c: 0.42, f: 0.23 },
      },
      {
        title: 'Shakshuka Eggs & Sourdough Toast',
        items: ['3 poached eggs in spiced tomato-pepper sauce', '2 slices whole-grain sourdough', 'Fresh parsley'],
        dietary: ['eggetarian', 'omnivore'],
        allergens: ['eggs', 'gluten'],
        macroSplit: { p: 0.32, c: 0.4, f: 0.28 },
      },
      {
        title: 'Chickpea Flour Frittata & Herb Tomatoes',
        items: ['Savory chickpea-spinach farinata', 'Charred cherry tomatoes & olives', 'Pumpkin seeds'],
        dietary: ['vegan', 'vegetarian', 'eggetarian', 'omnivore', 'pescatarian'],
        allergens: [],
        macroSplit: { p: 0.28, c: 0.46, f: 0.26 },
      },
    ],
    lunch: [
      {
        title: 'Lemon Herb Chicken / Salmon & Farro Salad',
        items: ['Grilled chicken breast or wild salmon', 'Cooked farro or quinoa', 'Cucumber, feta/olives, olive oil & lemon'],
        dietary: ['omnivore', 'pescatarian'],
        allergens: ['fish', 'dairy', 'gluten'],
        macroSplit: { p: 0.36, c: 0.4, f: 0.24 },
      },
      {
        title: 'Lentil, Roasted Halloumi / Tempeh & Tabouli',
        items: ['Puy lentils & parsley bulgur tabouli', 'Seared halloumi or marinated tempeh', 'Tahini lemon drizzle'],
        dietary: ['vegetarian', 'eggetarian', 'vegan', 'omnivore', 'pescatarian'],
        allergens: ['dairy', 'soy', 'sesame'],
        macroSplit: { p: 0.3, c: 0.46, f: 0.24 },
      },
    ],
    snack: [
      {
        title: 'Hummus, Crisp Veg & Cottage Cheese / Edamame',
        items: ['Classic chickpea hummus', 'Bell pepper & cucumber spears', 'Low-fat cottage cheese or shelled edamame'],
        dietary: ['vegetarian', 'eggetarian', 'omnivore', 'pescatarian', 'vegan'],
        allergens: ['sesame', 'dairy', 'soy'],
        macroSplit: { p: 0.34, c: 0.42, f: 0.24 },
      },
    ],
    dinner: [
      {
        title: 'Baked Sea Bass / Chicken Souvlaki & Potatoes',
        items: ['Oregano-lemon roasted sea bass or chicken skewers', 'Baby roasted potatoes', 'Charred zucchini & arugula'],
        dietary: ['omnivore', 'pescatarian'],
        allergens: ['fish'],
        macroSplit: { p: 0.38, c: 0.42, f: 0.2 },
      },
      {
        title: 'White Bean, Artichoke & Seitan/Tofu Stew',
        items: ['Cannellini beans simmered with rosemary & tomato', 'Seared herb tofu', 'Whole-grain crusty bread'],
        dietary: ['vegan', 'vegetarian', 'eggetarian', 'omnivore', 'pescatarian'],
        allergens: ['soy', 'gluten'],
        macroSplit: { p: 0.32, c: 0.48, f: 0.2 },
      },
    ],
    evening: [
      {
        title: 'Skyr / Soy Yogurt with Pistachios & Figs',
        items: ['200g strained Skyr or unsweetened soy yogurt', 'Sliced fresh fig & crushed pistachios'],
        dietary: ['vegetarian', 'eggetarian', 'omnivore', 'pescatarian', 'vegan'],
        allergens: ['dairy', 'soy', 'tree nuts'],
        macroSplit: { p: 0.38, c: 0.36, f: 0.26 },
      },
    ],
  },
  western: {
    breakfast: [
      {
        title: 'Protein Oats with Whey/Pea Isolate & Berries',
        items: ['Rolled oats cooked with milk or soy milk', '1 scoop protein stirred in', 'Blueberries & 1 tbsp almond butter'],
        dietary: ['vegetarian', 'eggetarian', 'omnivore', 'pescatarian', 'vegan'],
        allergens: ['tree nuts', 'dairy', 'soy'],
        macroSplit: { p: 0.34, c: 0.46, f: 0.2 },
      },
      {
        title: 'Egg-White & Cheddar Bagel Melt with Turkey/Tofu',
        items: ['2 whole eggs + 4 egg whites', 'Whole-wheat bagel thin', 'Side of sliced strawberries'],
        dietary: ['eggetarian', 'omnivore'],
        allergens: ['eggs', 'dairy', 'gluten'],
        macroSplit: { p: 0.36, c: 0.42, f: 0.22 },
      },
    ],
    lunch: [
      {
        title: 'Seared Sirloin / Chicken Breast & Sweet Potato',
        items: ['Lean sirloin steak or grilled chicken breast', 'Baked sweet potato', 'Steamed broccoli & olive oil'],
        dietary: ['omnivore'],
        allergens: [],
        macroSplit: { p: 0.38, c: 0.42, f: 0.2 },
      },
      {
        title: 'Black Bean, Quinoa & Crispy Tempeh Burrito Bowl',
        items: ['Seasoned black beans & tri-color quinoa', 'Smoky grilled tempeh or pan-seared salmon', 'Pico de gallo & avocado'],
        dietary: ['vegan', 'vegetarian', 'eggetarian', 'pescatarian', 'omnivore'],
        allergens: ['soy', 'fish'],
        macroSplit: { p: 0.3, c: 0.48, f: 0.22 },
      },
    ],
    snack: [
      {
        title: 'Greek Yogurt / Plant Protein & Banana Toast',
        items: ['Protein shake or 200g Greek yogurt', 'Rice cakes or sourdough with 1 banana'],
        dietary: ['vegetarian', 'eggetarian', 'omnivore', 'pescatarian', 'vegan'],
        allergens: ['dairy', 'gluten'],
        macroSplit: { p: 0.42, c: 0.46, f: 0.12 },
      },
    ],
    dinner: [
      {
        title: 'Herb-Crusted Cod / Turkey & Roasted Potatoes',
        items: ['Oven-baked cod or lean ground turkey skillet', 'Crispy rosemary baby potatoes', 'Green beans & side greens'],
        dietary: ['omnivore', 'pescatarian'],
        allergens: ['fish'],
        macroSplit: { p: 0.38, c: 0.42, f: 0.2 },
      },
      {
        title: 'Lentil Bolognese over Chickpea Pasta',
        items: ['High-protein chickpea fusilli', 'Red lentil & mushroom marinara', 'Nutritional yeast & steamed asparagus'],
        dietary: ['vegan', 'vegetarian', 'eggetarian', 'omnivore', 'pescatarian'],
        allergens: [],
        macroSplit: { p: 0.32, c: 0.5, f: 0.18 },
      },
    ],
    evening: [
      {
        title: 'Cottage Cheese / Soy Pudding & Tart Cherries',
        items: ['200g low-fat cottage cheese or silken tofu chocolate mousse', 'Handful of tart cherries'],
        dietary: ['vegetarian', 'eggetarian', 'omnivore', 'pescatarian', 'vegan'],
        allergens: ['dairy', 'soy'],
        macroSplit: { p: 0.42, c: 0.34, f: 0.24 },
      },
    ],
  },
};

function matchesAllergies(template: MealTemplate, allergies: string[]): boolean {
  if (allergies.length === 0) return true;
  const normalized = allergies.map((a) => a.trim().toLowerCase()).filter(Boolean);
  return !template.allergens.some((al) => normalized.includes(al.toLowerCase()));
}

export function generateRegionalMealPlan(profile: UserProfile, plan: NutritionPlan): MealBlueprint[] {
  const slotsCount = Math.min(5, Math.max(3, profile.mealsPerDay));
  const slotKeys: Array<'breakfast' | 'lunch' | 'snack' | 'dinner' | 'evening'> =
    slotsCount === 3
      ? ['breakfast', 'lunch', 'dinner']
      : slotsCount === 4
        ? ['breakfast', 'lunch', 'snack', 'dinner']
        : ['breakfast', 'lunch', 'snack', 'dinner', 'evening'];

  const slotLabels: Record<string, string> = {
    breakfast: 'Meal 1 (Morning)',
    lunch: 'Meal 2 (Midday)',
    snack: 'Meal 3 (Pre / Post Training)',
    dinner: slotsCount === 3 ? 'Meal 3 (Evening)' : 'Meal 4 (Evening)',
    evening: 'Meal 5 (Late Recovery)',
  };

  const calorieWeights: Record<string, number> =
    slotsCount === 3
      ? { breakfast: 0.3, lunch: 0.38, dinner: 0.32 }
      : slotsCount === 4
        ? { breakfast: 0.25, lunch: 0.32, snack: 0.15, dinner: 0.28 }
        : { breakfast: 0.22, lunch: 0.28, snack: 0.14, dinner: 0.24, evening: 0.12 };

  const cuisinePool = REGIONAL_LIBRARY[profile.cuisineStyle] ?? REGIONAL_LIBRARY.western;

  return slotKeys.map((key) => {
    const candidates = cuisinePool[key] ?? [];
    const strictMatches = candidates.filter(
      (t) => t.dietary.includes(profile.dietaryPattern) && matchesAllergies(t, profile.allergies),
    );
    const dietaryMatches = candidates.filter((t) => t.dietary.includes(profile.dietaryPattern));
    const chosen = strictMatches[0] ?? dietaryMatches[0] ?? candidates[0];

    const share = calorieWeights[key] ?? 1 / slotKeys.length;
    const proteinGrams = Math.max(20, Math.round(plan.macros.proteinGrams * share));
    const carbsGrams = Math.round(plan.macros.carbsGrams * share);
    const fatGrams = Math.round(plan.macros.fatGrams * share);
    const calories = proteinGrams * 4 + carbsGrams * 4 + fatGrams * 9;

    const tags = [profile.dietaryPattern, profile.cuisineStyle.replace(/_/g, ' ')];
    if (profile.allergies.length > 0 && strictMatches.length === 0) {
      tags.push('swap allergen item if needed');
    }

    return {
      slot: slotLabels[key],
      title: chosen.title,
      items: chosen.items,
      proteinGrams,
      carbsGrams,
      fatGrams,
      calories,
      tags,
    };
  });
}
