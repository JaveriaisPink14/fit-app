import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Users } from 'lucide-react';

import grilledImg from '@/assest/Grilled.jpg';
import overnightImg from '@/assest/overnight.jpg';
import bakedImg from '@/assest/baked.jpg';
import greekImg from '@/assest/greek.jpg';
import quinoaImg from '@/assest/Quinoa.jpg';
import proteinImg from '@/assest/protien.jpg';
import pastaImg from '@/assest/pasta.jpg';
import seekhKababImg from '@/assest/seekh_kabab.jpg';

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

interface RecipeCardProps {
  recipe: Recipe;
  onClick?: () => void;
  isExpanded?: boolean;
  onClose?: () => void;
}

const imageMap: { [key: string]: string } = {
  '/src/assest/Grilled.jpg': grilledImg,
  '/src/assest/overnight.jpg': overnightImg,
  '/src/assest/baked.jpg': bakedImg,
  '/src/assest/greek.jpg': greekImg,
  '/src/assest/Quinoa.jpg': quinoaImg,
  '/src/assest/protien.jpg': proteinImg,
  '/src/assest/pasta.jpg': pastaImg,
  '/src/assest/seekh_kabab.jpg': seekhKababImg,
};

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onClick, isExpanded, onClose }) => {
  const getCategoryColor = (category: string) => {
    const colors = {
      breakfast: 'bg-yellow-100 text-yellow-800',
      lunch: 'bg-green-100 text-green-800',
      dinner: 'bg-blue-100 text-blue-800',
      snack: 'bg-purple-100 text-purple-800',
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const imageSrc = imageMap[recipe.image] || recipe.image;

  if (isExpanded) {
    return (
      <Card className="h-full overflow-hidden">
        <CardContent className="p-4 space-y-4 max-h-[600px] overflow-y-auto">
          {/* Image */}
          <div className="aspect-video rounded-lg overflow-hidden">
            <img
              src={imageSrc}
              alt={recipe.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Title */}
          <h3 className="text-xl font-bold text-gray-900">{recipe.name}</h3>

          {/* Nutrition Badges */}
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-orange-100 text-orange-800">
              {recipe.calories} calories
            </Badge>
            <Badge className="bg-blue-100 text-blue-800">
              {recipe.protein}g protein
            </Badge>
            <Badge className="bg-green-100 text-green-800">
              {recipe.carbs}g carbs
            </Badge>
            <Badge className="bg-purple-100 text-purple-800">
              {recipe.fat}g fat
            </Badge>
          </div>

          {/* Prep Info */}
          <div className="flex items-center gap-4 text-sm text-gray-800">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{recipe.prepTime} minutes</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>1 serving</span>
            </div>
          </div>

          {/* Ingredients */}
          <div>
            <h4 className="text-lg font-semibold mb-2 text-gray-900">Ingredients</h4>
            <ul className="space-y-1 text-gray-800">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index} className="flex items-start">
                  <span className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>{ingredient}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Instructions */}
          <div>
            <h4 className="text-lg font-semibold mb-2 text-gray-900">Instructions</h4>
            <ol className="space-y-2 text-gray-800">
              {recipe.instructions.map((instruction, index) => (
                <li key={index} className="flex items-start">
                  <span className="bg-blue-500 text-white text-sm rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                    {index + 1}
                  </span>
                  <span>{instruction}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Close Button */}
          <Button
            onClick={onClose}
            className="w-full mt-4 bg-blue-500 text-white hover:bg-blue-600"
            variant="outline"
          >
            Close
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className="cursor-pointer hover:shadow-lg transition-shadow duration-200 h-full"
      onClick={onClick}
    >
      <div className="aspect-video rounded-t-lg overflow-hidden">
        <img
          src={imageSrc}
          alt={recipe.name}
          className="w-full h-full object-cover"
        />
      </div>

      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-semibold line-clamp-2">
            {recipe.name}
          </CardTitle>
          <Badge className={`ml-2 ${getCategoryColor(recipe.category)} shrink-0`}>
            {recipe.category}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{recipe.prepTime} min</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>1 serving</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-orange-50 p-2 rounded">
            <div className="font-semibold text-orange-700">{recipe.calories}</div>
            <div className="text-orange-600 text-xs">Calories</div>
          </div>
          <div className="bg-blue-50 p-2 rounded">
            <div className="font-semibold text-blue-700">{recipe.protein}g</div>
            <div className="text-blue-600 text-xs">Protein</div>
          </div>
          <div className="bg-green-50 p-2 rounded">
            <div className="font-semibold text-green-700">{recipe.carbs}g</div>
            <div className="text-green-600 text-xs">Carbs</div>
          </div>
          <div className="bg-purple-50 p-2 rounded">
            <div className="font-semibold text-purple-700">{recipe.fat}g</div>
            <div className="text-purple-600 text-xs">Fat</div>
          </div>
        </div>

        <div className="mt-3 text-xs text-gray-500">
          {recipe.ingredients.length} ingredients
        </div>

        <Button
          className="w-full mt-3 bg-red-100 text-red-800 hover:bg-red-200"
          onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
            e.stopPropagation();
            onClick && onClick();
          }}
        >
          View Recipe Details
        </Button>
      </CardContent>
    </Card>
  );
};

export default RecipeCard;
