import type { Recipe } from '../types/recipe';

export const CRAFT_COCKTAILS: Recipe[] = [
  {
    "slug": "spicy-mango-margarita",
    "title": "Spicy Mango Margarita",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 2 cocktails · Prep 5 min",
    "lines": [
      {
        "t": "Chilli-lime rim",
        "h": true
      },
      {
        "t": "1 lime wedge",
        "h": false
      },
      {
        "t": "1 tbsp flaky salt + 1/2 tsp Kashmiri chilli powder or Tajin",
        "h": false
      },
      {
        "t": "Cocktail",
        "h": true
      },
      {
        "t": "3 oz blanco tequila",
        "h": false
      },
      {
        "t": "1 1/2 oz ripe mango puree",
        "h": false
      },
      {
        "t": "1 oz fresh lime juice",
        "h": false
      },
      {
        "t": "3/4 oz Cointreau or triple sec",
        "h": false
      },
      {
        "t": "1/2 oz agave syrup",
        "h": false
      },
      {
        "t": "3 thin jalapeño slices",
        "h": false
      },
      {
        "t": "Ice, for shaking and rocks glasses",
        "h": false
      }
    ],
    "groups": [
      {
        "name": "Chilli-lime rim",
        "from": 0,
        "to": 2
      },
      {
        "name": "Cocktail",
        "from": 3,
        "to": 10
      }
    ],
    "steps": [
      "Rub rims of two rocks glasses with lime wedge; dip in flaky salt and chilli powder mix. Fill glasses with fresh ice.",
      "Muddle 3 jalapeño slices gently with 1 oz fresh lime juice and 1/2 oz agave syrup in a cocktail shaker.",
      "Add 3 oz tequila, 1 1/2 oz mango puree, 3/4 oz Cointreau, and ice; shake hard for 12 seconds → frosty tin.",
      "Double-strain cocktail into prepared rocks glasses and garnish with a fresh lime wheel."
    ],
    "cells": [
      {
        "label": "Rim rocks glasses",
        "col": 0,
        "span": [
          0,
          2
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 0
      },
      {
        "label": "Muddle jalapeño slices",
        "col": 0,
        "span": [
          6,
          9
        ],
        "full": false,
        "track": 1,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Shake cocktail vigorously",
        "col": 1,
        "span": [
          4,
          10
        ],
        "full": false,
        "track": 1,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 2
      },
      {
        "label": "Double-strain into glasses",
        "col": 2,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": true,
        "timer": null,
        "step": 3
      }
    ],
    "tracks": 2
  },
  {
    "slug": "cardamom-espresso-martini",
    "title": "Cardamom Espresso Martini",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 2 cocktails · Prep 6 min",
    "lines": [
      {
        "t": "Cardamom syrup",
        "h": true
      },
      {
        "t": "2 green cardamom pods, lightly crushed",
        "h": false
      },
      {
        "t": "1 oz simple syrup",
        "h": false
      },
      {
        "t": "Martini",
        "h": true
      },
      {
        "t": "3 oz vodka",
        "h": false
      },
      {
        "t": "2 oz freshly pulled espresso, chilled",
        "h": false
      },
      {
        "t": "1 oz coffee liqueur (Kahlua)",
        "h": false
      },
      {
        "t": "Ice cubes, for hard shake",
        "h": false
      },
      {
        "t": "6 whole coffee beans, to garnish",
        "h": false
      }
    ],
    "groups": [
      {
        "name": "Cardamom syrup",
        "from": 0,
        "to": 2
      },
      {
        "name": "Martini",
        "from": 3,
        "to": 8
      }
    ],
    "steps": [
      "Steep 2 crushed cardamom pods in 1 oz warm simple syrup for 5 minutes; strain out pods → infused syrup.",
      "Combine 3 oz vodka, 2 oz chilled espresso, 1 oz coffee liqueur, and 3/4 oz cardamom syrup with ice in a shaker.",
      "Shake vigorously for 15 seconds to chill liquid thoroughly → thick, velvety crema foam.",
      "Double-strain liquid into chilled coupe glasses; float 3 coffee beans on the foam of each drink."
    ],
    "cells": [
      {
        "label": "Steep cardamom syrup",
        "col": 0,
        "span": [
          0,
          2
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": 5,
        "step": 0
      },
      {
        "label": "Shake martini hard",
        "col": 0,
        "span": [
          3,
          7
        ],
        "full": false,
        "track": 1,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 2
      },
      {
        "label": "Double-strain & garnish",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": true,
        "timer": null,
        "step": 3
      }
    ],
    "tracks": 2
  },
  {
    "slug": "masala-chai-old-fashioned",
    "title": "Masala Chai Old Fashioned",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 4 min",
    "lines": [
      {
        "t": "2 oz bourbon or rye whiskey",
        "h": false
      },
      {
        "t": "1/2 oz spiced masala chai syrup",
        "h": false
      },
      {
        "t": "2 dashes Angostura bitters",
        "h": false
      },
      {
        "t": "1 large clear ice cube",
        "h": false
      },
      {
        "t": "1 wide orange peel strip + 1 cinnamon stick",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Combine 2 oz bourbon, 1/2 oz chai syrup, and 2 dashes bitters in an ice-filled mixing glass.",
      "Stir smoothly for 25 seconds → deeply chilled & silky.",
      "Strain into a rocks glass over 1 large clear ice cube.",
      "Express orange peel oils over the glass; garnish with 1 cinnamon stick."
    ],
    "cells": [
      {
        "label": "Stir bourbon & chai",
        "col": 0,
        "span": [
          0,
          2
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain over ice",
        "col": 1,
        "span": [
          3,
          3
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 2
      },
      {
        "label": "Express peel & garnish",
        "col": 2,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 3
      }
    ],
    "tracks": 1
  },
  {
    "slug": "temperance",
    "title": "Temperance",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 4 min",
    "lines": [
      {
        "t": "2 oz gin",
        "h": false
      },
      {
        "t": "3/4 oz aperitif",
        "h": false
      },
      {
        "t": "1 oz fresh grapefruit juice",
        "h": false
      },
      {
        "t": "3/4 oz fresh lemon juice",
        "h": false
      },
      {
        "t": "1/2 oz ginger syrup",
        "h": false
      },
      {
        "t": "3/4 oz aquafaba",
        "h": false
      },
      {
        "t": "Ice, for wet shake",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 6
      }
    ],
    "steps": [
      "Pour 2 oz gin, 3/4 oz aperitif, 1 oz grapefruit juice, 3/4 oz lemon juice, 1/2 oz ginger syrup, and 3/4 oz aquafaba into an empty shaker.",
      "Dry shake vigorously without ice for 12–15 seconds → thick silky foam.",
      "Fill shaker with ice; shake hard for 12 seconds → frosty tin exterior.",
      "Fine-strain into a chilled coupe glass; serve immediately."
    ],
    "cells": [
      {
        "label": "Dry shake ingredients",
        "col": 0,
        "span": [
          0,
          5
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Shake hard w/ ice",
        "col": 1,
        "span": [
          0,
          6
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 2
      },
      {
        "label": "Fine-strain into coupe",
        "col": 2,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 3
      }
    ],
    "tracks": 1
  },
  {
    "slug": "blakes-margherita",
    "title": "Blake's Margherita",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 2.5 servings · Prep 3 min",
    "lines": [
      {
        "t": "4 oz Herradura Blanco tequila (2 parts)",
        "h": false
      },
      {
        "t": "2 oz fresh lime juice (1 part)",
        "h": false
      },
      {
        "t": "1 oz Herradura agave nectar (0.5 part)",
        "h": false
      },
      {
        "t": "Ice, for shaking and rocks glasses",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 3
      }
    ],
    "steps": [
      "Pour 4 oz Herradura Blanco tequila, 2 oz fresh lime juice, and 1 oz Herradura agave nectar into a shaker.",
      "Fill shaker with ice; shake vigorously for 12 seconds → tin frosty & chilled.",
      "Strain into rocks glasses filled with fresh ice; serve immediately."
    ],
    "cells": [
      {
        "label": "Combine tequila & agave",
        "col": 0,
        "span": [
          0,
          2
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 0
      },
      {
        "label": "Shake hard w/ ice",
        "col": 1,
        "span": [
          0,
          3
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain over fresh ice",
        "col": 2,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "electric-youth",
    "title": "Electric Youth (Mini Bar SF)",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 3 min",
    "lines": [
      {
        "t": "2 1/2 oz Leopold's Gin (5 parts)",
        "h": false
      },
      {
        "t": "1/2 oz dry vermouth (1 part)",
        "h": false
      },
      {
        "t": "1–2 bar spoons Erin's 'Picklish' pickled onion brine",
        "h": false
      },
      {
        "t": "Ice, for stirring",
        "h": false
      },
      {
        "t": "2–3 pickled cocktail onions, to garnish",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Pour 2 1/2 oz Leopold's Gin, 1/2 oz dry vermouth, and 1–2 bar spoons pickled onion brine into a mixing glass.",
      "Add ice; stir smoothly for 25–30 seconds → icy cold & diluted.",
      "Strain into a chilled coupe glass; garnish with 2–3 pickled onions on a cocktail pick."
    ],
    "cells": [
      {
        "label": "Stir gin & brine",
        "col": 0,
        "span": [
          0,
          3
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain & garnish",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "paper-plane",
    "title": "Paper Plane",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 3 min",
    "lines": [
      {
        "t": "3/4 oz bourbon",
        "h": false
      },
      {
        "t": "3/4 oz Aperol",
        "h": false
      },
      {
        "t": "3/4 oz Amaro Nonino",
        "h": false
      },
      {
        "t": "3/4 oz fresh lemon juice",
        "h": false
      },
      {
        "t": "Ice, for shaking",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Add 3/4 oz bourbon, 3/4 oz Aperol, 3/4 oz Amaro Nonino, and 3/4 oz fresh lemon juice to a cocktail shaker.",
      "Fill shaker with ice; shake hard for 12 seconds → frosty & frothy.",
      "Strain into a chilled coupe glass or over fresh ice."
    ],
    "cells": [
      {
        "label": "Shake cocktail base",
        "col": 0,
        "span": [
          0,
          4
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain into coupe",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "carajillo-batched",
    "title": "Carajillo (Batched)",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 8 cocktails · Prep 5 min",
    "lines": [
      {
        "t": "8 oz tequila blanco",
        "h": false
      },
      {
        "t": "8 oz Licor 43",
        "h": false
      },
      {
        "t": "13 oz fresh espresso (or cold brew concentrate)",
        "h": false
      },
      {
        "t": "Ice, for serving",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 3
      }
    ],
    "steps": [
      "Pour 8 oz tequila blanco, 8 oz Licor 43, and 13 oz cooled fresh espresso or cold brew concentrate into a pitcher.",
      "Stir batch thoroughly to blend; refrigerate until fully chilled.",
      "Pour 3 1/2 oz portions over fresh ice in rocks glasses; shake with ice first if foam is desired."
    ],
    "cells": [
      {
        "label": "Combine batch ingredients",
        "col": 0,
        "span": [
          0,
          2
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Pour over fresh ice",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "golden-detox",
    "title": "Golden Detox",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 4 min",
    "lines": [
      {
        "t": "1 1/2 oz Jameson Irish whiskey",
        "h": false
      },
      {
        "t": "1/4 oz Laphroaig Scotch",
        "h": false
      },
      {
        "t": "3/4 oz cold-pressed ginger-turmeric juice",
        "h": false
      },
      {
        "t": "1/2 oz honey syrup",
        "h": false
      },
      {
        "t": "3/4 oz fresh lemon juice",
        "h": false
      },
      {
        "t": "1 fresh egg white",
        "h": false
      },
      {
        "t": "Ice, for wet shake",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 6
      }
    ],
    "steps": [
      "Add 1 1/2 oz Jameson, 1/4 oz Laphroaig, 3/4 oz ginger-turmeric juice, 1/2 oz honey syrup, 3/4 oz lemon juice, and 1 egg white to a shaker without ice.",
      "Dry shake vigorously for 15 seconds → thick golden foam.",
      "Add ice to shaker; shake hard for 12 seconds → frosty tin.",
      "Fine-strain through a mesh sieve into a chilled coupe glass."
    ],
    "cells": [
      {
        "label": "Dry shake ingredients",
        "col": 0,
        "span": [
          0,
          5
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Shake hard with ice",
        "col": 1,
        "span": [
          0,
          6
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 2
      },
      {
        "label": "Fine-strain into coupe",
        "col": 2,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 3
      }
    ],
    "tracks": 1
  },
  {
    "slug": "the-night-manager",
    "title": "The Night Manager",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 4 min",
    "lines": [
      {
        "t": "2 oz cardamom-infused bourbon",
        "h": false
      },
      {
        "t": "3/4 oz ripe mango puree",
        "h": false
      },
      {
        "t": "1/4 oz clove syrup",
        "h": false
      },
      {
        "t": "Ice, for shaking",
        "h": false
      },
      {
        "t": "Coconut water ice cube, for serving",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Add 2 oz cardamom-infused bourbon, 3/4 oz mango puree, and 1/4 oz clove syrup to a cocktail shaker.",
      "Fill shaker with ice; shake hard for 12 seconds → frosty tin & velvety texture.",
      "Strain into a rocks glass directly over 1 large coconut water ice cube."
    ],
    "cells": [
      {
        "label": "Shake cocktail ingredients",
        "col": 0,
        "span": [
          0,
          3
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain over coconut ice",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "chai-tea-ni",
    "title": "Chai-tea-ni",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 4 min",
    "lines": [
      {
        "t": "2 oz Earl Grey-infused gin",
        "h": false
      },
      {
        "t": "3/4 oz fresh lemon juice",
        "h": false
      },
      {
        "t": "1/2 oz honey syrup",
        "h": false
      },
      {
        "t": "1 fresh egg white",
        "h": false
      },
      {
        "t": "Ice, for wet shake",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Combine 2 oz Earl Grey-infused gin, 3/4 oz lemon juice, 1/2 oz honey syrup, and 1 egg white in a shaker without ice.",
      "Dry shake hard for 12–15 sec → silky foam head.",
      "Add ice to shaker; shake vigorously for 12 sec → frosty tin.",
      "Fine-strain through a cocktail mesh into a chilled coupe glass."
    ],
    "cells": [
      {
        "label": "Dry shake cocktail",
        "col": 0,
        "span": [
          0,
          3
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Wet shake with ice",
        "col": 1,
        "span": [
          0,
          4
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 2
      },
      {
        "label": "Fine-strain into coupe",
        "col": 2,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 3
      }
    ],
    "tracks": 1
  },
  {
    "slug": "lychee-on-the-beach",
    "title": "Lychee on the Beach",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 10 min + clarify",
    "lines": [
      {
        "t": "Cocktail base",
        "h": true
      },
      {
        "t": "2 oz Yu gin",
        "h": false
      },
      {
        "t": "3/4 oz lychee juice",
        "h": false
      },
      {
        "t": "1/2 oz dry vermouth",
        "h": false
      },
      {
        "t": "1/4 oz demerara syrup",
        "h": false
      },
      {
        "t": "1/2 oz fresh lemon juice",
        "h": false
      },
      {
        "t": "Clarification & serve",
        "h": true
      },
      {
        "t": "1 oz cold whole milk, for milk-washing",
        "h": false
      },
      {
        "t": "1 large clear ice cube",
        "h": false
      }
    ],
    "groups": [
      {
        "name": "Cocktail base",
        "from": 0,
        "to": 5
      },
      {
        "name": "Clarification & serve",
        "from": 6,
        "to": 8
      }
    ],
    "steps": [
      "Stir 2 oz Yu gin, 3/4 oz lychee juice, 1/2 oz dry vermouth, 1/4 oz demerara syrup, and 1/2 oz lemon juice in a pitcher.",
      "Pour cocktail mixture slowly into 1 oz cold whole milk; rest 20 min → curdled solids.",
      "Filter slowly through a coffee filter, recycling initial cloudy drops through the curds → crystal clear.",
      "Chill well; pour over 1 large clear ice cube in a rocks glass."
    ],
    "cells": [
      {
        "label": "Stir cocktail base",
        "col": 0,
        "span": [
          0,
          5
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 0
      },
      {
        "label": "Curdle in milk",
        "col": 1,
        "span": [
          6,
          7
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": 20,
        "step": 1
      },
      {
        "label": "Filter & serve",
        "col": 2,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 3
      }
    ],
    "tracks": 1
  },
  {
    "slug": "paanwala",
    "title": "Paanwala",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 3 min",
    "lines": [
      {
        "t": "1 1/2 oz Empress 1908 gin",
        "h": false
      },
      {
        "t": "3/4 oz Jaan paan liqueur",
        "h": false
      },
      {
        "t": "1/4 oz Luxardo maraschino liqueur",
        "h": false
      },
      {
        "t": "Ice, for stirring",
        "h": false
      },
      {
        "t": "Rosewater spritz, to finish",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Add 1 1/2 oz Empress gin, 3/4 oz Jaan paan liqueur, and 1/4 oz Luxardo maraschino to a mixing glass filled with ice.",
      "Stir smoothly for 25 sec → chilled & glossy.",
      "Strain into a chilled coupe glass; mist surface with 2–3 spritzes rosewater."
    ],
    "cells": [
      {
        "label": "Stir spirits with ice",
        "col": 0,
        "span": [
          0,
          3
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain & mist rosewater",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "miss-narangi",
    "title": "Miss Narangi",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 4 min",
    "lines": [
      {
        "t": "1 1/2 oz vodka",
        "h": false
      },
      {
        "t": "3/4 oz passion fruit puree",
        "h": false
      },
      {
        "t": "1/2 oz amaretto",
        "h": false
      },
      {
        "t": "6–8 fresh cilantro sprigs",
        "h": false
      },
      {
        "t": "Ice, for shaking",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Add 1 1/2 oz vodka, 3/4 oz passion fruit puree, 1/2 oz amaretto, and 6–8 fresh cilantro sprigs to a shaker.",
      "Fill shaker with ice; shake hard for 12–15 sec to bruise cilantro → frosty shaker.",
      "Double-strain through a fine mesh strainer into a chilled coupe glass."
    ],
    "cells": [
      {
        "label": "Shake with cilantro",
        "col": 0,
        "span": [
          0,
          4
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Double-strain into coupe",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "the-neighbors-wife",
    "title": "The Neighbor's Wife",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 3 min",
    "lines": [
      {
        "t": "2 oz Kraken dark spiced rum",
        "h": false
      },
      {
        "t": "1 oz pineapple shrub",
        "h": false
      },
      {
        "t": "1/4 oz allspice dram",
        "h": false
      },
      {
        "t": "1/2 oz fresh lemon juice",
        "h": false
      },
      {
        "t": "Ice, for shaking and serving",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Combine 2 oz Kraken rum, 1 oz pineapple shrub, 1/4 oz allspice dram, and 1/2 oz fresh lemon juice in a shaker.",
      "Fill shaker with ice; shake vigorously for 12 seconds → frosty tin.",
      "Strain liquid into a rocks glass filled with fresh ice; serve immediately."
    ],
    "cells": [
      {
        "label": "Shake cocktail ingredients",
        "col": 0,
        "span": [
          0,
          4
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain over ice",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "lets-get-cozy",
    "title": "Let's Get Cozy",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 hot cocktail · Prep 5 min",
    "lines": [
      {
        "t": "1 1/2 oz aged dark rum",
        "h": false
      },
      {
        "t": "3/4 oz spiced honey syrup",
        "h": false
      },
      {
        "t": "3/4 oz fresh citrus juice (lemon or orange-lemon blend)",
        "h": false
      },
      {
        "t": "3 oz hot water (to lengthen, optional)",
        "h": false
      },
      {
        "t": "1 whole star anise, to garnish",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Combine 1 1/2 oz dark rum, 3/4 oz spiced honey syrup, 3/4 oz citrus juice, and 3 oz hot water in a small saucepan.",
      "Warm gently over low heat for 2–3 minutes without boiling → steaming hot.",
      "Pour warm drink into a preheated mug; float 1 whole star anise on top to serve."
    ],
    "cells": [
      {
        "label": "Warm spiced mixture",
        "col": 0,
        "span": [
          0,
          3
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": 3,
        "step": 1
      },
      {
        "label": "Pour & float anise",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "calcutta-express",
    "title": "Calcutta Express",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 4 min",
    "lines": [
      {
        "t": "2 oz mezcal",
        "h": false
      },
      {
        "t": "3/4 oz pomegranate juice",
        "h": false
      },
      {
        "t": "1/2 oz fresh lime juice",
        "h": false
      },
      {
        "t": "1 bar spoon harissa paste",
        "h": false
      },
      {
        "t": "2 dashes rosewater",
        "h": false
      },
      {
        "t": "Ice, for shaking and serving",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 5
      }
    ],
    "steps": [
      "Add 2 oz mezcal, 3/4 oz pomegranate juice, 1/2 oz lime juice, 1 bar spoon harissa, and 2 dashes rosewater to a shaker.",
      "Fill shaker with ice; shake hard for 12–15 seconds → harissa fully dissolved.",
      "Fine-strain liquid into a rocks glass over fresh ice; serve immediately."
    ],
    "cells": [
      {
        "label": "Shake harissa mixture",
        "col": 0,
        "span": [
          0,
          5
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Fine-strain over ice",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "mr-figgin",
    "title": "Mr. Figgin",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 4 min",
    "lines": [
      {
        "t": "2 oz chamomile-infused bourbon",
        "h": false
      },
      {
        "t": "1/4 oz fig syrup",
        "h": false
      },
      {
        "t": "2 dashes molé bitters",
        "h": false
      },
      {
        "t": "1 large clear ice cube",
        "h": false
      },
      {
        "t": "1 fresh thyme sprig, to garnish",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Add 2 oz chamomile-infused bourbon, 1/4 oz fig syrup, and 2 dashes molé bitters to an ice-filled mixing glass.",
      "Stir smoothly for 25 seconds → chilled & velvety.",
      "Strain liquid into a rocks glass over 1 large clear ice cube.",
      "Slap 1 fresh thyme sprig between your palms to express oils; tuck alongside the ice cube."
    ],
    "cells": [
      {
        "label": "Stir bourbon mixture",
        "col": 0,
        "span": [
          0,
          2
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain & garnish thyme",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 3
      }
    ],
    "tracks": 1
  },
  {
    "slug": "mint-remedy",
    "title": "Mint Remedy",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 4 min",
    "lines": [
      {
        "t": "1 1/2 oz chile vodka",
        "h": false
      },
      {
        "t": "1/4 oz Laphroaig Scotch",
        "h": false
      },
      {
        "t": "1/2 oz green mint chutney",
        "h": false
      },
      {
        "t": "1/4 oz jalapeño syrup",
        "h": false
      },
      {
        "t": "3/4 oz fresh lime juice",
        "h": false
      },
      {
        "t": "Ice, for shaking and serving",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 5
      }
    ],
    "steps": [
      "Combine 1 1/2 oz chile vodka, 1/4 oz Laphroaig, 1/2 oz mint chutney, 1/4 oz jalapeño syrup, and 3/4 oz lime juice in a shaker.",
      "Fill shaker with ice; shake vigorously 12–15 sec → frothy & bright green.",
      "Double-strain through a fine-mesh sieve over fresh ice into a rocks glass; serve immediately."
    ],
    "cells": [
      {
        "label": "Shake ingredients hard",
        "col": 0,
        "span": [
          0,
          5
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Double-strain into glass",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "mimosa-bar",
    "title": "Mimosa Bar",
    "collections": [
      "Cocktails & Drinks",
      "Brunch"
    ],
    "serves": "Makes 1 cocktail · Prep 2 min",
    "lines": [
      {
        "t": "4 oz Argyle vintage brut sparkling wine, well chilled",
        "h": false
      },
      {
        "t": "2 oz fresh juice of choice (orange, grapefruit-ginger, or passion fruit)",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 1
      }
    ],
    "steps": [
      "Chill a champagne flute thoroughly in the freezer or refrigerator → frosted glass.",
      "Pour 4 oz chilled Argyle brut slowly down the flute wall; top with 2 oz juice and serve immediately."
    ],
    "cells": [
      {
        "label": "Build mimosa in flute",
        "col": 0,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 1
      }
    ],
    "tracks": 1
  },
  {
    "slug": "aperol-spritz",
    "title": "Aperol Spritz",
    "collections": [
      "Cocktails & Drinks",
      "Brunch"
    ],
    "serves": "Makes 1 cocktail · Prep 2 min",
    "lines": [
      {
        "t": "2 oz Aperol",
        "h": false
      },
      {
        "t": "3 oz brut prosecco, chilled",
        "h": false
      },
      {
        "t": "1 oz club soda",
        "h": false
      },
      {
        "t": "Ice cubes, for wine glass",
        "h": false
      },
      {
        "t": "1 fresh orange twist, to garnish",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Fill a large stemmed wine glass generously with fresh ice cubes to the top.",
      "Pour 3 oz chilled brut prosecco, 2 oz Aperol, and 1 oz club soda over the ice; stir once gently.",
      "Express 1 fresh orange twist over the glass, drop it in, and serve immediately."
    ],
    "cells": [
      {
        "label": "Build spritz over ice",
        "col": 0,
        "span": [
          0,
          3
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Express orange twist",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "ananas-nimbu-pani",
    "title": "Ananas Nimbu Pani (Zero-Proof)",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 mocktail · Prep 3 min",
    "lines": [
      {
        "t": "1 1/2 oz pineapple shrub",
        "h": false
      },
      {
        "t": "1/2 oz Scarborough syrup (herbal citrus syrup)",
        "h": false
      },
      {
        "t": "1/2 oz fresh lime juice",
        "h": false
      },
      {
        "t": "Club soda, to top",
        "h": false
      },
      {
        "t": "Ice, for highball glass",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Fill a tall highball glass completely with fresh ice cubes to the rim.",
      "Pour in 1 1/2 oz pineapple shrub, 1/2 oz Scarborough syrup, and 1/2 oz fresh lime juice; stir briefly.",
      "Top the glass with chilled club soda; stir gently once and serve immediately."
    ],
    "cells": [
      {
        "label": "Build shrub & syrup",
        "col": 0,
        "span": [
          0,
          2
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Top with club soda",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "bumble-bee-cooler",
    "title": "Bumble Bee Cooler (Zero-Proof)",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 mocktail · Prep 4 min",
    "lines": [
      {
        "t": "1 1/2 oz fresh blueberries (about 1/4 cup)",
        "h": false
      },
      {
        "t": "2 sprigs fresh thyme",
        "h": false
      },
      {
        "t": "3/4 oz fresh lemon juice",
        "h": false
      },
      {
        "t": "Club soda, to top",
        "h": false
      },
      {
        "t": "Ice, for shaking and serving",
        "h": false
      },
      {
        "t": "1 whole star anise, to garnish",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 5
      }
    ],
    "steps": [
      "Muddle 1 1/2 oz fresh blueberries and 2 thyme sprigs in a cocktail shaker → berries fully crushed.",
      "Add 3/4 oz fresh lemon juice and ice; shake briskly for 10 seconds → frosty shaker tin.",
      "Fine-strain into a tall ice-filled glass; top with club soda and garnish with 1 star anise."
    ],
    "cells": [
      {
        "label": "Muddle berries & thyme",
        "col": 0,
        "span": [
          0,
          1
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 0
      },
      {
        "label": "Shake lemon & ice",
        "col": 1,
        "span": [
          2,
          4
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain & top soda",
        "col": 2,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "lilikoi-jaljeera",
    "title": "Lilikoi Jaljeera (Zero-Proof)",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 mocktail · Prep 3 min",
    "lines": [
      {
        "t": "2 oz Seedlip non-alcoholic distilled spirit",
        "h": false
      },
      {
        "t": "1 oz passion fruit (lilikoi) puree",
        "h": false
      },
      {
        "t": "1 pinch roasted cumin powder",
        "h": false
      },
      {
        "t": "Ice, for shaking and serving",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 3
      }
    ],
    "steps": [
      "Combine 2 oz Seedlip spirit, 1 oz passion fruit puree, and 1 pinch roasted cumin powder in a shaker.",
      "Fill shaker with ice; shake briskly for 12 seconds → chilled & lightly frothy.",
      "Strain liquid into a rocks glass over fresh ice and serve immediately."
    ],
    "cells": [
      {
        "label": "Shake spirit & puree",
        "col": 0,
        "span": [
          0,
          3
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain over ice",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "kesari-shikanji",
    "title": "Kesari Shikanji (Zero-Proof)",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 mocktail · Prep 3 min",
    "lines": [
      {
        "t": "3/4 oz saffron-infused syrup",
        "h": false
      },
      {
        "t": "3/4 oz fresh lemon juice",
        "h": false
      },
      {
        "t": "1 oz pomegranate juice",
        "h": false
      },
      {
        "t": "1 pinch ground green cardamom",
        "h": false
      },
      {
        "t": "Ice, for shaking and serving",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Add 3/4 oz saffron syrup, 3/4 oz lemon juice, 1 oz pomegranate juice, and 1 pinch cardamom to a shaker.",
      "Fill with ice; shake vigorously for 10 seconds → tin frosty & cold.",
      "Strain into a serving glass over fresh ice and serve immediately."
    ],
    "cells": [
      {
        "label": "Shake juices & spice",
        "col": 0,
        "span": [
          0,
          4
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain over ice",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "mango-lassi",
    "title": "Mango Lassi (Zero-Proof)",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 2 servings · Prep 4 min",
    "lines": [
      {
        "t": "1 cup Alphonso mango puree (or ripe diced mango)",
        "h": false
      },
      {
        "t": "3/4 cup thick Greek yogurt",
        "h": false
      },
      {
        "t": "1 tbsp crushed pistachios, to top",
        "h": false
      },
      {
        "t": "1 tsp dried edible rose petals, to top",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 3
      }
    ],
    "steps": [
      "Add 1 cup Alphonso mango puree and 3/4 cup thick Greek yogurt to blender jar.",
      "Blend on high speed for 30–45 seconds → completely smooth & velvety.",
      "Pour into chilled glasses; top with 1 tbsp crushed pistachios and 1 tsp dried rose petals."
    ],
    "cells": [
      {
        "label": "Blend mango & yogurt",
        "col": 0,
        "span": [
          0,
          1
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Garnish & serve lassi",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "bees-knees",
    "title": "Bee's Knees",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 3 min",
    "photoUrl": "/assets/recipes/bees-knees.jpg",
    "source": {
      "type": "youtube",
      "url": "https://youtube.com/shorts/U28NI5rVLbo",
      "videoId": "U28NI5rVLbo",
      "title": "Bee's Knees",
      "channel": "Drifter's Joint",
      "thumbnail": "https://i.ytimg.com/vi/U28NI5rVLbo/hqdefault.jpg",
      "isShort": true,
      "importedAt": "2026-12-05T00:00:00Z"
    },
    "lines": [
      {
        "t": "2 oz gin",
        "h": false
      },
      {
        "t": "3/4 oz fresh lemon juice",
        "h": false
      },
      {
        "t": "1/2 oz honey syrup (2 parts honey to 1 part hot water)",
        "h": false
      },
      {
        "t": "1 pinch fine salt",
        "h": false
      },
      {
        "t": "Ice, for shaking",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Combine 2 oz gin, 3/4 oz lemon juice, 1/2 oz honey syrup, and a pinch of salt in cocktail shaker.",
      "Fill shaker with plenty of ice; shake vigorously for 12 seconds → frosty tin.",
      "Strain liquid into a chilled coupe glass; serve immediately without garnish."
    ],
    "cells": [
      {
        "label": "Shake with ice",
        "col": 0,
        "span": [
          0,
          4
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Strain into coupe",
        "col": 1,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 2
      }
    ],
    "tracks": 1
  },
  {
    "slug": "espresso-martini-tequila",
    "title": "Espresso Martini (Tequila)",
    "collections": [
      "Cocktails & Drinks"
    ],
    "serves": "Makes 1 cocktail · Prep 4 min",
    "photoUrl": "/assets/recipes/espresso-martini-tequila.jpg",
    "source": {
      "type": "youtube",
      "url": "https://youtube.com/shorts/epvt6A2Wuo8",
      "videoId": "epvt6A2Wuo8",
      "title": "Espresso Martini (Tequila)",
      "channel": "Drifter's Joint",
      "thumbnail": "https://i.ytimg.com/vi/epvt6A2Wuo8/hqdefault.jpg",
      "isShort": true,
      "importedAt": "2026-12-05T00:00:00Z"
    },
    "lines": [
      {
        "t": "2 oz tequila blanco",
        "h": false
      },
      {
        "t": "1 oz fresh espresso",
        "h": false
      },
      {
        "t": "1/2 oz coffee liqueur",
        "h": false
      },
      {
        "t": "1/4 oz simple syrup (optional)",
        "h": false
      },
      {
        "t": "Ice, for double shake (two batches)",
        "h": false
      }
    ],
    "groups": [
      {
        "name": null,
        "from": 0,
        "to": 4
      }
    ],
    "steps": [
      "Combine 2 oz tequila blanco, 1 oz fresh espresso, 1/2 oz coffee liqueur, and optional 1/4 oz simple syrup in shaker with ice.",
      "Shake hard for 10 seconds to flash-chill; strain liquid and discard first batch of ice.",
      "Add fresh ice to shaker; shake vigorously a second time for 12 seconds → thick crema.",
      "Strain into a chilled coupe glass; serve immediately without garnish."
    ],
    "cells": [
      {
        "label": "Flash-chill tequila mix",
        "col": 0,
        "span": [
          0,
          4
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 1
      },
      {
        "label": "Shake with fresh ice",
        "col": 1,
        "span": [
          4,
          4
        ],
        "full": false,
        "track": 0,
        "shared": false,
        "merge": false,
        "timer": null,
        "step": 2
      },
      {
        "label": "Strain into coupe",
        "col": 2,
        "span": null,
        "full": true,
        "track": -1,
        "shared": true,
        "merge": false,
        "timer": null,
        "step": 3
      }
    ],
    "tracks": 1
  }
];
