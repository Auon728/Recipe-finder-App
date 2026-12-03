import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

const COLORS = {
  primary: '#F97316',
  primaryDark: '#EA580C',
  primarySoft: '#FFF7ED',
  primaryBorder: '#FED7AA',
  background: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceAlt: '#F5F2ED',
  border: '#ECE7E0',
  text: '#1C1917',
  textSecondary: '#57534E',
  textMuted: '#A8A29E',
  heart: '#EF4444',
  heartSoft: '#FEF2F2',
  success: '#16A34A',
  successSoft: '#F0FDF4',
  error: '#DC2626',
  errorSoft: '#FEF2F2',
  shadow: '#1C1917',
};

const STORAGE_KEYS = {
  FAVOURITES: '@recipe_finder_favourites_v1',
  PREFERENCES: '@recipe_finder_preferences_v1',
};

const DEFAULT_PREFERENCES = {
  compactCards: false,
  showCalories: true,
};

export const CATEGORIES = [
  { name: 'All', icon: 'grid-outline' },
  { name: 'Breakfast', icon: 'cafe-outline' },
  { name: 'Pasta', icon: 'restaurant-outline' },
  { name: 'Chicken', icon: 'flame-outline' },
  { name: 'Seafood', icon: 'fish-outline' },
  { name: 'Vegetarian', icon: 'leaf-outline' },
  { name: 'Desserts', icon: 'ice-cream-outline' },
];

