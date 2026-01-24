import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/ui/Navbar";
import RecipeCard from "@/components/ui/RecipeCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContextObserver";

import { Search, Filter, Clock, Users } from "lucide-react";
import Swal from 'sweetalert2';

// Import Observer Pattern
import { recipeFilterSubject, RecipeFilterLogger } from '../../../recipeObserver';

// ✅ Images
import grilledImg from "@/assest/Grilled.jpg";
import overnightImg from "@/assest/overnight.jpg";
import bakedImg from "@/assest/baked.jpg";
import greekImg from "@/assest/greek.jpg";
import quinoaImg from "@/assest/Quinoa.jpg";
import proteinImg from "@/assest/protien.jpg";
import pastaImg from "@/assest/pasta.jpg";
import seekhKababImg from "@/assest/seekh_kabab.jpg";

// ✅ Type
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

// ✅ Map recipe.image to actual imports
const imageMap: { [key: string]: string } = {
  "/src/assest/Grilled.jpg": grilledImg,
  "/src/assest/overnight.jpg": overnightImg,
  "/src/assest/baked.jpg": bakedImg,
  "/src/assest/greek.jpg": greekImg,
  "/src/assest/Quinoa.jpg": quinoaImg,
  "/src/assest/protien.jpg": proteinImg,
  "/src/assest/pasta.jpg": pastaImg,
  "/src/assest/seekh kabab.jpg": seekhKababImg,
// ✅ Main Page
const Recipes: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>(recipes);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
