import type { Recipe } from '../types/recipe';

/**
 * Curated pairings for all 272 recipes in Send Noods.
 * Concise, practical, home-kitchen-friendly accompaniments (never redundant with the dish itself).
 */
export const RECIPE_PAIRINGS: Record<string, string> = {
  // ── Asian (15) ────────────────────────────────────────────────────────────
  'cheesy-mushroom-basil-momo-pockets': 'Pair with spicy chili crisp, momo chutney, or miso soup',
  'egg-fried-rice': 'Pair with chili oil, crispy tofu, or smashed cucumber salad',
  'freezer-aisle-fried-rice': 'Pair with fried egg, chili crisp, or steamed edamame',
  'fresh-spring-rolls': 'Pair with peanut dipping sauce, nuoc cham, or miso soup',
  'gyoza-soup': 'Pair with steamed edamame, sesame cucumbers, or chili oil',
  'mapo-tofu': 'Pair with steamed jasmine rice, sesame broccoli, or cucumber salad',
  'mapo-tofu-lava-s': 'Pair with steamed jasmine rice, baby bok choy, or scallion pancakes',
  'miso-soup': 'Pair with steamed rice, crispy tofu, or avocado sushi rolls',
  'pad-woon-sen': 'Pair with fresh spring rolls, lime wedges, or cucumber salad',
  'peanut-noodles-with-crunchy-veg': 'Pair with crispy tofu, steamed edamame, or chili crisp',
  'thai-green-curry': 'Pair with steamed jasmine rice, Thai basil, or roti',
  'veg-crispy-honey-chilli-noodles': 'Pair with vegetable dumplings, edamame, or cucumber salad',
  'vegetable-dumplings': 'Pair with soy-chili dipping sauce, miso soup, or edamame',
  'vegetable-pad-thai': 'Pair with fresh spring rolls, crushed peanuts, and lime',
  'vegetable-tom-kha-soup': 'Pair with steamed jasmine rice or fresh spring rolls',

  // ── Breads & Rice (8) ─────────────────────────────────────────────────────
  'dal-khichdi': 'Pair with plain yogurt, roasted papad, pickle, and ghee',
  'garlic-naan': 'Pair with paneer butter masala, dal makhani, or chole',
  'jeera-rice': 'Pair with dal tadka, rajma, or any North Indian curry',
  'moong-dal-khichdi': 'Pair with cucumber raita, roasted papad, and mango pickle',
  'phulka': 'Pair with sabzi, dal tadka, or any paneer curry',
  'tender-coconut-pulao': 'Pair with cucumber raita, kerala stew, or roasted papad',
  'vegetable-biryani': 'Pair with cucumber raita, kachumber salad, or mirchi salan',
  'vegetable-pulao': 'Pair with cucumber raita, dal tadka, or roasted papad',

  // ── Brunch (13) ───────────────────────────────────────────────────────────
  'avocado-za-atar-toast': 'Pair with soft-boiled eggs, cherry tomatoes, or iced coffee',
  'avocado-toast-with-egg': 'Pair with arugula salad, hot sauce, or a cappuccino',
  'beans-greens-toast': 'Pair with a fried egg, lemony arugula, or brewed coffee',
  'creamy-mushroom-on-toast': 'Pair with dressed arugula, poached egg, or a latte',
  'curry-chickpea-salad-toast': 'Pair with cucumber slices, kettle chips, or iced tea',
  'housemade-granola': 'Pair with Greek yogurt, fresh berries, and warm honey',
  'huevos-rancheros': 'Pair with sliced avocado, warm tortillas, or cafe de olla',
  'masala-omelette': 'Pair with buttered toast, pav, or hot masala chai',
  'nova-lox-bagel': 'Pair with capers, dill, cucumber salad, or iced coffee',
  'pb-j-toast': 'Pair with sliced banana, cold milk, or brewed coffee',
  'portobello-goat-cheese-sourdough-sandwich': 'Pair with tomato soup, arugula salad, or sweet potato fries',
  'pumpkin-muhammara-toast': 'Pair with poached eggs, dressed greens, or chai latte',
  'smoked-salmon-toast': 'Pair with lemony greens, capers, or a crisp mimosa',

  // ── Café (22) ─────────────────────────────────────────────────────────────
  'americano': 'Pair with buttered sourdough toast, biscotti, or banana bread',
  'banana-bread-latte': 'Pair with toasted walnut bread, granola, or oat cookies',
  'brewed-coffee': 'Pair with avocado toast, masala omelette, or banana muffins',
  'cappuccino': 'Pair with almond croissant, biscotti, or cinnamon toast',
  'chai-cider': 'Pair with ginger cookies, roasted nuts, or apple slices',
  'chai-latte': 'Pair with samosas, banana bread muffins, or spiced cookies',
  'cortado': 'Pair with dark chocolate, shortbread, or sourdough toast',
  'egg-cream': 'Pair with soft pretzels, grilled cheese, or kettle chips',
  'eggnog': 'Pair with ginger snaps, spiced cake, or dark chocolate',
  'espresso': 'Pair with dark chocolate square, biscotti, or sparkling water',
  'flavor-syrups': 'Pair with iced lattes, cold brew, or sparkling sodas',
  'golden-milk-latte': 'Pair with toasted almonds, dates, or oat cookies',
  'hot-chocolate': 'Pair with buttered toast, marshmallows, or shortbread',
  'hot-cider': 'Pair with sharp cheddar, spiced cookies, or apple tart',
  'hot-tea': 'Pair with butter biscuits, poha, or toasted sandwiches',
  'iced-coffee': 'Pair with avocado toast, granola yogurt bowl, or bagels',
  'iced-tea': 'Pair with wraps, pasta salad, or crispy sandwiches',
  'latte': 'Pair with sourdough toast, banana bread, or egg bhurji',
  'lemonade': 'Pair with tacos, Mediterranean wraps, or summer salads',
  'macchiato': 'Pair with dark chocolate, biscotti, or almond pastry',
  'matcha-latte': 'Pair with buttered toast, sesame cookies, or fruit bowl',
  'mocha': 'Pair with hazelnut biscotti, brownies, or banana bread',

  // ── Chutneys, Raitas & Sides (5) ──────────────────────────────────────────
  'coconut-chutney': 'Pair with masala dosa, idli, medu vada, or ven pongal',
  'cucumber-raita': 'Pair with vegetable biryani, pulao, or aloo paratha',
  'kachumber-salad': 'Pair with dal tadka, biryani, kebabs, or curries',
  'mint-coriander-chutney': 'Pair with samosas, paneer tikka, sandwiches, or chaat',
  'peanut-chutney': 'Pair with idli, crispy dosa, or rava upma',

  // ── Cocktails & Drinks (43) ───────────────────────────────────────────────
  'amalfi-sunset-crossroads-kitchen-las-vegas-spiritless': 'Pair with marinated olives, bruschetta, or citrus salad',
  'ananas-nimbu-pani': 'Pair with samosas, bhel puri, or spicy chaat',
  'aperol-spritz': 'Pair with marinated olives, arancini, or flatbread pizza',
  'back-in-black-berry-crossroads-kitchen-las-vegas': 'Pair with goat cheese crostini, figs, or dark chocolate',
  'bees-knees': 'Pair with lemony salads, goat cheese dip, or roasted nuts',
  'blakes-margherita': 'Pair with guacamole, black bean tacos, or tortilla chips',
  'blue-cheese-martini': 'Pair with castelvetrano olives, kettle chips, or truffle fries',
  'bumble-bee-cooler': 'Pair with grilled sandwiches, hummus wraps, or summer salads',
  'calcutta-express': 'Pair with paneer tikka, samosas, or spiced cashews',
  'carajillo-batched': 'Pair with Basque cheesecake, tiramisu, or dark chocolate',
  'cardamom-espresso-martini': 'Pair with Basque cheesecake, gajar halwa cookie, or biscotti',
  'chai-tea-ni': 'Pair with spiced nuts, samosa danish, or brownie bars',
  'cucumber-fizz-crossroads-kitchen-las-vegas-spiritless': 'Pair with fresh spring rolls, crudo, or herby salads',
  'electric-youth': 'Pair with crispy dumplings, spring rolls, or Thai salads',
  'espresso-martin-o-crossroads-kitchen-las-vegas-spiritless': 'Pair with chocolate cheesecake, biscotti, or dates',
  'espresso-martini-tequila': 'Pair with dark chocolate, churros, or cheesecake bars',
  'gold-rush': 'Pair with sharp cheddar, spiced pecans, or smoked arancini',
  'golden-detox': 'Pair with avocado toast, quinoa bowls, or sprouted cheela',
  'hey-baby-crossroads-kitchen-las-vegas': 'Pair with stuffed zucchini blossoms, olives, or feta dip',
  'kesari-shikanji': 'Pair with kachori chaat, aloo paratha, or paneer tikka',
  'lets-get-cozy': 'Pair with cheese & pâté, roasted nuts, or apple tart',
  'life-s-been-good-crossroads-kitchen-las-vegas': 'Pair with seared dates, olives, or truffle potatoes',
  'lilikoi-jaljeera': 'Pair with bhel puri, papdi chaat, or vegetable pakora',
  'lychee-on-the-beach': 'Pair with vegetable dumplings, pad thai, or spring rolls',
  'mango-lassi': 'Pair with spicy paneer curries, biryani, or aloo paratha',
  'masala-chai-old-fashioned': 'Pair with spiced nuts, dark chocolate, or paneer ghee roast',
  'midnight-city-crossroads-kitchen-las-vegas': 'Pair with mushroom flatbread, olives, or aged cheese',
  'mimosa-bar': 'Pair with avocado toast, lox bagels, or veggie frittata',
  'mint-remedy': 'Pair with falafel bowls, Mediterranean wraps, or grilled flatbread',
  'miss-narangi': 'Pair with spiced almonds, citrus salads, or Moroccan cigars',
  'mr-figgin': 'Pair with figs & feta, toasted sourdough, or blue cheese salad',
  'nine-to-five-crossroads-kitchen-las-vegas-spiritless': 'Pair with olives, focaccia, or Mediterranean snacks',
  'paanwala': 'Pair with kebabs, paneer tikka, or post-dinner mithai',
  'paper-plane': 'Pair with arancini, pizza, or roasted rosemary nuts',
  'spicy-mango-margarita': 'Pair with guacamole, black bean tacos, or quesadillas',
  'take-it-easy-crossroads-kitchen-las-vegas': 'Pair with guacamole, flatbreads, or citrus crudo',
  'temperance': 'Pair with hummus & pita, marinated olives, or veggie flatbread',
  'the-neighbors-wife': 'Pair with cheese board, marinated olives, or crispy flatbread',
  'the-night-manager': 'Pair with dark chocolate, smoked almonds, or truffle fries',
  'the-only-living-boy-in-ny-crossroads-kitchen-las-vegas': 'Pair with truffle potatoes, mushroom risotto, or olives',
  'walk-this-way-crossroads-kitchen-las-vegas': 'Pair with grilled flatbread, roasted nuts, or figs & feta',
  'whiskey-sour-truffles-on-the-rocks': 'Pair with sharp cheddar, spiced nuts, or grilled cheese',
  'witchy-woman-crossroads-kitchen-las-vegas': 'Pair with goat cheese crostini, beets, or dark chocolate',

  // ── Desserts (12) ─────────────────────────────────────────────────────────
  'banana-bread-muffins': 'Pair with hot coffee, chai latte, or salted butter',
  'besan-laddu': 'Pair with hot masala chai or filter coffee',
  'eggless-triple-chocolate-cheesecake': 'Pair with espresso, fresh raspberries, or cardamom martini',
  'fudge-brownie-cheesecake-bars': 'Pair with vanilla ice cream, cold milk, or espresso',
  'gajar-halwa-cookie': 'Pair with masala chai, vanilla ice cream, or cold milk',
  'gajar-ka-halwa': 'Pair with vanilla ice cream, toasted pistachios, or rabri',
  'ghee-mysore-pak': 'Pair with South Indian filter coffee or hot tea',
  'gulab-jamun': 'Pair with vanilla ice cream, rabri, or sliced pistachios',
  'karauni-basque-cheesecake': 'Pair with espresso, macerated berries, or carajillo',
  'mango-roll-cake': 'Pair with iced green tea, jasmine tea, or fresh mango',
  'rice-kheer': 'Pair with warm pooris, toasted almonds, or cardamom tea',
  'shrikhand': 'Pair with hot pooris, saffron strands, and pistachios',

  // ── Indian Breakfast & Snacks (21) ────────────────────────────────────────
  'aloo-paratha': 'Pair with plain yogurt, mango pickle, and salted butter',
  'batatyache-kaap': 'Pair with dal-rice, curd rice, or kokum solkadhi',
  'besan-chilla': 'Pair with mint-coriander chutney, plain yogurt, or masala chai',
  'bhel-puri': 'Pair with masala chai, nimbu pani, or crispy sev',
  'bombay-style-egg-bhurji': 'Pair with buttered pav, toasted sourdough, or chapatis',
  'crispy-paneer-sandwich': 'Pair with mint chutney, tomato soup, or masala chai',
  'dahi-bhalla-papdi-chaat': 'Pair with tamarind chutney, mint chutney, and nimbu pani',
  'dhokla': 'Pair with mint-coriander chutney, sweet chutney, and hot chai',
  'green-moong-sprouts-cheela': 'Pair with mint-coriander chutney, Greek yogurt, or ginger tea',
  'hara-bhara-kebab': 'Pair with mint-coriander chutney, pickled onions, and kachumber',
  'instant-sabudana-vada': 'Pair with peanut-yogurt dip, green chutney, and hot chai',
  'kachori-chaat': 'Pair with tamarind chutney, chilled yogurt, and nimbu pani',
  'misal-pav': 'Pair with buttered pav, chopped red onions, farsan, and lime',
  'moong-dal-pakode-ki-chaat': 'Pair with mint chutney, tamarind chutney, and masala chai',
  'pav-bhaji': 'Pair with buttered toasted pav, diced red onions, and lime',
  'poha': 'Pair with masala chai, roasted peanuts, sev, and lemon',
  'sabudana-khichdi': 'Pair with plain yogurt, lime wedges, and masala chai',
  'samosa': 'Pair with mint-coriander chutney, tamarind chutney, and masala chai',
  'samosa-danish': 'Pair with mint chutney, tamarind glaze, or hot masala chai',
  'shaved-paneer-sandwich': 'Pair with mint chutney, tomato soup, or kettle chips',
  'vegetable-pakora': 'Pair with mint-coriander chutney, ketchup, and hot masala chai',

  // ── Italian & Mediterranean (33) ──────────────────────────────────────────
  'baba-ganoush': 'Pair with warm pita bread, cucumber spears, and olives',
  'campfire-gnocchi': 'Pair with arugula salad, garlic bread, or roasted broccolini',
  'cauliflower-gnocchi-with-zhoug-feta': 'Pair with lemony arugula salad or crusty sourdough bread',
  'eggplant-filet': 'Pair with garlic mashed potatoes, crusty bread, or arugula salad',
  'eggplant-parmigiana': 'Pair with garlic bread, caesar salad, or lemony arugula',
  'fettuccine-and-truffles': 'Pair with peppery arugula salad, crusty bread, or roasted asparagus',
  'fusilli-pesto': 'Pair with garlic bread, burrata tomatoes, or caesar salad',
  'gnocchi-in-sage-butter': 'Pair with bitter greens salad, roasted squash, or crusty bread',
  'greek-salad': 'Pair with warm pita, hummus, or crusty sourdough bread',
  'grilled-lion-s-mane-steak': 'Pair with mashed potatoes, charred broccolini, or crusty bread',
  'heirloom-butter-beans': 'Pair with crusty toasted sourdough, lemony greens, or olive oil',
  'house-made-italian-sausage': 'Pair with crusty hoagie rolls, sautéed peppers, or creamy polenta',
  'hummus': 'Pair with warm pita bread, pita chips, and crisp veggies',
  'jordanian-mansaf-vegetarian': 'Pair with vermicelli rice, toasted pine nuts, and flatbread',
  'lasagna-bolognese': 'Pair with garlic bread, caesar salad, or roasted broccolini',
  'linguine-scallops': 'Pair with crusty sourdough, lemony arugula, or roasted asparagus',
  'mafaldine-cacio-e-pepe': 'Pair with shaved fennel salad, roasted broccolini, or garlic bread',
  'minestrone': 'Pair with crusty sourdough bread, garlic toast, or grilled cheese',
  'mushroom-risotto': 'Pair with arugula-parmesan salad, roasted asparagus, or crusty bread',
  'pepperoni-pizza': 'Pair with caesar salad, chili honey, or marinated olives',
  'pesto-pasta': 'Pair with garlic bread, roasted cherry tomatoes, or green salad',
  'rapini-pizza': 'Pair with lemony arugula salad, chili flakes, or olives',
  'roasted-tomato-pasta': 'Pair with garlic bread, burrata, or crisp green salad',
  'sausage-peppers-and-onions-pizza': 'Pair with caesar salad, radicchio salad, or garlic knots',
  'scallopini-parmesan-or-milanese': 'Pair with lemony arugula salad, buttered spaghetti, or crusty bread',
  'scallopini-piccata': 'Pair with crusty bread, lemony angel hair, or roasted broccolini',
  'spaghetti-carbonara': 'Pair with crisp arugula salad, roasted asparagus, or garlic bread',
  'spanakopita': 'Pair with Greek salad, tzatziki, or lemon wedges',
  'spicy-rigatoni-vodka': 'Pair with garlic bread, caesar salad, or roasted broccolini',
  'spinach-and-artichoke-ravioli': 'Pair with crusty bread, arugula salad, or roasted zucchini',
  'tagliatelle-bolognese': 'Pair with garlic bread, caesar salad, or shaved parmesan',
  'tortellini-spinach-soup': 'Pair with crusty sourdough, garlic bread, or grilled cheese',
  'truffle-mushroom-bianca': 'Pair with peppery arugula salad, truffle oil, or olives',

  // ── Mexican (6) ───────────────────────────────────────────────────────────
  'birria-tacos-vegetarian': 'Pair with warm consommé for dipping, lime, and pickled onions',
  'black-bean-tacos': 'Pair with guacamole, tortilla chips, and pickled jalapeños',
  'burrito-bowl': 'Pair with tortilla chips, guacamole, and hot sauce',
  'cauliflower-tacos': 'Pair with lime crema, tortilla chips, and street corn salad',
  'guacamole': 'Pair with warm tortilla chips, quesadillas, or veggie tacos',
  'sweet-potato-black-bean-tacos': 'Pair with avocado crema, tortilla chips, and lime wedges',

  // ── North Indian (16) ─────────────────────────────────────────────────────
  'aloo-gobi': 'Pair with chapatis, jeera rice, or plain yogurt',
  'bhindi-masala': 'Pair with hot phulkas, dal tadka, and jeera rice',
  'bhindi-masala-gravy': 'Pair with hot phulkas, garlic naan, or jeera rice',
  'chainsoo-dal': 'Pair with steamed basmati rice, ghee, and kachumber salad',
  'chole': 'Pair with bhature, garlic naan, jeera rice, or chapatis',
  'dal-makhani': 'Pair with garlic naan, jeera rice, or lachha paratha',
  'dal-tadka': 'Pair with steamed rice, jeera rice, or warm phulkas',
  'dhaba-style-egg-curry': 'Pair with steamed basmati rice, jeera rice, or garlic naan',
  'galouti-kabab-vegetarian': 'Pair with ulte tawe ka paratha, mint chutney, and pickled onions',
  'kashmiri-wazwan-vegetarian': 'Pair with saffron basmati rice, garlic naan, or walnut chutney',
  'khatti-meethi-kaddu-ki-sabzi': 'Pair with hot pooris, phulkas, or dal-rice',
  'kosha-kathal-jackfruit-kosha-mangsho-style': 'Pair with steamed basmati rice, luchi, or flaky paratha',
  'lasooni-corn-palak': 'Pair with garlic naan, chapatis, or jeera rice',
  'maharashtrian-bharli-vangi': 'Pair with jowar bhakri, hot chapatis, or steamed basmati rice',
  'malai-kofta': 'Pair with garlic naan, jeera rice, or saffron pulao',
  'mushroom-masala': 'Pair with chapatis, garlic naan, or jeera rice',
  'rajma': 'Pair with steamed basmati rice, kachumber salad, and pickled onions',
  'sanpiau-vegetarian': 'Pair with crispy rice crackers, chili oil, and fresh lime',

  // ── Paneer (10) ───────────────────────────────────────────────────────────
  'hyderabadi-paneer-masala': 'Pair with garlic naan, jeera rice, or chapatis',
  'kadai-paneer': 'Pair with garlic naan, lachha paratha, or phulkas',
  'matar-paneer': 'Pair with jeera rice, hot phulkas, or quinoa',
  'palak-paneer': 'Pair with garlic naan, chapatis, or jeera rice',
  'paneer-afghani': 'Pair with garlic naan, chapatis, or jeera rice',
  'paneer-butter-masala': 'Pair with garlic naan, jeera rice, or flaky paratha',
  'paneer-ghee-roast': 'Pair with neer dosa, Malabar parotta, or steamed rice',
  'paneer-sandwich-lava-s': 'Pair with mint-coriander chutney, tomato soup, or masala chai',
  'paneer-tikka': 'Pair with mint-coriander chutney, pickled red onions, and naan',
  'til-diya-paneer-black-sesame-assam-style': 'Pair with steamed jasmine or basmati rice and cucumber salad',

  // ── Recipes to Try (10) ───────────────────────────────────────────────────
  'apollo-bagels': 'Pair with scallion cream cheese, salted butter, or lox',
  'feta-and-olive-oil-dip': 'Pair with warm sourdough, pita chips, and crisp cucumbers',
  'grilled-cheese-with-goat-gouda': 'Pair with creamy tomato soup, dill pickles, or arugula salad',
  'hidden-veggie-protein-pasta': 'Pair with garlic bread, green salad, or roasted broccolini',
  'maharashtrian-baingan': 'Pair with jowar bhakri, hot chapatis, or steamed rice',
  'pear-blue-cheese-salad': 'Pair with crusty sourdough bread, tomato soup, or risotto',
  'quesadillas': 'Pair with guacamole, sour cream, and salsa verde',
  'shakshuka': 'Pair with crusty sourdough bread, warm pita, or labneh',
  'silken-tofu': 'Pair with steamed jasmine rice, chili crisp, and sesame greens',
  'sweet-potato-fries': 'Pair with garlic aioli, spicy mayo, or veggie sandwiches',

  // ── Salads & Sides (12) ───────────────────────────────────────────────────
  'baby-brussels-sprouts': 'Pair with creamy pasta, risotto, or crusty sourdough',
  'brussels-sprout-salad': 'Pair with warm sourdough bread, squash soup, or pasta',
  'caesar-salad': 'Pair with garlic bread, pizza, or creamy tomato soup',
  'grilled-radicchio-salad': 'Pair with wood-fired pizza, risotto, or crusty sourdough',
  'honeynut-squash-soup': 'Pair with crusty sourdough, grilled cheese, or toasted pepitas',
  'kale-salad': 'Pair with crusty sourdough bread, white bean soup, or flatbread',
  'lentil-and-farro-stuffed-artichoke': 'Pair with lemony arugula salad, garlic aioli, or crusty bread',
  'porcini-and-chestnut-barley-risotto': 'Pair with bitter greens salad, crusty bread, or roasted Brussels',
  'roasted-sweet-potato-wedges': 'Pair with herb yogurt dip, wraps, or black bean tacos',
  'smashed-potato-salad': 'Pair with grilled sandwiches, veggie skewers, or crisp greens',
  'truffle-potatoes': 'Pair with arugula salad, garlic aioli, or mushroom flatbread',
  'wedge-salad': 'Pair with crusty garlic bread, tomato soup, or truffle potatoes',

  // ── South Indian (21) ─────────────────────────────────────────────────────
  'cauliflower-chickpea-curry': 'Pair with steamed basmati rice, quinoa, or warm chapatis',
  'chuppi-masala-dosa': 'Pair with coconut chutney, hot sambar, and filter coffee',
  'curd-rice': 'Pair with mango pickle, roasted papad, or batatyache kaap',
  'hyderabadi-marag-vegetarian': 'Pair with warm sheermal, garlic naan, or jeera rice',
  'idli': 'Pair with hot sambar, coconut chutney, and gun powder ghee',
  'indian-cauliflower-curry': 'Pair with steamed basmati rice, chapatis, or jeera rice',
  'instant-sponge-dosa': 'Pair with coconut chutney, vegetable sagu, or hot sambar',
  'kathirikai-kara-curry': 'Pair with steamed rice, curd rice, or hot phulkas',
  'kerala-vegetable-stew': 'Pair with appam, idiyappam, Malabar parotta, or steamed rice',
  'lemon-rice': 'Pair with plain yogurt, roasted papad, or potato fry',
  'maddur-vada': 'Pair with coconut chutney and hot filter coffee',
  'medu-vada': 'Pair with hot sambar, coconut chutney, and filter coffee',
  'millet-dosa': 'Pair with peanut chutney, coconut chutney, and sambar',
  'paneer-pulusu-chepala-pulusu-style': 'Pair with hot steamed rice, ghee, and crispy papad',
  'pepper-rasam': 'Pair with hot steamed rice, ghee, and crispy potato fry',
  'pepper-rasam-milagu-rasam': 'Pair with hot steamed rice, ghee, and roasted papad',
  'pineapple-gojju': 'Pair with hot steamed rice, curd rice, or dosa',
  'rava-upma': 'Pair with coconut chutney, lime wedge, and filter coffee',
  'regular-dosa': 'Pair with coconut chutney, peanut chutney, and hot sambar',
  'sambar': 'Pair with steamed rice, idli, dosa, or medu vada',
  'ven-pongal': 'Pair with coconut chutney, tiffin sambar, and filter coffee',

  // ── Starters (9) ──────────────────────────────────────────────────────────
  'calamari-fritti': 'Pair with marinara sauce, garlic aioli, and lemon wedges',
  'cheese-and-pate': 'Pair with toasted baguette, fig jam, and cornichons',
  'figs-and-feta': 'Pair with crusty sourdough, toasted walnuts, and hot honey',
  'kohlrabi-and-green-apple-crudo': 'Pair with crusty sourdough, crisp aperitivo, or toasted seeds',
  'meatballs': 'Pair with crusty garlic bread, polenta, or spaghetti marinara',
  'moroccan-cigars': 'Pair with harissa yogurt dip, mint tea, or cucumber salad',
  'seared-dates-with-feta-and-pistachio': 'Pair with crusty sourdough, bitter greens, or a crisp spritz',
  'smoked-cauliflower-arancini': 'Pair with warm marinara, lemony arugula, or an Aperol spritz',
  'stuffed-zucchini-blossoms': 'Pair with lemony arugula, marinara dip, or a crisp spritz',

  // ── Work Meals (16) ───────────────────────────────────────────────────────
  'chickpea-salad': 'Pair with warm pita bread, sourdough toast, or pita chips',
  'creamy-tomato-soup': 'Pair with crusty sourdough, garlic bread, or grilled cheese',
  'falafel-bowl': 'Pair with warm pita, extra tahini, or pickled turnips',
  'hearty-vegetable-white-bean-soup': 'Pair with crusty sourdough bread, garlic toast, or parmesan',
  'hummus-roasted-vegetable-wraps': 'Pair with kettle chips, cucumber salad, or tomato soup',
  'lentil-roasted-vegetable-salad': 'Pair with crusty sourdough bread, warm pita, or labneh',
  'mediterranean-pasta-salad': 'Pair with garlic bread, hummus & pita, or iced lemonade',
  'pesto-paneer-and-egg-smash-wrap': 'Pair with tomato soup, kettle chips, or iced coffee',
  'quinoa-black-bean-stuffed-peppers': 'Pair with tortilla chips, guacamole, or lime crema',
  'quinoa-bowl-with-tahini-lemon': 'Pair with warm pita bread, roasted chickpeas, or mint tea',
  'santa-fe-salad': 'Pair with tortilla chips, warm quesadilla, or avocado crema',
  'smoked-salmon-new-potato-salad': 'Pair with crusty sourdough bread, dill, and lemon wedges',
  'soba-noodle-salad': 'Pair with crispy tofu, steamed edamame, or miso soup',
  'spinach-ricotta-pasta-bake': 'Pair with garlic bread, caesar salad, or roasted broccolini',
  'veggie-frittata': 'Pair with buttered sourdough toast, arugula salad, or hot sauce',
  'zesty-chickpea-and-avocado-toast': 'Pair with tomato soup, arugula salad, or iced coffee',
};