export const RECIPES = [
  {
    id: '1',
    title: 'Fluffy Blueberry Pancakes',
    category: 'Breakfast',
    prepTime: '10 min',
    cookTime: '15 min',
    totalTime: '25 min',
    servings: 3,
    difficulty: 'Easy',
    calories: '380 kcal',
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1528207776546-365bb710ee93?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Golden, cloud-soft buttermilk pancakes studded with juicy blueberries and finished with pure maple syrup and salted butter.',
    ingredients: [
      '1 1/2 cups all-purpose flour',
      '2 tbsp granulated sugar',
      '2 tsp baking powder',
      '1/4 tsp fine sea salt',
      '1 1/4 cups buttermilk',
      '1 large egg, room temperature',
      '3 tbsp melted unsalted butter',
      '1 cup fresh blueberries',
      'Pure maple syrup for serving',
    ],
    instructions: [
      'Whisk flour, sugar, baking powder, and salt together in a large mixing bowl.',
      'In a separate bowl, whisk buttermilk, egg, and melted butter until smooth.',
      'Pour wet ingredients into dry ingredients and gently fold until just combined; leave a few small lumps.',
      'Fold in the blueberries carefully so they stay whole.',
      'Heat a lightly buttered nonstick skillet over medium heat and pour 1/3 cup batter per pancake.',
      'Cook 2 to 3 minutes until bubbles form on top, flip, and cook 2 more minutes until golden brown.',
    ],
  },
  {
    id: '2',
    title: 'Avocado Poached Egg Toast',
    category: 'Breakfast',
    prepTime: '10 min',
    cookTime: '5 min',
    totalTime: '15 min',
    servings: 2,
    difficulty: 'Easy',
    calories: '340 kcal',
    rating: 4.8,
    image:
      'https://images.unsplash.com/photo-1525351484163-7529414344d8?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Crisp sourdough slices layered with zesty lemon-mashed avocado, silky poached eggs, and a kick of chili flakes.',
    ingredients: [
      '2 thick slices artisan sourdough bread',
      '1 ripe avocado, pitted',
      '1 tbsp fresh lemon juice',
      '2 large fresh eggs',
      '1 tsp white vinegar (for poaching)',
      '1/4 tsp crushed red pepper flakes',
      'Flaky sea salt and cracked black pepper',
      '1 tbsp chopped fresh chives',
    ],
    instructions: [
      'Toast sourdough slices until deeply golden and crisp.',
      'Mash avocado in a bowl with lemon juice, sea salt, and black pepper until chunky-smooth.',
      'Bring a saucepan of water to a gentle simmer and stir in white vinegar.',
      'Crack each egg into a ramekin, swirl the water gently, and slide eggs in; poach 3 minutes for runny yolks.',
      'Spread mashed avocado generously onto warm toast, top with drained poached eggs, chili flakes, and chives.',
    ],
  },
  {
    id: '3',
    title: 'Creamy Garlic Parmesan Pasta',
    category: 'Pasta',
    prepTime: '10 min',
    cookTime: '20 min',
    totalTime: '30 min',
    servings: 4,
    difficulty: 'Easy',
    calories: '520 kcal',
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1551183053-bf91a1d81141?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Al dente fettuccine coated in a velvety roasted-garlic cream sauce enriched with aged Parmigiano-Reggiano and fresh parsley.',
    ingredients: [
      '12 oz fettuccine or linguine',
      '3 tbsp unsalted butter',
      '5 cloves garlic, finely minced',
      '1 cup heavy cream',
      '1/2 cup reserved pasta cooking water',
      '1 cup freshly grated Parmesan cheese',
      '1/2 tsp freshly cracked black pepper',
      '2 tbsp chopped fresh flat-leaf parsley',
    ],
    instructions: [
      'Boil pasta in salted water until al dente; reserve 1/2 cup cooking water before draining.',
      'Melt butter in a large skillet over medium-low heat and sauté minced garlic for 1 to 2 minutes until fragrant.',
      'Pour in heavy cream and simmer gently for 3 minutes until slightly thickened.',
      'Whisk in grated Parmesan cheese and black pepper until silky and melted.',
      'Toss drained pasta into the sauce with splashes of reserved pasta water until glossy.',
      'Garnish with fresh parsley and extra Parmesan before serving hot.',
    ],
  },
  {
    id: '4',
    title: 'Tuscan Sun-Dried Tomato Penne',
    category: 'Pasta',
    prepTime: '10 min',
    cookTime: '20 min',
    totalTime: '30 min',
    servings: 4,
    difficulty: 'Easy',
    calories: '470 kcal',
    rating: 4.7,
    image:
      'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Hearty penne pasta tossed with sweet sun-dried tomatoes, baby spinach, toasted garlic, and a light herb tomato-cream glaze.',
    ingredients: [
      '12 oz penne pasta',
      '1/2 cup oil-packed sun-dried tomatoes, sliced',
      '2 tbsp olive oil',
      '4 cloves garlic, thinly sliced',
      '3 cups fresh baby spinach',
      '3/4 cup vegetable or chicken broth',
      '1/2 cup light cream',
      '1/2 cup grated pecorino or Parmesan',
      '1 tsp dried Italian oregano',
    ],
    instructions: [
      'Cook penne in salted boiling water according to package directions until al dente.',
      'Warm olive oil in a deep skillet over medium heat; sauté garlic and sun-dried tomatoes for 2 minutes.',
      'Add oregano, broth, and light cream; simmer 4 minutes until slightly reduced.',
      'Stir in baby spinach until wilted, then fold in cooked penne and grated cheese.',
      'Season with salt and pepper to taste and serve warm.',
    ],
  },
  {
    id: '5',
    title: 'Herb Roasted Lemon Chicken',
    category: 'Chicken',
    prepTime: '15 min',
    cookTime: '35 min',
    totalTime: '50 min',
    servings: 4,
    difficulty: 'Medium',
    calories: '490 kcal',
    rating: 4.8,
    image:
      'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Juicy oven-roasted chicken thighs infused with bright lemon zest, fresh rosemary, thyme, and golden roasted garlic.',
    ingredients: [
      '4 bone-in, skin-on chicken thighs',
      '2 tbsp olive oil',
      '1 large lemon (zested and sliced)',
      '4 cloves garlic, smashed',
      '2 sprigs fresh rosemary',
      '4 sprigs fresh thyme',
      '1 tsp smoked paprika',
      '1 tsp kosher salt and 1/2 tsp black pepper',
    ],
    instructions: [
      'Preheat oven to 400°F (200°C) and pat chicken thighs thoroughly dry with paper towels.',
      'Rub chicken with olive oil, lemon zest, smoked paprika, salt, and pepper.',
      'Arrange chicken skin-side up in an oven-safe skillet alongside smashed garlic, rosemary, thyme, and lemon slices.',
      'Roast 32 to 35 minutes until skin is crisp and internal temperature reaches 165°F (74°C).',
      'Rest 5 minutes and spoon pan juices over the chicken before serving.',
    ],
  },
  {
    id: '6',
    title: 'Spicy Thai Basil Chicken',
    category: 'Chicken',
    prepTime: '15 min',
    cookTime: '12 min',
    totalTime: '27 min',
    servings: 3,
    difficulty: 'Medium',
    calories: '430 kcal',
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1562967914-608f82629710?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Vibrant street-food stir-fry featuring seared chicken, aromatic chilies, garlic, savory soy-oyster glaze, and fragrant Thai basil.',
    ingredients: [
      '1 lb boneless chicken thighs, finely diced',
      '2 tbsp neutral cooking oil',
      '4 cloves garlic, minced',
      '2 Thai bird chilies or 1 red jalapeno, sliced',
      '1/2 red bell pepper, diced',
      '2 tbsp soy sauce',
      '1 tbsp oyster sauce',
      '1 tsp brown sugar',
      '1 cup packed fresh Thai or sweet basil leaves',
    ],
    instructions: [
      'Whisk soy sauce, oyster sauce, and brown sugar in a small bowl.',
      'Heat oil in a wok or large skillet over high heat until shimmering.',
      'Add garlic and chilies, stir-frying 20 seconds until aromatic.',
      'Add diced chicken and bell pepper; stir-fry 5 to 6 minutes until chicken is browned and cooked through.',
      'Pour in sauce mixture and toss 1 minute until glossy, then remove from heat and fold in basil leaves until wilted.',
      'Serve immediately over steamed jasmine rice.',
    ],
  },
  {
    id: '7',
    title: 'Honey Garlic Glazed Salmon',
    category: 'Seafood',
    prepTime: '10 min',
    cookTime: '15 min',
    totalTime: '25 min',
    servings: 2,
    difficulty: 'Easy',
    calories: '460 kcal',
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1467003909585-2f8a72700288?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Pan-seared salmon fillets lacquered in a sticky-sweet honey, garlic, lemon, and soy glaze with crisp caramelized edges.',
    ingredients: [
      '2 fresh salmon fillets (6 oz each)',
      '3 tbsp pure honey',
      '2 tbsp low-sodium soy sauce',
      '1 tbsp fresh lemon juice',
      '3 cloves garlic, finely grated',
      '1 tbsp olive oil',
      '1/2 tsp kosher salt and black pepper',
      'Toasted sesame seeds and sliced green onions',
    ],
    instructions: [
      'Pat salmon dry and season with salt and pepper.',
      'Whisk honey, soy sauce, lemon juice, and grated garlic in a small bowl.',
      'Heat olive oil in a skillet over medium-high heat and sear salmon skin-side down for 4 minutes.',
      'Flip fillets, pour in the honey-garlic glaze, and cook 3 to 4 minutes while spooning sauce over the salmon.',
      'Once salmon flakes easily and glaze thickens, garnish with sesame seeds and green onions.',
    ],
  },
  {
    id: '8',
    title: 'Garlic Butter Shrimp Scampi',
    category: 'Seafood',
    prepTime: '10 min',
    cookTime: '12 min',
    totalTime: '22 min',
    servings: 3,
    difficulty: 'Easy',
    calories: '390 kcal',
    rating: 4.7,
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Succulent jumbo shrimp sautéed quickly in browned garlic butter, zesty lemon juice, crushed red pepper, and fresh parsley.',
    ingredients: [
      '1 lb large shrimp, peeled and deveined',
      '3 tbsp unsalted butter',
      '1 tbsp extra-virgin olive oil',
      '5 cloves garlic, minced',
      '1/4 cup vegetable broth',
      '2 tbsp fresh lemon juice',
      '1/4 tsp red chili flakes',
      '3 tbsp chopped fresh parsley',
    ],
    instructions: [
      'Pat shrimp dry and season lightly with salt and pepper.',
      'Heat olive oil and 1 tbsp butter in a wide skillet over medium-high heat.',
      'Sear shrimp 2 minutes per side until pink and curled, then transfer to a warm plate.',
      'Lower heat to medium, melt remaining butter, and cook garlic and chili flakes for 1 minute.',
      'Deglaze with broth and lemon juice, simmer 2 minutes, then return shrimp and toss with parsley.',
    ],
  },
  {
    id: '9',
    title: 'Mediterranean Quinoa Bowl',
    category: 'Vegetarian',
    prepTime: '15 min',
    cookTime: '15 min',
    totalTime: '30 min',
    servings: 2,
    difficulty: 'Easy',
    calories: '410 kcal',
    rating: 4.8,
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Nourishing protein-rich quinoa layered with crisp cucumbers, roasted chickpeas, Kalamata olives, feta, and lemon-herb dressing.',
    ingredients: [
      '1 cup uncooked tri-color quinoa, rinsed',
      '1 cup canned chickpeas, drained and rinsed',
      '1 cup cherry tomatoes, halved',
      '1/2 English cucumber, diced',
      '1/3 cup crumbled feta cheese',
      '1/4 cup sliced Kalamata olives',
      '3 tbsp extra-virgin olive oil',
      '2 tbsp fresh lemon juice & 1 tsp dried oregano',
    ],
    instructions: [
      'Simmer rinsed quinoa in 2 cups salted water for 15 minutes until tender; fluff and cool slightly.',
      'Warm 1 tbsp olive oil in a skillet and crisp chickpeas with a pinch of salt and oregano for 5 minutes.',
      'Whisk remaining olive oil, lemon juice, oregano, salt, and pepper to make the dressing.',
      'Assemble bowls with quinoa, tomatoes, cucumber, olives, crisp chickpeas, and crumbled feta.',
      'Drizzle generously with lemon-herb dressing just before serving.',
    ],
  },
  {
    id: '10',
    title: 'Classic Margherita Flatbread',
    category: 'Vegetarian',
    prepTime: '15 min',
    cookTime: '12 min',
    totalTime: '27 min',
    servings: 2,
    difficulty: 'Easy',
    calories: '440 kcal',
    rating: 4.8,
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Crisp stone-baked flatbread topped with crushed San Marzano tomatoes, creamy fresh mozzarella, sweet basil, and olive oil.',
    ingredients: [
      '2 artisan flatbreads or naan',
      '1/2 cup crushed San Marzano tomatoes',
      '1 clove garlic, finely grated',
      '6 oz fresh mozzarella, sliced',
      '1/2 cup fresh basil leaves',
      '1 tbsp extra-virgin olive oil',
      '1/2 tsp flaky sea salt',
    ],
    instructions: [
      'Preheat oven to 425°F (220°C) and place a baking sheet inside to heat up.',
      'Stir crushed tomatoes with grated garlic and a pinch of salt.',
      'Spread tomato sauce thinly over flatbreads and arrange mozzarella slices evenly on top.',
      'Bake directly on the hot baking sheet for 10 to 12 minutes until edges are crisp and cheese bubbles.',
      'Top with torn fresh basil leaves and a drizzle of olive oil; slice and serve.',
    ],
  },
  {
    id: '11',
    title: 'Warm Molten Chocolate Lava Cake',
    category: 'Desserts',
    prepTime: '15 min',
    cookTime: '14 min',
    totalTime: '29 min',
    servings: 2,
    difficulty: 'Medium',
    calories: '480 kcal',
    rating: 5.0,
    image:
      'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Decadent individual dark-chocolate cakes with tender baked edges and an irresistibly gooey, warm chocolate ganache center.',
    ingredients: [
      '4 oz dark chocolate (70%), chopped',
      '4 tbsp unsalted butter, plus extra for greasing',
      '1/3 cup powdered sugar',
      '1 large egg plus 1 egg yolk',
      '3 tbsp all-purpose flour',
      '1/2 tsp pure vanilla extract',
      'Pinch of espresso powder and salt',
      'Fresh raspberries for garnish',
    ],
    instructions: [
      'Preheat oven to 425°F (220°C) and butter two 6-oz ramekins, dusting lightly with cocoa or flour.',
      'Melt chopped dark chocolate and butter together in a heatproof bowl over simmering water until glossy.',
      'Whisk in powdered sugar, egg, egg yolk, and vanilla until thick and pale.',
      'Gently fold in flour, espresso powder, and salt until no streaks remain.',
      'Divide batter between ramekins and bake 12 to 14 minutes until edges are firm and centers remain soft.',
      'Cool 1 minute, invert onto plates, dust with powdered sugar, and serve with raspberries.',
    ],
  },
  {
    id: '12',
    title: 'Vanilla Berry Chia Parfait',
    category: 'Desserts',
    prepTime: '10 min',
    cookTime: '0 min',
    totalTime: '10 min',
    servings: 2,
    difficulty: 'Easy',
    calories: '260 kcal',
    rating: 4.7,
    image:
      'https://images.unsplash.com/photo-1488477181946-6428a0291777?fm=jpg&fit=crop&w=800&q=80',
    description:
      'Silky vanilla-bean chia pudding layered with Greek yogurt, vibrant mixed berries, and crunchy toasted almond granola.',
    ingredients: [
      '1/4 cup chia seeds',
      '1 cup almond or oat milk',
      '1 tbsp pure maple syrup',
      '1 tsp vanilla bean paste or extract',
      '1/2 cup plain Greek yogurt',
      '1 cup mixed strawberries and blueberries',
      '1/4 cup toasted almond granola',
    ],
    instructions: [
      'Whisk chia seeds, milk, maple syrup, and vanilla in a jar; rest 5 minutes and whisk again to prevent clumping.',
      'Cover and chill at least 30 minutes (or overnight) until pudding thickens.',
      'Spoon a layer of chilled chia pudding into two serving glasses.',
      'Alternate layers with Greek yogurt and fresh berries.',
      'Finish with crunchy toasted granola right before serving.',
    ],
  },
];

