import { gemini, geminiText, handle, HttpError } from './_lib/server.js';

const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';

const AISLES = [
  'Fruit & Veg',
  'Herbs',
  'Dairy & Eggs',
  'Spices & Masalas',
  'Grains, Dals & Flours',
  'Oils, Sauces & Condiments',
  'Bakery & Snacks',
  'Nuts & Sweeteners',
  'Bar & Drinks',
  'Other',
] as const;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: {
            type: 'STRING',
            description:
              'Clean American / Western ingredient name in Title Case (e.g. "Eggplant", "Cilantro", "Bell pepper", "Yogurt", "Okra", "Scallions", "Chickpea flour", "Spinach").',
          },
          spokenAs: {
            type: 'STRING',
            nullable: true,
            description:
              'Original spoken term ONLY if it was converted from an Indian/British name to an American/Western name (e.g. "brinjals" -> name "Eggplant", spokenAs "brinjals"). Null otherwise.',
          },
          quantity: {
            type: 'STRING',
            description: 'Concise quantity string if mentioned (e.g. "4 pcs", "2 lbs", "1 bunch", "1/2 bag", "2 blocks"), or empty string "" if none mentioned.',
          },
          action: {
            type: 'STRING',
            enum: ['update', 'add_permanent', 'remove'],
            description:
              '"update" = currently in stock (default); "add_permanent" = user asked to add permanently / keep as staple; "remove" = user said they are out of / finished / ran out of this item.',
          },
          aisle: {
            type: 'STRING',
            enum: [...AISLES],
          },
        },
        required: ['name', 'quantity', 'action', 'aisle'],
      },
    },
  },
  required: ['items'],
};

export const POST = handle(async (request: Request) => {
  const body = (await request.json().catch(() => ({}))) as { transcript?: string; existingNames?: string[] };
  const transcript = (body.transcript || '').trim();
  if (!transcript) {
    throw new HttpError(400, 'Please speak or type the pantry items to detect.');
  }

  const systemPrompt = [
    'You extract grocery & pantry items from natural spoken or typed kitchen updates.',
    'STRICT NORMALIZATION RULES (American / Western names, ZERO duplicates):',
    '- ALWAYS convert Indian or British ingredient names into their standard American/Western equivalents whenever one exists:',
    '  * brinjal / baingan / kathirikai / aubergine -> Eggplant',
    '  * dhania / coriander leaves / fresh coriander -> Cilantro',
    '  * capsicum / shimla mirch -> Bell pepper',
    '  * curd / dahi -> Yogurt',
    '  * bhindi / ladyfinger -> Okra',
    '  * spring onion / green onion -> Scallions',
    '  * palak -> Spinach',
    '  * aloo -> Potato',
    '  * gobi -> Cauliflower',
    '  * pyaz -> Onion',
    '  * tamatar -> Tomato',
    '  * adrak -> Ginger',
    '  * lahsun -> Garlic',
    '  * matar / mutter -> Green peas',
    '  * pudina -> Mint',
    '  * lauki / ghiya -> Bottle gourd',
    '  * karela -> Bitter melon',
    '  * mooli -> Daikon radish',
    '  * besan / gram flour -> Chickpea flour',
    '  * atta -> Whole wheat flour',
    '  * maida -> All-purpose flour',
    '  * sooji / rava -> Semolina',
    '  * cornflour -> Cornstarch',
    '  * poha -> Flattened rice',
    '  * sabudana -> Tapioca pearls',
    '  * rajma -> Kidney beans',
    '  * chana / chole -> Chickpeas',
    '  * moong -> Mung beans',
    '  * hing -> Asafoetida',
    '  * haldi -> Turmeric',
    '  * jeera -> Cumin seeds',
    '  * saunf -> Fennel seeds',
    '  * ajwain -> Carom seeds',
    '  * elaichi -> Cardamom',
    '  * laung -> Cloves',
    '  * dalchini -> Cinnamon',
    '  * tej patta -> Bay leaf',
    '  * amchur -> Mango powder',
    '  * kasuri methi -> Dried fenugreek leaves',
    '  * malai / fresh cream -> Heavy cream',
    '  * courgette -> Zucchini',
    '  * rocket -> Arugula',
    '- Keep uniquely Indian items without a separate Western name as-is (e.g. Paneer, Ghee, Garam masala, Curry leaves, Toor dal, Urad dal, Basmati rice).',
    '- If the user mentions an item twice under Indian and Western names (e.g. "brinjal and eggplant"), merge them into ONE single entry.',
    '- Detect quantities naturally (e.g. "four brinjals" -> "4", "two pounds of paneer" -> "2 lbs", "half a bag of spinach" -> "1/2 bag", "a bunch of cilantro" -> "1 bunch").',
    '- Detect action:',
    '  * "remove" if user says "out of", "no more", "finished", "ran out of", "remove", "empty"',
    '  * "add_permanent" if user says "permanently", "always", "staple", "add permanently", "keep stocked"',
    '  * "update" otherwise (currently on hand / bought / have).',
  ].join('\n');

  const raw = await gemini(MODEL, {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `SPOKEN / TYPED PANTRY UPDATE:\n"${transcript}"\n\nExtract every pantry item cleanly.`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      thinkingConfig: { thinkingBudget: 0 },
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
    },
  });

  const parsed = JSON.parse(geminiText(raw)) as {
    items?: Array<{
      name: string;
      spokenAs?: string | null;
      quantity: string;
      action: 'update' | 'add_permanent' | 'remove';
      aisle: (typeof AISLES)[number];
    }>;
  };

  return { items: parsed.items || [] };
});