/**
 * Returns a tailored pairing suggestion for any recipe — uses our curated 272-recipe map first,
 * then falls back to smart culinary rules for any future imported or Notion-synced recipe.
 */
export function getRecipePairing(recipe: Recipe): string {
  const exact = RECIPE_PAIRINGS[recipe.slug];
  if (exact) return exact;

  const title = (recipe.title || '').toLowerCase();
  const cols = (recipe.collections || []).join(' ').toLowerCase();

  // Smart fallbacks for future recipes
  if (cols.includes('cocktail') || /martini|margarita|spritz|negroni|old fashioned|sour|cooler|mojito|paloma/.test(title)) {
    return 'Pair with marinated olives, spiced nuts, or bar snacks';
  }
  if (cols.includes('café') || cols.includes('cafe') || /latte|coffee|espresso|cappuccino|chai|tea|cider|mocha/.test(title)) {
    return 'Pair with sourdough toast, biscotti, or banana bread';
  }
  if (cols.includes('dessert') || /cake|cookie|brownie|halwa|laddu|jamun|kheer|tart|muffin|pie/.test(title)) {
    return 'Pair with vanilla ice cream, espresso, or hot masala chai';
  }
  if (/\b(soup|bisque|chowder|broth|minestrone)\b/.test(title)) {
    return 'Pair with crusty sourdough, garlic bread, or grilled cheese';
  }
  if (/\b(salad|slaw|crudo)\b/.test(title)) {
    return 'Pair with crusty sourdough bread, warm pita, or soup';
  }
  if (/\b(pasta|spaghetti|rigatoni|fettuccine|linguine|fusilli|penne|gnocchi|lasagna|ravioli|tagliatelle|mafaldine)\b/.test(title)) {
    return 'Pair with garlic bread, arugula salad, or roasted broccolini';
  }
  if (/\b(pizza|flatbread|focaccia)\b/.test(title)) {
    return 'Pair with caesar salad, marinated olives, or chili honey';
  }
  if (/\b(risotto)\b/.test(title)) {
    return 'Pair with peppery arugula salad, roasted asparagus, or crusty bread';
  }
  if (/\b(taco|quesadilla|burrito|enchilada|nachos)\b/.test(title)) {
    return 'Pair with guacamole, tortilla chips, and lime wedges';
  }
  if (/\b(sandwich|wrap|panini|toast|bagel|grilled cheese)\b/.test(title)) {
    return 'Pair with creamy tomato soup, kettle chips, or green salad';
  }
  if (/\b(dosa|idli|vada|uttapam|upma|pongal)\b/.test(title)) {
    return 'Pair with coconut chutney, hot sambar, and filter coffee';
  }
  if (/\b(biryani|pulao|khichdi|fried rice)\b/.test(title)) {
    return 'Pair with cucumber raita, roasted papad, or kachumber salad';
  }
  if (/\b(noodle|pad thai|ramen|soba|udon|stir[- ]?fry|tofu|dumpling|momo|gyoza)\b/.test(title)) {
    return 'Pair with steamed edamame, cucumber salad, or chili crisp';
  }
  if (cols.includes('paneer') || /\b(sabzi|bhindi|baingan|aloo gobi|kofta|tikka|masala|palak)\b/.test(title)) {
    return 'Pair with chapatis, garlic naan, or jeera rice';
  }
  if (/\b(dal|curry|stew|rasam|sambar|rajma|chole|kadhi|korma|pulusu|gojju)\b/.test(title)) {
    return 'Pair with steamed basmati rice, quinoa, or warm chapatis';
  }
  if (/\b(chaat|samosa|pakora|kebab|kabab|dhokla|cheela|chilla|paratha)\b/.test(title)) {
    return 'Pair with mint-coriander chutney, yogurt, and masala chai';
  }
  if (/\b(dip|hummus|chutney|raita|guacamole|baba ganoush)\b/.test(title)) {
    return 'Pair with warm pita bread, tortilla chips, or crisp veggies';
  }
  return 'Pair with crusty bread, steamed rice, or a crisp green salad';
}