export function filterRecipes(recipes, query, category) {
  const normalizedQuery = (query || '').trim().toLowerCase();
  return recipes.filter((recipe) => {
    const matchesCategory = !category || category === 'All' || recipe.category === category;
    const matchesQuery =
      normalizedQuery.length === 0 ||
      recipe.title.toLowerCase().includes(normalizedQuery) ||
      recipe.category.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });
}

export function parseStoredFavourites(rawValue) {
  if (!rawValue) return [];
  try {
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(RECIPES.map((r) => r.id));
    return parsed.filter((id) => typeof id === 'string' && validIds.has(id));
  } catch {
    return [];
  }
}

export function toggleFavouriteId(currentIds, recipeId) {
  if (!recipeId) return currentIds;
  return currentIds.includes(recipeId)
    ? currentIds.filter((id) => id !== recipeId)
    : [...currentIds, recipeId];
}

function RecipeImage({ uri, style, category, iconSize = 36 }) {
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const timeoutRef = useRef(null);

  const clearLoadTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearLoadTimeout();
    if (!uri) {
      setLoading(false);
      setHasError(true);
      return undefined;
    }

    setLoading(true);
    setHasError(false);

    timeoutRef.current = setTimeout(() => {
      setLoading(false);
      setHasError(true);
    }, 15000);

    return clearLoadTimeout;
  }, [uri, clearLoadTimeout]);

  const handleLoad = useCallback(() => {
    clearLoadTimeout();
    setLoading(false);
    setHasError(false);
  }, [clearLoadTimeout]);

  const handleLoadEnd = useCallback(() => {
    clearLoadTimeout();
    setLoading(false);
  }, [clearLoadTimeout]);

  const handleError = useCallback(() => {
    clearLoadTimeout();
    setLoading(false);
    setHasError(true);
  }, [clearLoadTimeout]);

  if (hasError || !uri) {
    return (
      <View style={[style, styles.imageFallback]}>
        <View style={styles.imageFallbackIconWrap}>
          <Ionicons name="restaurant-outline" size={iconSize} color={COLORS.primary} />
        </View>
        <Text style={styles.imageFallbackText}>{category || 'Recipe'}</Text>
        <Text style={styles.imageFallbackSubtext}>Photo unavailable</Text>
      </View>
    );
  }

  return (
    <View style={[style, styles.imageContainer]}>
      <Image
        key={uri}
        source={{ uri }}
        style={styles.imageFill}
        resizeMode="cover"
        onLoad={handleLoad}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
      />
      {loading && (
        <View style={styles.imageLoadingOverlay} pointerEvents="none">
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      )}
    </View>
  );
}

