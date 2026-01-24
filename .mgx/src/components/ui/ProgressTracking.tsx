import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format } from 'date-fns';
import { TrendingUp, TrendingDown, Target, Flame, Scale, Activity } from 'lucide-react';

interface ProgressEntry {
  id: number;
  user_id: number;
  date: string;
  weight: number;
  calories_consumed: number;
  notes: string;
}

interface Profile {
  id: number;
  user_id: number;
  age: number;
  weight: number;
  height: number;
  gender: string;
  health_goal: string;
  activity_level: string;
}

const ProgressTracking: React.FC = () => {
  const { user } = useAuth();
  const [progress, setProgress] = useState<ProgressEntry[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [weight, setWeight] = useState('');
  const [caloriesConsumed, setCaloriesConsumed] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchProgress();
      fetchProfile();
    }
  }, [user]);

  const fetchProgress = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/progress/${user?.id}`);
      const data = await response.json();
      setProgress(data.progress);
    } catch (error) {
      console.error('Error fetching progress:', error);
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/profile/${user?.id}`);
      const data = await response.json();
      setProfile(data.profile);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      console.error('No user found');
      return;
    }

    console.log('Submitting progress:', { userId: user.id, weight, caloriesConsumed, notes });

    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          weight: parseFloat(weight),
          caloriesConsumed: parseInt(caloriesConsumed),
          notes,
        }),
      });

      console.log('Response status:', response.status);
      const responseData = await response.json();
      console.log('Response data:', responseData);

      if (response.ok) {
        console.log('Progress saved successfully');
        setWeight('');
        setCaloriesConsumed('');
        setNotes('');
        fetchProgress(); // Refresh the progress data
      } else {
        console.error('Failed to save progress:', responseData);
      }
    } catch (error) {
      console.error('Error adding progress:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate BMI
  const calculateBMI = (weight: number, height: number) => {
    if (height > 0) {
      const heightInMeters = height / 100;
      return (weight / (heightInMeters * heightInMeters)).toFixed(1);
    }
    return 'N/A';
  };

  // Calculate weight change
  const calculateWeightChange = () => {
    if (progress.length < 2) return 0;
    const latest = progress[0].weight;
    const previous = progress[1].weight;
    return latest - previous;
  };

  // Estimate calories burned (simplified calculation)
  const estimateCaloriesBurned = () => {
    if (!profile) return 0;
    const baseCalories = profile.activity_level === 'sedentary' ? 1500 :
                        profile.activity_level === 'lightly_active' ? 1800 :
                        profile.activity_level === 'moderately_active' ? 2200 : 2500;
    return Math.round(baseCalories * 0.8); // Estimate for daily activity
  };

  // Calculate daily goal progress (assuming 2000 calorie goal)
  const dailyGoalProgress = progress.length > 0 ? Math.min((progress[0].calories_consumed / 2000) * 100, 100) : 0;

  const chartData = progress.slice(0, 7).reverse().map(entry => ({
    date: format(new Date(entry.date), 'MMM dd'),
    weight: entry.weight,
    calories: entry.calories_consumed,
  }));

  const weightChange = calculateWeightChange();
  const bmi = profile ? calculateBMI(progress.length > 0 ? progress[0].weight : profile.weight, profile.height) : 'N/A';
  const caloriesBurned = estimateCaloriesBurned();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-green-600 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Track Your Fitness Journey
              </h1>
              <p className="text-xl mb-8 opacity-90">
                Monitor your progress, achieve your goals, and stay motivated on your path to better health.
              </p>
              <div className="flex flex-wrap gap-4">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <Scale className="w-8 h-8 mb-2" />
                  <p className="font-semibold">Weight Tracking</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <Flame className="w-8 h-8 mb-2" />
                  <p className="font-semibold">Calorie Monitoring</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <Activity className="w-8 h-8 mb-2" />
                  <p className="font-semibold">Progress Analytics</p>
                </div>
              </div>
            </div>
            <div className="flex justify-center">
              <img
                src="/assest/progress track.jpg"
                alt="Progress Tracking Dashboard"
                className="rounded-lg shadow-2xl max-w-xs h-auto"
                onError={(e) => {
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80';
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Progress Stats Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Weight Change</p>
                  <p className="text-2xl font-bold">
                    {weightChange > 0 ? '+' : ''}{weightChange.toFixed(1)} kg
                  </p>
                </div>
                {weightChange !== 0 && (
                  weightChange > 0 ?
                    <TrendingUp className="w-8 h-8 text-red-500" /> :
                    <TrendingDown className="w-8 h-8 text-green-500" />
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">BMI</p>
                  <p className="text-2xl font-bold">{bmi}</p>
                </div>
                <Scale className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Calories Burned</p>
                  <p className="text-2xl font-bold">{caloriesBurned}</p>
                </div>
                <Flame className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Daily Goal</p>
                  <p className="text-2xl font-bold">{dailyGoalProgress.toFixed(0)}%</p>
                  <Progress value={dailyGoalProgress} className="mt-2" />
                </div>
                <Target className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Weight Trend</CardTitle>
              <CardDescription>Your weight progress over the last 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="weight"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      dot={{ fill: '#3b82f6', strokeWidth: 2, r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-gray-500 py-8">No weight data available yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Calorie Intake</CardTitle>
              <CardDescription>Daily calorie consumption over the last 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="calories" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-gray-500 py-8">No calorie data available yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Add Today's Progress Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Add Today's Progress</CardTitle>
            <CardDescription>Log your daily weight and calorie intake</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="Enter your weight"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="calories">Calories Consumed</Label>
                  <Input
                    id="calories"
                    type="number"
                    value={caloriesConsumed}
                    onChange={(e) => setCaloriesConsumed(e.target.value)}
                    placeholder="Enter calories consumed"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any additional notes about your day..."
                  rows={3}
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Saving...' : 'Save Progress'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Progress History */}
        <Card>
          <CardHeader>
            <CardTitle>Progress History</CardTitle>
            <CardDescription>Your recent progress entries</CardDescription>
          </CardHeader>
          <CardContent>
            {progress.length > 0 ? (
              <div className="space-y-4">
                {progress.slice(0, 10).map((entry) => (
                  <div key={entry.id} className="flex justify-between items-center p-4 border rounded-lg">
                    <div>
                      <p className="font-semibold">{format(new Date(entry.date), 'MMM dd, yyyy')}</p>
                      <p className="text-sm text-gray-600">
                        Weight: {entry.weight} kg | Calories: {entry.calories_consumed}
                      </p>
                      {entry.notes && <p className="text-sm text-gray-500 mt-1">{entry.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No progress entries yet. Start by adding your first entry above!</p>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default ProgressTracking;
