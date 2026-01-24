import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';

export interface UserProfile {
  age: number;
  weight: number;
  height: number;
  gender: 'male' | 'female' | 'other';
  healthGoal: 'lose_weight' | 'maintain_weight' | 'gain_weight' | 'build_muscle';
  activityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active';
}

interface UserContextType {
  profile: UserProfile | null;
  updateProfile: (profile: UserProfile) => void;
  clearProfile: () => void;
  dailyCalories: number;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

interface UserProviderProps {
  children: ReactNode;
}

// Calculate BMR using Mifflin-St Jeor Equation
const calculateBMR = (profile: UserProfile): number => {
  const { weight, height, age, gender } = profile;

  if (gender === 'male') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
};

// Calculate daily calories based on activity level and health goal
const calculateDailyCalories = (profile: UserProfile): number => {
  const bmr = calculateBMR(profile);

  const activityMultipliers = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
  };

  const tdee = bmr * activityMultipliers[profile.activityLevel];

  const goalAdjustments = {
    lose_weight: -500, // 500 calorie deficit for 1lb/week loss
    maintain_weight: 0,
    gain_weight: 300, // 300 calorie surplus for gradual gain
    build_muscle: 200, // 200 calorie surplus for muscle building
  };

  return Math.round(tdee + goalAdjustments[profile.healthGoal]);
};

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (user) {
      fetch(`http://localhost:3001/api/profile/${user.id}`)
        .then(res => res.json())
        .then(data => setProfile(data.profile))
        .catch(err => console.error('Error fetching profile:', err));
    } else {
      setProfile(null);
    }
  }, [user]);

  const updateProfile = async (newProfile: UserProfile) => {
    if (!user) return;
    try {
      const response = await fetch('http://localhost:3001/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, ...newProfile }),
      });
      if (response.ok) {
        setProfile(newProfile);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const clearProfile = () => {
    setProfile(null);
  };

  const dailyCalories = profile ? calculateDailyCalories(profile) : 2000;

  const value: UserContextType = {
    profile,
    updateProfile,
    clearProfile,
    dailyCalories,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
