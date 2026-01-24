import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUser, UserProfile } from '@/context/UserContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const UserProfileForm: React.FC = () => {
  const { profile, updateProfile } = useUser();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<UserProfile>({
    age: 25,
    weight: 70,
    height: 170,
    gender: 'male',
    healthGoal: 'maintain_weight',
    activityLevel: 'moderately_active',
  });

  const [errors, setErrors] = useState<Partial<UserProfile & { general?: string }>>({});

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  const validateField = (field: keyof UserProfile, value: any): string => {
    switch (field) {
      case 'age':
        if (!value || value < 16 || value > 100) {
          return 'Age must be between 16 and 100 years';
        }
        break;
      case 'weight':
        if (!value || value < 30 || value > 300) {
          return 'Weight must be between 30 and 300 kg';
        }
        break;
      case 'height':
        if (!value || value < 100 || value > 250) {
          return 'Height must be between 100 and 250 cm';
        }
        break;
      case 'gender':
        if (!value || !['male', 'female', 'other'].includes(value)) {
          return 'Please select a valid gender';
        }
        break;
      case 'healthGoal':
        if (!value || !['lose_weight', 'maintain_weight', 'gain_weight', 'build_muscle'].includes(value)) {
          return 'Please select a valid health goal';
        }
        break;
      case 'activityLevel':
        if (!value || !['sedentary', 'lightly_active', 'moderately_active', 'very_active'].includes(value)) {
          return 'Please select a valid activity level';
        }
        break;
    }
    return '';
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<UserProfile & { general?: string }> = {};
    let isValid = true;

    (Object.keys(formData) as Array<keyof UserProfile>).forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Please correct the errors in the form');
      return;
    }

    console.log('Saving profile:', formData);
    try {
      await updateProfile(formData);
      console.log('Profile saved successfully');
      toast.success('Profile updated successfully!');
      navigate('/diet-plan');
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('Failed to save profile. Please try again.');
    }
  };

  const handleInputChange = (field: keyof UserProfile, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Clear error for this field when user starts typing/selecting
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  return (
    <div className="min-h-screen bg-[#E7F7F3] flex items-center justify-center p-6">
      <div className="flex w-full max-w-6xl bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="w-1/2 p-8 flex items-center justify-center">
          <img
            src="/assest/diet plan.jpg"
            alt="Fitness and Diet Illustration"
            className="rounded-lg shadow-md max-w-full h-auto"
          />
        </div>
        <div className="w-1/2 p-8 flex items-center justify-center">
          <Card className="w-full backdrop-blur-md bg-white/70 shadow-lg rounded-lg">
            <CardHeader>
              <CardTitle className="text-2xl text-center">Your Fitness Profile</CardTitle>
              <p className="text-gray-600 text-center">
                Tell us about yourself to get personalized nutrition recommendations
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      min="16"
                      max="100"
                      value={formData.age?.toString() || ''}
                      onChange={(e) => handleInputChange('age', parseInt(e.target.value))}
                      required
                      className={`rounded-lg ${errors.age ? 'border-red-500' : ''}`}
                    />
                    {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
                  </div>

                  <div>
                    <Label htmlFor="gender">Gender</Label>
                    <Select
                      value={formData.gender || ''}
                      onValueChange={(value: 'male' | 'female' | 'other') =>
                        handleInputChange('gender', value)
                      }
                    >
                      <SelectTrigger className={`rounded-lg ${errors.gender ? 'border-red-500' : ''}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.gender && <p className="text-red-500 text-sm mt-1">{errors.gender}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      min="30"
                      max="300"
                      step="0.1"
                      value={formData.weight?.toString() || ''}
                      onChange={(e) => handleInputChange('weight', parseFloat(e.target.value))}
                      required
                      className="rounded-lg"
                    />
                  </div>

                  <div>
                    <Label htmlFor="height">Height (cm)</Label>
                    <Input
                      id="height"
                      type="number"
                      min="100"
                      max="250"
                      value={formData.height?.toString() || ''}
                      onChange={(e) => handleInputChange('height', parseInt(e.target.value))}
                      required
                      className="rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="healthGoal">Health Goal</Label>
                  <Select
                    value={formData.healthGoal || ''}
                    onValueChange={(value: UserProfile['healthGoal']) =>
                      handleInputChange('healthGoal', value)
                    }
                  >
                    <SelectTrigger className="rounded-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lose_weight">Lose Weight</SelectItem>
                      <SelectItem value="maintain_weight">Maintain Weight</SelectItem>
                      <SelectItem value="gain_weight">Gain Weight</SelectItem>
                      <SelectItem value="build_muscle">Build Muscle</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="activityLevel">Activity Level</Label>
                  <Select
                    value={formData.activityLevel || ''}
                    onValueChange={(value: UserProfile['activityLevel']) =>
                      handleInputChange('activityLevel', value)
                    }
                  >
                    <SelectTrigger className="rounded-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sedentary">
                        Sedentary (little or no exercise)
                      </SelectItem>
                      <SelectItem value="lightly_active">
                        Lightly Active (light exercise 1-3 days/week)
                      </SelectItem>
                      <SelectItem value="moderately_active">
                        Moderately Active (moderate exercise 3-5 days/week)
                      </SelectItem>
                      <SelectItem value="very_active">
                        Very Active (hard exercise 6-7 days/week)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" className="w-full bg-gradient-to-r from-green-400 to-blue-500 text-white hover:from-green-500 hover:to-blue-600 rounded-lg" size="lg">
                  Save Profile & Generate Diet Plan
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default UserProfileForm;