function StorageErrorBanner({ message, onRetry, onDismiss }) {
  if (!message) return null;
  return (
    <View style={styles.errorBanner}>
      <View style={styles.errorBannerLeft}>
        <Ionicons name="alert-circle" size={20} color={COLORS.error} />
        <Text style={styles.errorBannerText} numberOfLines={2}>
          {message}
        </Text>
      </View>
      <View style={styles.errorBannerActions}>
        {onRetry && (
          <TouchableOpacity onPress={onRetry} style={styles.errorRetryBtn} activeOpacity={0.7}>
            <Text style={styles.errorRetryText}>Retry</Text>
          </TouchableOpacity>
        )}
        {onDismiss && (
          <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="close" size={18} color={COLORS.error} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function EmptyState({ icon, title, subtitle, actionLabel, onAction }) {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <Ionicons name={icon} size={36} color={COLORS.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
      {actionLabel && onAction && (
        <TouchableOpacity style={styles.emptyButton} onPress={onAction} activeOpacity={0.85}>
          <Text style={styles.emptyButtonText}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function RecipeCard({
  recipe,
  isFavourite,
  onToggleFavourite,
  onPress,
  compact = false,
  showCalories = true,
  cardStyle,
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        cardStyle,
        pressed && styles.cardPressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${recipe.title} recipe details`}
    >
      <View style={[styles.cardImageWrap, compact && styles.cardImageWrapCompact]}>
        <RecipeImage uri={recipe.image} style={styles.cardImage} category={recipe.category} />

        <View style={styles.cardTopOverlay}>
          <View style={styles.prepBadge}>
            <Ionicons name="time-outline" size={13} color={COLORS.text} />
            <Text style={styles.prepBadgeText}>{recipe.prepTime} prep</Text>
          </View>

          <TouchableOpacity
            onPress={onToggleFavourite}
            style={[styles.heartBtn, isFavourite && styles.heartBtnActive]}
            activeOpacity={0.8}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel={
              isFavourite
                ? `Remove ${recipe.title} from favourites`
                : `Add ${recipe.title} to favourites`
            }
          >
            <Ionicons
              name={isFavourite ? 'heart' : 'heart-outline'}
              size={19}
              color={isFavourite ? COLORS.heart : COLORS.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.cardBody, compact && styles.cardBodyCompact]}>
        <View style={styles.cardMetaRow}>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryTagText}>{recipe.category}</Text>
          </View>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color={COLORS.primary} />
            <Text style={styles.ratingText}>{recipe.rating.toFixed(1)}</Text>
          </View>
        </View>

        <Text style={[styles.cardTitle, compact && styles.cardTitleCompact]} numberOfLines={2}>
          {recipe.title}
        </Text>

        {!compact && (
          <Text style={styles.cardDescription} numberOfLines={2}>
            {recipe.description}
          </Text>
        )}

        <View style={styles.cardFooter}>
          <View style={styles.footerItem}>
            <Ionicons name="flame-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.footerText}>{recipe.cookTime} cook</Text>
          </View>
          <View style={styles.footerDot} />
          <View style={styles.footerItem}>
            <Ionicons name="speedometer-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.footerText}>{recipe.difficulty}</Text>
          </View>
          {showCalories && (
            <>
              <View style={styles.footerDot} />
              <Text style={styles.footerText}>{recipe.calories}</Text>
            </>
          )}
        </View>
      </View>
    </Pressable>
  );
}

function HomeScreen({
  navigation,
  favourites,
  onToggleFavourite,
  isLoadingStorage,
  storageError,
  onRetryStorage,
  onDismissError,
  preferences,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { width } = useWindowDimensions();

  const numColumns = width >= 700 ? 2 : 1;

  const filteredRecipes = useMemo(
    () => filterRecipes(RECIPES, searchQuery, selectedCategory),
    [searchQuery, selectedCategory]
  );

  const hasActiveFilters = searchQuery.trim().length > 0 || selectedCategory !== 'All';

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All');
  }, []);

  const openRecipeDetails = useCallback(
    (recipe) => {
      navigation.navigate('RecipeDetails', { recipeId: recipe.id });
    },
    [navigation]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.screenContainer}>
        <View style={styles.homeHeader}>
          <View style={styles.homeHeaderText}>
            <Text style={styles.brandEyebrow}>RECIPEFINDER</Text>
            <Text style={styles.screenTitle}>Discover Recipes</Text>
            <Text style={styles.screenSubtitle}>Fresh, homemade dishes for every craving</Text>
          </View>
          <TouchableOpacity
            style={styles.savedCountPill}
            onPress={() => navigation.navigate('Favourites')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="View saved favourite recipes"
          >
            <Ionicons name="heart" size={16} color={COLORS.heart} />
            <Text style={styles.savedCountText}>{favourites.length}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchSection}>
          <View style={styles.searchInputWrap}>
            <Ionicons name="search-outline" size={20} color={COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search recipes by name..."
              placeholderTextColor={COLORS.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
              autoCorrect={false}
              clearButtonMode="never"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel="Clear search query"
              >
                <Ionicons name="close-circle" size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.categoriesWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScroll}
          >
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category.name;
              return (
                <TouchableOpacity
                  key={category.name}
                  style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
                  onPress={() => setSelectedCategory(category.name)}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <Ionicons
                    name={category.icon}
                    size={16}
                    color={isSelected ? COLORS.surface : COLORS.textSecondary}
                  />
                  <Text
                    style={[styles.categoryChipText, isSelected && styles.categoryChipTextActive]}
                  >
                    {category.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <StorageErrorBanner
          message={storageError}
          onRetry={onRetryStorage}
          onDismiss={onDismissError}
        />

        <View style={styles.resultsBar}>
          <Text style={styles.resultsCount}>
            {filteredRecipes.length} {filteredRecipes.length === 1 ? 'recipe' : 'recipes'}
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          </Text>
          {hasActiveFilters && (
            <TouchableOpacity onPress={handleResetFilters} activeOpacity={0.7}>
              <Text style={styles.resetFiltersText}>Reset filters</Text>
            </TouchableOpacity>
          )}
        </View>

        {isLoadingStorage ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading your saved recipes...</Text>
          </View>
        ) : (
          <FlatList
            key={`home-grid-${numColumns}`}
            data={filteredRecipes}
            keyExtractor={(item) => item.id}
            numColumns={numColumns}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              filteredRecipes.length === 0 && styles.listContentEmpty,
            ]}
            columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
            renderItem={({ item }) => (
              <RecipeCard
                recipe={item}
                isFavourite={favourites.includes(item.id)}
                onToggleFavourite={() => onToggleFavourite(item.id)}
                onPress={() => openRecipeDetails(item)}
                compact={preferences.compactCards}
                showCalories={preferences.showCalories}
                cardStyle={numColumns > 1 ? styles.gridCard : undefined}
              />
            )}
            ListEmptyComponent={
              <EmptyState
                icon="search-outline"
                title="No matching recipes"
                subtitle="Try another recipe name or switch categories to discover something delicious."
                actionLabel="Clear Search & Filters"
                onAction={handleResetFilters}
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

function RecipeDetailsScreen({ route, navigation, favourites, onToggleFavourite }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const recipeId = route.params?.recipeId;
  const recipe = useMemo(
    () => RECIPES.find((item) => item.id === recipeId) || route.params?.recipe,
    [recipeId, route.params]
  );

  const [checkedIngredients, setCheckedIngredients] = useState({});

  useEffect(() => {
    setCheckedIngredients({});
  }, [recipeId]);

  const isFavourite = recipe ? favourites.includes(recipe.id) : false;

  useEffect(() => {
    if (!recipe) return;
    navigation.setOptions({
      title: recipe.category,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => onToggleFavourite(recipe.id)}
          style={styles.headerHeartBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
        >
          <Ionicons
            name={isFavourite ? 'heart' : 'heart-outline'}
            size={24}
            color={isFavourite ? COLORS.heart : COLORS.text}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, recipe, isFavourite, onToggleFavourite]);

  const toggleIngredient = useCallback((index) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  }, []);

  if (!recipe) {
    return (
      <View style={styles.detailsFallback}>
        <EmptyState
          icon="alert-circle-outline"
          title="Recipe not found"
          subtitle="We could not load this recipe's details. Please return and choose another recipe."
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      </View>
    );
  }

  const heroHeight = Math.min(Math.max(height * 0.34, 240), 340);
  const checkedCount = Object.values(checkedIngredients).filter(Boolean).length;
  const isWideLayout = width >= 720;

  return (
    <View style={styles.detailsScreen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.detailsScrollContent,
          { paddingBottom: 104 + insets.bottom },
        ]}
      >
        <View style={[styles.heroWrap, { height: heroHeight }]}>
          <RecipeImage
            uri={recipe.image}
            style={styles.heroImage}
            category={recipe.category}
            iconSize={48}
          />
          <View style={styles.heroBadgeRow}>
            <View style={styles.heroCategoryPill}>
              <Text style={styles.heroCategoryText}>{recipe.category}</Text>
            </View>
            <View style={styles.heroRatingPill}>
              <Ionicons name="star" size={14} color={COLORS.primary} />
              <Text style={styles.heroRatingText}>{recipe.rating.toFixed(1)}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.detailsContent, isWideLayout && styles.detailsContentWide]}>
          <Text style={styles.detailsTitle}>{recipe.title}</Text>
          <Text style={styles.detailsDescription}>{recipe.description}</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Ionicons name="time-outline" size={20} color={COLORS.primary} />
              <Text style={styles.statBoxValue}>{recipe.prepTime}</Text>
              <Text style={styles.statBoxLabel}>Prep Time</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="flame-outline" size={20} color={COLORS.primary} />
              <Text style={styles.statBoxValue}>{recipe.cookTime}</Text>
              <Text style={styles.statBoxLabel}>Cook Time</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="people-outline" size={20} color={COLORS.primary} />
              <Text style={styles.statBoxValue}>{recipe.servings} servings</Text>
              <Text style={styles.statBoxLabel}>Yield</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="sparkles-outline" size={20} color={COLORS.primary} />
              <Text style={styles.statBoxValue}>{recipe.difficulty}</Text>
              <Text style={styles.statBoxLabel}>{recipe.calories}</Text>
            </View>
          </View>

          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              <View style={styles.sectionHeaderRight}>
                {checkedCount > 0 && (
                  <TouchableOpacity
                    onPress={() => setCheckedIngredients({})}
                    style={styles.clearChecksBtn}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.clearChecksText}>Clear ({checkedCount})</Text>
                  </TouchableOpacity>
                )}
                <View style={styles.countPill}>
                  <Text style={styles.countPillText}>{recipe.ingredients.length} items</Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionCard}>
              {recipe.ingredients.map((ingredient, index) => {
                const isChecked = !!checkedIngredients[index];
                const isLast = index === recipe.ingredients.length - 1;
                return (
                  <TouchableOpacity
                    key={`${recipe.id}-ing-${index}`}
                    style={[styles.ingredientRow, !isLast && styles.rowDivider]}
                    onPress={() => toggleIngredient(index)}
                    activeOpacity={0.7}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isChecked }}
                  >
                    <Ionicons
                      name={isChecked ? 'checkmark-circle' : 'ellipse-outline'}
                      size={22}
                      color={isChecked ? COLORS.primary : COLORS.textMuted}
                    />
                    <Text
                      style={[
                        styles.ingredientText,
                        isChecked && styles.ingredientTextChecked,
                      ]}
                    >
                      {ingredient}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Cooking Instructions</Text>
              <View style={styles.countPill}>
                <Text style={styles.countPillText}>{recipe.instructions.length} steps</Text>
              </View>
            </View>

            <View style={styles.stepsList}>
              {recipe.instructions.map((step, index) => (
                <View key={`${recipe.id}-step-${index}`} style={styles.stepCard}>
                  <View style={styles.stepNumberBadge}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.detailsBottomBar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <TouchableOpacity
          style={[styles.favActionBtn, isFavourite && styles.favActionBtnSaved]}
          onPress={() => onToggleFavourite(recipe.id)}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          <Ionicons
            name={isFavourite ? 'heart' : 'heart-outline'}
            size={22}
            color={isFavourite ? COLORS.heart : COLORS.surface}
          />
          <Text style={[styles.favActionText, isFavourite && styles.favActionTextSaved]}>
            {isFavourite ? 'Saved in Favourites (Tap to Remove)' : 'Add to Favourites'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function FavouritesScreen({
  navigation,
  favourites,
  onToggleFavourite,
  isLoadingStorage,
  storageError,
  onRetryStorage,
  onDismissError,
  preferences,
}) {
  const { width } = useWindowDimensions();
  const numColumns = width >= 700 ? 2 : 1;

  const favouriteRecipes = useMemo(
    () => RECIPES.filter((recipe) => favourites.includes(recipe.id)),
    [favourites]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.screenContainer}>
        <View style={styles.simpleHeader}>
          <View>
            <Text style={styles.brandEyebrow}>YOUR COLLECTION</Text>
            <Text style={styles.screenTitle}>Favourites</Text>
            <Text style={styles.screenSubtitle}>
              {favouriteRecipes.length}{' '}
              {favouriteRecipes.length === 1 ? 'saved recipe' : 'saved recipes'} ready to cook
            </Text>
          </View>
          <View style={styles.headerBadgeCircle}>
            <Ionicons name="heart" size={22} color={COLORS.primary} />
          </View>
        </View>

        <StorageErrorBanner
          message={storageError}
          onRetry={onRetryStorage}
          onDismiss={onDismissError}
        />

        {isLoadingStorage ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading your favourite recipes...</Text>
          </View>
        ) : (
          <FlatList
            key={`fav-grid-${numColumns}`}
            data={favouriteRecipes}
            keyExtractor={(item) => item.id}
            numColumns={numColumns}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              favouriteRecipes.length === 0 && styles.listContentEmpty,
            ]}
            columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
            renderItem={({ item }) => (
              <RecipeCard
                recipe={item}
                isFavourite
                onToggleFavourite={() => onToggleFavourite(item.id)}
                onPress={() => navigation.navigate('RecipeDetails', { recipeId: item.id })}
                compact={preferences.compactCards}
                showCalories={preferences.showCalories}
                cardStyle={numColumns > 1 ? styles.gridCard : undefined}
              />
            )}
            ListEmptyComponent={
              <EmptyState
                icon="heart-outline"
                title="No favourite recipes yet"
                subtitle="Tap the heart icon on any recipe to save it here permanently for quick access."
                actionLabel="Explore Recipes"
                onAction={() => navigation.navigate('Home')}
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

function ProfileScreen({
  favourites,
  preferences,
  onTogglePreference,
  onClearFavourites,
  storageError,
  onRetryStorage,
  onDismissError,
}) {
  const handleClearPress = useCallback(() => {
    if (favourites.length === 0) return;

    if (Platform.OS === 'web') {
      onClearFavourites();
      return;
    }

    Alert.alert(
      'Clear All Favourites',
      `Remove all ${favourites.length} saved ${favourites.length === 1 ? 'recipe' : 'recipes'} from your favourites?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: onClearFavourites },
      ]
    );
  }, [favourites.length, onClearFavourites]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.screenContainer}
        contentContainerStyle={styles.profileScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.simpleHeader}>
          <View>
            <Text style={styles.brandEyebrow}>ACCOUNT & SETTINGS</Text>
            <Text style={styles.screenTitle}>Profile</Text>
          </View>
        </View>

        <StorageErrorBanner
          message={storageError}
          onRetry={onRetryStorage}
          onDismiss={onDismissError}
        />

        <View style={styles.profileHeroCard}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person" size={34} color={COLORS.surface} />
          </View>
          <View style={styles.profileIdentity}>
            <Text style={styles.profileName}>Home Chef</Text>
            <Text style={styles.profileRole}>RecipeFinder Member</Text>
            <View style={styles.profileStatusPill}>
              <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
              <Text style={styles.profileStatusText}>Local sync active</Text>
            </View>
          </View>
        </View>

        <View style={styles.profileStatsRow}>
          <View style={styles.profileStatCard}>
            <Text style={styles.profileStatNumber}>{favourites.length}</Text>
            <Text style={styles.profileStatLabel}>Favourites</Text>
          </View>
          <View style={styles.profileStatCard}>
            <Text style={styles.profileStatNumber}>{RECIPES.length}</Text>
            <Text style={styles.profileStatLabel}>Recipes</Text>
          </View>
          <View style={styles.profileStatCard}>
            <Text style={styles.profileStatNumber}>{CATEGORIES.length - 1}</Text>
            <Text style={styles.profileStatLabel}>Categories</Text>
          </View>
        </View>

        <View style={styles.profileSection}>
          <Text style={styles.profileSectionTitle}>Display Preferences</Text>
          <View style={styles.sectionCard}>
            <View style={[styles.settingRow, styles.rowDivider]}>
              <View style={styles.settingInfo}>
                <View style={styles.settingIconBox}>
                  <Ionicons name="albums-outline" size={20} color={COLORS.primary} />
                </View>
                <View style={styles.settingTextWrap}>
                  <Text style={styles.settingTitle}>Compact Recipe Cards</Text>
                  <Text style={styles.settingSubtitle}>Show tighter cards without descriptions</Text>
                </View>
              </View>
              <Switch
                value={preferences.compactCards}
                onValueChange={(value) => onTogglePreference('compactCards', value)}
                trackColor={{ false: COLORS.border, true: COLORS.primaryBorder }}
                thumbColor={preferences.compactCards ? COLORS.primary : '#F5F5F4'}
              />
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={styles.settingIconBox}>
                  <Ionicons name="nutrition-outline" size={20} color={COLORS.primary} />
                </View>
                <View style={styles.settingTextWrap}>
                  <Text style={styles.settingTitle}>Show Calorie Estimates</Text>
                  <Text style={styles.settingSubtitle}>Display per-serving calories on cards</Text>
                </View>
              </View>
              <Switch
                value={preferences.showCalories}
                onValueChange={(value) => onTogglePreference('showCalories', value)}
                trackColor={{ false: COLORS.border, true: COLORS.primaryBorder }}
                thumbColor={preferences.showCalories ? COLORS.primary : '#F5F5F4'}
              />
            </View>
          </View>
        </View>

        <View style={styles.profileSection}>
          <Text style={styles.profileSectionTitle}>Saved Data</Text>
          <View style={styles.sectionCard}>
            <TouchableOpacity
              style={[
                styles.clearFavouritesRow,
                favourites.length === 0 && styles.clearFavouritesDisabled,
              ]}
              onPress={handleClearPress}
              disabled={favourites.length === 0}
              activeOpacity={0.75}
              accessibilityRole="button"
            >
              <View style={styles.settingInfo}>
                <View style={[styles.settingIconBox, styles.dangerIconBox]}>
                  <Ionicons name="trash-outline" size={20} color={COLORS.heart} />
                </View>
                <View style={styles.settingTextWrap}>
                  <Text
                    style={[
                      styles.settingTitle,
                      favourites.length > 0 && { color: COLORS.heart },
                    ]}
                  >
                    Clear All Favourites
                  </Text>
                  <Text style={styles.settingSubtitle}>
                    {favourites.length === 0
                      ? 'No saved recipes to clear'
                      : `Remove all ${favourites.length} saved recipes from storage`}
                  </Text>
                </View>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={favourites.length === 0 ? COLORS.textMuted : COLORS.heart}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.profileSection}>
          <Text style={styles.profileSectionTitle}>Application Information</Text>
          <View style={styles.sectionCard}>
            <View style={[styles.infoRow, styles.rowDivider]}>
              <Text style={styles.infoLabel}>Application</Text>
              <Text style={styles.infoValue}>RecipeFinder</Text>
            </View>
            <View style={[styles.infoRow, styles.rowDivider]}>
              <Text style={styles.infoLabel}>Version</Text>
              <Text style={styles.infoValue}>1.0.0</Text>
            </View>
            <View style={[styles.infoRow, styles.rowDivider]}>
              <Text style={styles.infoLabel}>Storage</Text>
              <Text style={styles.infoValue}>AsyncStorage (On-Device)</Text>
            </View>
            <View style={styles.aboutTextBox}>
              <Text style={styles.aboutText}>
                RecipeFinder helps you search curated recipes, browse categories, follow
                step-by-step instructions, and keep your favourite dishes saved offline.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs({
  favourites,
  onToggleFavourite,
  isLoadingStorage,
  storageError,
  onRetryStorage,
  onDismissError,
  preferences,
  onTogglePreference,
  onClearFavourites,
}) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'home-outline';
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Favourites') {
            iconName = focused ? 'heart' : 'heart-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" options={{ title: 'Home' }}>
        {(props) => (
          <HomeScreen
            {...props}
            favourites={favourites}
            onToggleFavourite={onToggleFavourite}
            isLoadingStorage={isLoadingStorage}
            storageError={storageError}
            onRetryStorage={onRetryStorage}
            onDismissError={onDismissError}
            preferences={preferences}
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="Favourites"
        options={{
          title: 'Favourites',
          tabBarBadge: favourites.length > 0 ? favourites.length : undefined,
          tabBarBadgeStyle: styles.tabBadge,
        }}
      >
        {(props) => (
          <FavouritesScreen
            {...props}
            favourites={favourites}
            onToggleFavourite={onToggleFavourite}
            isLoadingStorage={isLoadingStorage}
            storageError={storageError}
            onRetryStorage={onRetryStorage}
            onDismissError={onDismissError}
            preferences={preferences}
          />
        )}
      </Tab.Screen>

      <Tab.Screen name="Profile" options={{ title: 'Profile' }}>
        {(props) => (
          <ProfileScreen
            {...props}
            favourites={favourites}
            preferences={preferences}
            onTogglePreference={onTogglePreference}
            onClearFavourites={onClearFavourites}
            storageError={storageError}
            onRetryStorage={onRetryStorage}
            onDismissError={onDismissError}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.surface,
    text: COLORS.text,
    border: COLORS.border,
  },
};

export default function App() {
  const [favourites, setFavourites] = useState([]);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [isLoadingStorage, setIsLoadingStorage] = useState(true);
  const [storageError, setStorageError] = useState(null);

  const loadPersistedData = useCallback(async () => {
    setIsLoadingStorage(true);
    setStorageError(null);
    try {
      const [[, rawFavs], [, rawPrefs]] = await AsyncStorage.multiGet([
        STORAGE_KEYS.FAVOURITES,
        STORAGE_KEYS.PREFERENCES,
      ]);

      setFavourites(parseStoredFavourites(rawFavs));

      if (rawPrefs) {
        try {
          const parsedPrefs = JSON.parse(rawPrefs);
          if (parsedPrefs && typeof parsedPrefs === 'object') {
            setPreferences({ ...DEFAULT_PREFERENCES, ...parsedPrefs });
          }
        } catch {
          setPreferences(DEFAULT_PREFERENCES);
        }
      }
    } catch {
      setStorageError('Could not load saved favourites from local storage.');
    } finally {
      setIsLoadingStorage(false);
    }
  }, []);

  useEffect(() => {
    loadPersistedData();
  }, [loadPersistedData]);

  const handleToggleFavourite = useCallback((recipeId) => {
    setFavourites((prev) => {
      const updated = toggleFavouriteId(prev, recipeId);
      AsyncStorage.setItem(STORAGE_KEYS.FAVOURITES, JSON.stringify(updated)).catch(() => {
        setStorageError('Unable to save changes to local storage.');
      });
      return updated;
    });
  }, []);

  const handleClearFavourites = useCallback(async () => {
    setFavourites([]);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.FAVOURITES, JSON.stringify([]));
      setStorageError(null);
    } catch {
      setStorageError('Unable to clear favourites in local storage.');
    }
  }, []);

  const handleTogglePreference = useCallback((key, value) => {
    setPreferences((prev) => {
      const updated = { ...prev, [key]: value };
      AsyncStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(updated)).catch(() => {
        setStorageError('Unable to save display preference.');
      });
      return updated;
    });
  }, []);

  return (
    <SafeAreaProvider>
      <ExpoStatusBar style="dark" backgroundColor={COLORS.background} />
      <NavigationContainer theme={navigationTheme}>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: COLORS.surface },
            headerTintColor: COLORS.text,
            headerTitleStyle: { fontWeight: '700', fontSize: 17 },
            headerShadowVisible: false,
            headerBackTitleVisible: false,
          }}
        >
          <Stack.Screen name="MainTabs" options={{ headerShown: false }}>
            {() => (
              <MainTabs
                favourites={favourites}
                onToggleFavourite={handleToggleFavourite}
                isLoadingStorage={isLoadingStorage}
                storageError={storageError}
                onRetryStorage={loadPersistedData}
                onDismissError={() => setStorageError(null)}
                preferences={preferences}
                onTogglePreference={handleTogglePreference}
                onClearFavourites={handleClearFavourites}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="RecipeDetails" options={{ title: 'Recipe Details' }}>
            {(props) => (
              <RecipeDetailsScreen
                {...props}
                favourites={favourites}
                onToggleFavourite={handleToggleFavourite}
              />
            )}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const cardShadow = Platform.select({
  ios: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  android: {
    elevation: 3,
  },
  default: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  screenContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  homeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  homeHeaderText: {
    flex: 1,
    paddingRight: 12,
  },
  simpleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
  },
  brandEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: COLORS.primary,
    marginBottom: 2,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  screenSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  savedCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
    ...cardShadow,
  },
  savedCountText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerBadgeCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchSection: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  searchInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
    ...cardShadow,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: 0,
  },
  categoriesWrapper: {
    marginBottom: 8,
  },
  categoriesScroll: {
    paddingHorizontal: 20,
    paddingVertical: 4,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 6,
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  categoryChipTextActive: {
    color: COLORS.surface,
  },
  resultsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  resultsCount: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  resetFiltersText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  columnWrapper: {
    gap: 16,
  },
  gridCard: {
    flex: 1,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
    overflow: 'hidden',
    ...cardShadow,
  },
  cardCompact: {
    borderRadius: 16,
    marginBottom: 12,
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  cardImageWrap: {
    height: 186,
    width: '100%',
    backgroundColor: COLORS.surfaceAlt,
    position: 'relative',
    overflow: 'hidden',
  },
  cardImageWrapCompact: {
    height: 140,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  imageContainer: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceAlt,
  },
  imageFill: {
    width: '100%',
    height: '100%',
  },
  imageLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceAlt,
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primarySoft,
    gap: 6,
  },
  imageFallbackIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageFallbackText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  imageFallbackSubtext: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  cardTopOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  prepBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 5,
  },
  prepBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  heartBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartBtnActive: {
    backgroundColor: COLORS.heartSoft,
  },
  cardBody: {
    padding: 15,
  },
  cardBodyCompact: {
    padding: 12,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryTag: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  categoryTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
    lineHeight: 23,
  },
  cardTitleCompact: {
    fontSize: 16,
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  footerDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.textMuted,
  },
  loadingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  errorBanner: {
    marginHorizontal: 20,
    marginBottom: 10,
    backgroundColor: COLORS.errorSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  errorBannerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.error,
  },
  errorBannerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  errorRetryBtn: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  errorRetryText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.error,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 40,
  },
  emptyIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  emptyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.surface,
  },
  headerHeartBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  detailsScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  detailsFallback: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
  },
  detailsScrollContent: {
    flexGrow: 1,
  },
  heroWrap: {
    width: '100%',
    backgroundColor: COLORS.surfaceAlt,
    position: 'relative',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroBadgeRow: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroCategoryPill: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  heroCategoryText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.surface,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  heroRatingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 6,
    gap: 5,
  },
  heroRatingText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  detailsContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  detailsContentWide: {
    maxWidth: 760,
    alignSelf: 'center',
    width: '100%',
  },
  detailsTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 32,
    letterSpacing: -0.4,
    marginBottom: 10,
  },
  detailsDescription: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 12,
    alignItems: 'flex-start',
    gap: 4,
  },
  statBoxValue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },
  statBoxLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  sectionBlock: {
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },
  clearChecksBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearChecksText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  countPill: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  ingredientText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 21,
  },
  ingredientTextChecked: {
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  stepsList: {
    gap: 12,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },
  stepNumberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.surface,
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 22,
  },
  detailsBottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  favActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 15,
    gap: 10,
  },
  favActionBtnSaved: {
    backgroundColor: COLORS.heartSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  favActionText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.surface,
  },
  favActionTextSaved: {
    color: COLORS.heart,
  },
  profileScrollContent: {
    paddingBottom: 32,
  },
  profileHeroCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    ...cardShadow,
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileIdentity: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  profileRole: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: 8,
  },
  profileStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.successSoft,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 5,
  },
  profileStatusText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.success,
  },
  profileStatsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 22,
  },
  profileStatCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  profileStatNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
  },
  profileStatLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  profileSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  profileSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 8,
    marginLeft: 4,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  clearFavouritesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  clearFavouritesDisabled: {
    opacity: 0.55,
  },
  settingInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerIconBox: {
    backgroundColor: COLORS.heartSoft,
  },
  settingTextWrap: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  settingSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '700',
  },
  aboutTextBox: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.primarySoft,
  },
  aboutText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  tabBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    height: Platform.OS === 'ios' ? 84 : 64,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  tabBadge: {
    backgroundColor: COLORS.primary,
    color: COLORS.surface,
    fontSize: 11,
    fontWeight: '800',
  },
});
