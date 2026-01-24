import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import DietPlan from '@/components/ui/DietPlan';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { useUser } from '@/context/UserContext';
import { generateDietPlan, cleanupDietCalculatorWorker } from '@/utils/dietCalculator';
import { RefreshCw, User, Settings } from 'lucide-react';
import { toast } from 'sonner';

const DietPlanPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const { profile, dailyCalories, updateProfile } = useUser();
  const navigate = useNavigate();
  const [mealPlan, setMealPlan] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [weight, setWeight] = useState(profile?.weight || 70);
  const [height, setHeight] = useState(profile?.height || 170);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!profile) {
      navigate('/profile');
      return;
    }

    // Update local state when profile changes
    setWeight(profile.weight);
    setHeight(profile.height);

    // Generate initial meal plan
    generateMealPlan();
  }, [isAuthenticated, profile, navigate]);

  // Cleanup worker on component unmount
  useEffect(() => {
    return () => {
      cleanupDietCalculatorWorker();
    };
  }, []);

  const saveDietPlan = async (mealPlan: any) => {
    if (!user || !profile) {
      console.error('No user or profile available for saving diet plan');
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/api/diet-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          mealPlan,
          goalType: profile.healthGoal
        }),
      });

      if (response.ok) {
        console.log('Diet plan saved successfully');
        toast.success('Diet plan saved!');
      } else {
        console.error('Failed to save diet plan');
        toast.error('Failed to save diet plan');
      }
    } catch (error) {
      console.error('Error saving diet plan:', error);
      toast.error('Error saving diet plan');
    }
  };

  const generateMealPlan = async () => {
    if (!profile) {
      console.log('No profile in generateMealPlan');
      return;
    }

    console.log('Generating meal plan with:', { dailyCalories, profile });
    setIsGenerating(true);
    try {
      const newMealPlan = await generateDietPlan(dailyCalories, profile);
      console.log('Generated meal plan:', newMealPlan);
      setMealPlan(newMealPlan);

      // Save the diet plan to the database
      await saveDietPlan(newMealPlan);

      toast.success('New meal plan generated and saved!');
    } catch (error) {
      console.error('Error generating meal plan:', error);
      toast.error('Failed to generate meal plan. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleWeightChange = async (newWeight: number) => {
    if (!profile || newWeight === profile.weight) return;

    setWeight(newWeight);
    const updatedProfile = { ...profile, weight: newWeight };
    try {
      await updateProfile(updatedProfile);
      toast.success('Weight updated! Generating new diet plan...');
      // The useEffect will trigger generateMealPlan when profile changes
    } catch (error) {
      console.error('Error updating weight:', error);
      toast.error('Failed to update weight');
    }
  };

  const handleHeightChange = async (newHeight: number) => {
    if (!profile || newHeight === profile.height) return;

    setHeight(newHeight);
    const updatedProfile = { ...profile, height: newHeight };
    try {
      await updateProfile(updatedProfile);
      toast.success('Height updated! Generating new diet plan...');
      // The useEffect will trigger generateMealPlan when profile changes
    } catch (error) {
      console.error('Error updating height:', error);
      toast.error('Failed to update height');
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-12">
          <Card className="text-center">
            <CardHeader>
              <CardTitle className="text-2xl">Complete Your Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-6">
                We need some information about you to generate a personalized diet plan.
              </p>
              <Button onClick={() => navigate('/profile')}>
                <User className="w-4 h-4 mr-2" />
                Set Up Profile
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Personalized Diet Plan</h1>
            <p className="text-gray-600">
              Based on your profile: {profile.healthGoal.replace('_', ' ')} goal, {profile.activityLevel.replace('_', ' ')} activity level
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => navigate('/profile')}
            >
              <Settings className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
            <Button
              onClick={generateMealPlan}
              disabled={isGenerating}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating ? 'Generating...' : 'New Plan'}
            </Button>
          </div>
        </div>

        {/* Weight and Height Inputs */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Adjust Your Measurements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  min="30"
                  max="300"
                  step="0.1"
                  value={weight}
                  onChange={(e) => handleWeightChange(parseFloat(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="height">Height (cm)</Label>
                <Input
                  id="height"
                  type="number"
                  min="100"
                  max="250"
                  value={height}
                  onChange={(e) => handleHeightChange(parseInt(e.target.value))}
                  className="mt-1"
                />
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Changing these values will automatically generate a new diet plan based on your updated measurements.
            </p>
          </CardContent>
        </Card>

        {mealPlan ? (
          <DietPlan
            mealPlan={mealPlan}
            dailyCalories={dailyCalories}
            profile={profile}
          />
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Generating your personalized meal plan...</p>
            </CardContent>
          </Card>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default DietPlanPage;