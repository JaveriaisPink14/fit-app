import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import RecipeCard from '@/components/ui/RecipeCard';
import { Search, Filter, Clock, ChefHat, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Recipe {
  id: number;
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTime: number;
  ingredients: string[];
  instructions: string[];
  image: string;
}

interface SearchFilters {
  category: string;
  maxCalories: string;
  maxPrepTime: string;
  minProtein: string;
  searchQuery: string;
}

interface RawRecipe {
  id: number;
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTime: number;
  ingredients: string;
  instructions: string;
  image: string;
}

const Recipes: React.FC = () => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [filters, setFilters] = useState<SearchFilters>({
    category: 'all',
    maxCalories: '',
    maxPrepTime: '',
    minProtein: '',
    searchQuery: ''
  });

  // Fetch recipes on component mount
  useEffect(() => {
    fetchRecipes();
  }, []);

  // Apply filters whenever filters change
  useEffect(() => {
    applyFilters();
  }, [recipes, filters]);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/api/recipes');
      if (!response.ok) {
        throw new Error('Failed to fetch recipes');
      }
      const data = await response.json();
      const processedRecipes = data.recipes.map((recipe: RawRecipe) => ({
        ...recipe,
        ingredients: JSON.parse(recipe.ingredients),
        instructions: JSON.parse(recipe.instructions)
      })) as Recipe[];
      setRecipes(processedRecipes);
    } catch (error) {
      console.error('Error fetching recipes:', error);
      toast.error('Failed to load recipes. Please try again.');
      // Fallback to hardcoded recipes
      setRecipes(getFallbackRecipes());
    } finally {
      setLoading(false);
    }
  };

  const getFallbackRecipes = (): Recipe[] => [
    {
      id: 1,
      name: 'Grilled Chicken Salad',
      category: 'lunch',
      calories: 320,
      protein: 35,
      carbs: 12,
      fat: 15,
      prepTime: 20,
      ingredients: ['200g chicken breast', '2 cups mixed greens', '1 cucumber, diced', '1 tomato, chopped', '1 tbsp olive oil', '1 tbsp lemon juice'],
      instructions: ['Season chicken breast with salt and pepper', 'Grill chicken for 6-8 minutes per side until cooked through', 'Let chicken rest for 5 minutes, then slice', 'Combine mixed greens, cucumber, and tomato in a bowl', 'Whisk olive oil and lemon juice together', 'Top salad with sliced chicken and dressing'],
      image: '/src/assest/Grilled.jpg'
    },
    {
      id: 2,
      name: 'Overnight Oats',
      category: 'breakfast',
      calories: 280,
      protein: 12,
      carbs: 45,
      fat: 8,
      prepTime: 5,
      ingredients: ['1/2 cup rolled oats', '1/2 cup milk of choice', '1 tbsp chia seeds', '1 tbsp honey', '1/4 cup berries', '1 tbsp almond butter'],
      instructions: ['Combine oats, milk, chia seeds, and honey in a jar', 'Stir well to combine', 'Refrigerate overnight', 'Top with berries and almond butter before serving'],
      image: '/src/assest/overnight.jpg'
    },
    {
      id: 3,
      name: 'Baked Salmon with Vegetables',
      category: 'dinner',
      calories: 420,
      protein: 40,
      carbs: 20,
      fat: 22,
      prepTime: 30,
      ingredients: ['200g salmon fillet', '1 cup broccoli florets', '1 bell pepper, sliced', '1 zucchini, sliced', '2 tbsp olive oil', '1 lemon, sliced'],
      instructions: ['Preheat oven to 400°F (200°C)', 'Place salmon and vegetables on a baking sheet', 'Drizzle with olive oil and season', 'Top salmon with lemon slices', 'Bake for 20-25 minutes until salmon flakes easily'],
      image: '/src/assest/baked.jpg'
    },
    {
      id: 4,
      name: 'Greek Yogurt Parfait',
      category: 'snack',
      calories: 180,
      protein: 15,
      carbs: 25,
      fat: 4,
      prepTime: 5,
      ingredients: ['1 cup Greek yogurt', '1/4 cup granola', '1/2 cup mixed berries', '1 tbsp honey', '1 tbsp chopped nuts'],
      instructions: ['Layer half the yogurt in a glass', 'Add half the berries and granola', 'Repeat layers', 'Top with honey and nuts'],
      image: '/src/assest/greek.jpg'
    },
    {
      id: 5,
      name: 'Quinoa Buddha Bowl',
      category: 'lunch',
      calories: 380,
      protein: 18,
      carbs: 55,
      fat: 12,
      prepTime: 25,
      ingredients: ['1/2 cup quinoa', '1 cup chickpeas', '1 avocado, sliced', '1 cup spinach', '1 carrot, shredded', '2 tbsp tahini', '1 tbsp lemon juice'],
      instructions: ['Cook quinoa according to package instructions', 'Drain and rinse chickpeas', 'Arrange all ingredients in a bowl', 'Mix tahini and lemon juice for dressing', 'Drizzle dressing over the bowl'],
      image: '/src/assest/Quinoa.jpg'
    },
    {
      id: 6,
      name: 'Protein Pancakes',
      category: 'breakfast',
      calories: 350,
      protein: 25,
      carbs: 35,
      fat: 10,
      prepTime: 15,
      ingredients: ['1 cup oat flour', '2 scoops protein powder', '1 banana, mashed', '1 cup almond milk', '1 tsp baking powder', '1 tbsp maple syrup'],
      instructions: ['Mix all dry ingredients in a bowl', 'Add wet ingredients and stir until combined', 'Heat a non-stick pan over medium heat', 'Pour batter to form pancakes', 'Cook for 2-3 minutes per side until golden'],
      image: '/src/assest/protien.jpg'
    },
    {
      id: 7,
      name: 'Whole Wheat Pasta Primavera',
      category: 'dinner',
      calories: 450,
      protein: 16,
      carbs: 70,
      fat: 14,
      prepTime: 35,
      ingredients: ['200g whole wheat pasta', '2 cups mixed vegetables', '2 tbsp olive oil', '3 garlic cloves, minced', '1/4 cup parmesan cheese', 'Fresh basil leaves'],
      instructions: ['Cook pasta according to package instructions', 'Heat olive oil in a pan and sauté garlic', 'Add vegetables and cook until tender', 'Toss cooked pasta with vegetables', 'Top with parmesan and fresh basil'],
      image: '/src/assest/pasta.jpg'
    },
    {
      id: 8,
      name: 'Seekh Kebabs',
      category: 'dinner',
      calories: 280,
      protein: 22,
      carbs: 8,
      fat: 18,
      prepTime: 45,
      ingredients: ['500g ground chicken', '1 onion, finely chopped', '2 garlic cloves, minced', '1 tbsp ginger paste', '2 tbsp coriander leaves', '1 tsp garam masala', 'Salt to taste'],
      instructions: ['Mix all ingredients in a bowl', 'Marinate for 30 minutes', 'Shape mixture onto skewers', 'Grill or bake at 400°F for 20-25 minutes', 'Serve with mint chutney'],
      image: '/src/assest/seekh_kabab.jpg'
    }
  ];

  const applyFilters = () => {
    if (!recipes.length) return;

    let filtered = [...recipes];

    // Apply search query (text search across name, ingredients, category)
    if (filters.searchQuery.trim()) {
      const query = filters.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(recipe => {
        const nameMatch = recipe.name.toLowerCase().includes(query);
        const ingredientMatch = recipe.ingredients.some(ingredient =>
          ingredient.toLowerCase().includes(query)
        );
        const categoryMatch = recipe.category.toLowerCase().includes(query);

        return nameMatch || ingredientMatch || categoryMatch;
      });
    }

    // Apply category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter(recipe => recipe.category === filters.category);
    }

    // Apply calorie filter
    if (filters.maxCalories) {
      const maxCal = parseInt(filters.maxCalories);
      if (!isNaN(maxCal)) {
        filtered = filtered.filter(recipe => recipe.calories <= maxCal);
      }
    }

    // Apply prep time filter
    if (filters.maxPrepTime) {
      const maxTime = parseInt(filters.maxPrepTime);
      if (!isNaN(maxTime)) {
        filtered = filtered.filter(recipe => recipe.prepTime <= maxTime);
      }
    }

    // Apply protein filter
    if (filters.minProtein) {
      const minProtein = parseInt(filters.minProtein);
      if (!isNaN(minProtein)) {
        filtered = filtered.filter(recipe => recipe.protein >= minProtein);
      }
    }

    // Sort results by relevance (recipes with more matches first)
    if (filters.searchQuery.trim()) {
      filtered.sort((a, b) => {
        const query = filters.searchQuery.toLowerCase();
        const aScore = calculateRelevanceScore(a, query);
        const bScore = calculateRelevanceScore(b, query);
        return bScore - aScore;
      });
    }

    setFilteredRecipes(filtered);
  };

  // Calculate relevance score for search results
  const calculateRelevanceScore = (recipe: Recipe, query: string): number => {
    let score = 0;

    // Exact name match gets highest score
    if (recipe.name.toLowerCase().includes(query)) {
      score += 10;
    }

    // Category match
    if (recipe.category.toLowerCase().includes(query)) {
      score += 5;
    }

    // Ingredient matches
    recipe.ingredients.forEach(ingredient => {
      if (ingredient.toLowerCase().includes(query)) {
        score += 2;
      }
    });

    return score;
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      category: 'all',
      maxCalories: '',
      maxPrepTime: '',
      minProtein: '',
      searchQuery: ''
    });
  };

  const categories = ['all', 'breakfast', 'lunch', 'dinner', 'snack'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
              <p className="text-gray-600">Loading recipes...</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Discover Healthy Recipes</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Explore our collection of nutritious recipes with detailed nutritional information
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Search & Filter Recipes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search recipes, ingredients, or categories..."
                value={filters.searchQuery}
                onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <Select value={filters.category} onValueChange={(value) => handleFilterChange('category', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Calories</label>
                <Input
                  type="number"
                  placeholder="e.g. 400"
                  value={filters.maxCalories}
                  onChange={(e) => handleFilterChange('maxCalories', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Prep Time (min)</label>
                <Input
                  type="number"
                  placeholder="e.g. 30"
                  value={filters.maxPrepTime}
                  onChange={(e) => handleFilterChange('maxPrepTime', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Protein (g)</label>
                <Input
                  type="number"
                  placeholder="e.g. 20"
                  value={filters.minProtein}
                  onChange={(e) => handleFilterChange('minProtein', e.target.value)}
                />
              </div>
            </div>

            {/* Filter Actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={clearFilters}
                className="flex items-center gap-2"
              >
                Clear Filters
              </Button>
              <Badge variant="secondary" className="px-3 py-1">
                {filteredRecipes.length} recipes found
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Recipe Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onClick={() => setSelectedRecipe(recipe)}
            />
          ))}
        </div>

        {/* No Results */}
        {filteredRecipes.length === 0 && (
          <div className="text-center py-12">
            <ChefHat className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No recipes found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your search criteria or clearing filters</p>
            <Button onClick={clearFilters} variant="outline">
              Clear All Filters
            </Button>
          </div>
        )}

        {/* Recipe Modal */}
        {selectedRecipe && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden">
              <RecipeCard
                recipe={selectedRecipe}
                isExpanded={true}
                onClose={() => setSelectedRecipe(null)}
              />
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Recipes;
