/**
 * FitTrack Pro Local AI Service
 * Simulates high-quality generative AI recommendations using physiological science rule engines.
 */

const calculateBMI = (heightCm, weightKg) => {
  if (!heightCm || !weightKg) return null;
  const heightM = heightCm / 100;
  return parseFloat((weightKg / (heightM * heightM)).toFixed(1));
};

const getBMICategory = (bmi) => {
  if (!bmi) return 'Unknown';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 24.9) return 'Normal weight';
  if (bmi < 29.9) return 'Overweight';
  return 'Obese';
};

/**
 * Generates dynamic workout recommendations based on biometric data and goals
 */
const generateWorkoutAndDiet = (member) => {
  const { height, weight, gender, fitnessGoals } = member;
  const bmi = calculateBMI(height, weight);
  const category = getBMICategory(bmi);
  const goal = (fitnessGoals || 'Muscle Building').toLowerCase();

  let calories = 2000;
  let proteinGrams = 120;
  let carbsGrams = 220;
  let fatsGrams = 70;
  let workoutSplit = 'Push-Pull-Legs (3 Days)';
  let routine = [];
  let dietPlan = {};

  if (goal.includes('loss') || goal.includes('cut') || goal.includes('lean')) {
    // Caloric deficit for weight loss
    calories = Math.round(weight * 22);
    proteinGrams = Math.round(weight * 2.0);
    fatsGrams = Math.round(weight * 0.7);
    carbsGrams = Math.round((calories - (proteinGrams * 4 + fatsGrams * 9)) / 4);

    workoutSplit = 'High-Intensity Interval Training (HIIT) & Full-Body Strength (4 Days)';
    routine = [
      {
        day: 'Monday: Lower Body & Core Power',
        exercises: [
          { name: 'Goblet Squats', sets: 4, reps: '12-15', intensity: 'Moderate' },
          { name: 'Romanian Deadlifts', sets: 3, reps: '12', intensity: 'Moderate' },
          { name: 'Walking Lunges', sets: 3, reps: '20 steps', intensity: 'Moderate' },
          { name: 'Hanging Knee Raises', sets: 3, reps: '15', intensity: 'High' },
          { name: 'Incline Treadmill Interval Run', sets: 1, reps: '15 mins', intensity: 'High' }
        ]
      },
      {
        day: 'Wednesday: Upper Body & HIIT Endurance',
        exercises: [
          { name: 'Dumbbell Shoulder Press', sets: 4, reps: '12', intensity: 'Moderate' },
          { name: 'Lat Pulldowns', sets: 3, reps: '12-15', intensity: 'Moderate' },
          { name: 'Push-ups', sets: 3, reps: 'Failure', intensity: 'High' },
          { name: 'Battle Ropes', sets: 4, reps: '30 secs work / 30 secs rest', intensity: 'Extreme' },
          { name: 'Rowing Machine HIIT sprints', sets: 5, reps: '1 min fast / 1 min slow', intensity: 'Extreme' }
        ]
      },
      {
        day: 'Friday: Core Conditioning & Cardio Burn',
        exercises: [
          { name: 'Kettlebell Swings', sets: 4, reps: '20', intensity: 'High' },
          { name: 'Plank Hold with Shoulder Taps', sets: 3, reps: '45 secs', intensity: 'Moderate' },
          { name: 'Bicycle Crunches', sets: 3, reps: '25', intensity: 'Moderate' },
          { name: 'Stairmaster Interval Climb', sets: 1, reps: '20 mins', intensity: 'High' }
        ]
      }
    ];

    dietPlan = {
      breakfast: 'Egg White Scramble with spinach, mushrooms, and 1 slice of whole-wheat toast.',
      lunch: 'Grilled Chicken Breast (150g) with 100g cooked quinoa and steamed broccoli.',
      snack: '1 scoop of Whey Protein in water + 15 almonds.',
      dinner: 'Baked Salmon fillet (150g) with a large mixed greens salad (light olive oil dressing).'
    };
  } else if (goal.includes('gain') || goal.includes('build') || goal.includes('bulk') || goal.includes('strength')) {
    // Caloric surplus for muscle gain
    calories = Math.round(weight * 32) + 400;
    proteinGrams = Math.round(weight * 2.2);
    fatsGrams = Math.round(weight * 1.0);
    carbsGrams = Math.round((calories - (proteinGrams * 4 + fatsGrams * 9)) / 4);

    workoutSplit = 'Push-Pull-Legs Hypertrophy Routine (5 Days)';
    routine = [
      {
        day: 'Monday: Push Day (Chest, Shoulders & Triceps)',
        exercises: [
          { name: 'Barbell Bench Press', sets: 4, reps: '6-8', intensity: 'High' },
          { name: 'Overhead Dumbbell Press', sets: 4, reps: '8-10', intensity: 'High' },
          { name: 'Incline Dumbbell Flyes', sets: 3, reps: '10-12', intensity: 'Moderate' },
          { name: 'Lateral Dumbbell Raises', sets: 3, reps: '12-15', intensity: 'Moderate' },
          { name: 'Tricep Rope Overhead Press', sets: 3, reps: '10', intensity: 'High' }
        ]
      },
      {
        day: 'Tuesday: Pull Day (Back, Rear Delts & Biceps)',
        exercises: [
          { name: 'Barbell Bent-Over Rows', sets: 4, reps: '6-8', intensity: 'High' },
          { name: 'Weighted Pull-ups', sets: 3, reps: '8', intensity: 'High' },
          { name: 'Seated Cable Row (Wide Grip)', sets: 3, reps: '10-12', intensity: 'Moderate' },
          { name: 'Face Pulls', sets: 4, reps: '15', intensity: 'Light' },
          { name: 'Barbell Bicep Curls', sets: 3, reps: '10', intensity: 'Moderate' }
        ]
      },
      {
        day: 'Thursday: Legs & Abs Hypertrophy',
        exercises: [
          { name: 'Barbell Back Squats', sets: 4, reps: '6-8', intensity: 'High' },
          { name: 'Leg Press', sets: 3, reps: '10-12', intensity: 'High' },
          { name: 'Leg Curls (Seated)', sets: 3, reps: '12', intensity: 'Moderate' },
          { name: 'Calf Raises (Standing)', sets: 4, reps: '15', intensity: 'Moderate' },
          { name: 'Cable Abdominal Crunches', sets: 3, reps: '15', intensity: 'High' }
        ]
      }
    ];

    dietPlan = {
      breakfast: '3 whole eggs + 1 cup oatmeal cooked in milk + 1 sliced banana.',
      lunch: 'Lean Ground Beef (200g) with 2 cups of white rice and roasted asparagus.',
      snack: 'Gainer shake: 1.5 scoops whey protein, 1 tbsp peanut butter, 1 cup oats blended in milk.',
      dinner: 'Grilled Paneer or Turkey Breast (200g) with sweet potato mash (200g) and mixed veggies.'
    };
  } else {
    // Fitness maintenance / stamina
    calories = Math.round(weight * 28);
    proteinGrams = Math.round(weight * 1.8);
    fatsGrams = Math.round(weight * 0.9);
    carbsGrams = Math.round((calories - (proteinGrams * 4 + fatsGrams * 9)) / 4);

    workoutSplit = 'Full-Body Functional Strength & Cardio Fitness (3 Days)';
    routine = [
      {
        day: 'Monday: Functional Strength Day',
        exercises: [
          { name: 'Kettlebell Goblet Squats', sets: 3, reps: '12', intensity: 'Moderate' },
          { name: 'Dumbbell Chest Press', sets: 3, reps: '10', intensity: 'Moderate' },
          { name: 'Single-Arm Dumbbell Rows', sets: 3, reps: '12', intensity: 'Moderate' },
          { name: 'Farmer Carries', sets: 4, reps: '40 meters', intensity: 'High' },
          { name: 'Plank Hold', sets: 3, reps: '60 secs', intensity: 'Moderate' }
        ]
      },
      {
        day: 'Wednesday: Cardiovascular Power',
        exercises: [
          { name: 'Treadmill Speed Runs', sets: 5, reps: '2 mins fast / 1 min jog', intensity: 'High' },
          { name: 'Rowing Machine Steady Pace', sets: 1, reps: '15 mins', intensity: 'Moderate' },
          { name: 'Box Jumps', sets: 3, reps: '12', intensity: 'High' },
          { name: 'Medicine Ball Slams', sets: 3, reps: '15', intensity: 'High' }
        ]
      },
      {
        day: 'Friday: Athletic Mobility & Core',
        exercises: [
          { name: 'Barbell Deadlifts (Light)', sets: 3, reps: '10', intensity: 'Moderate' },
          { name: 'Turkish Get-ups', sets: 3, reps: '5 per side', intensity: 'High' },
          { name: 'Cable Woodchoppers', sets: 3, reps: '12 per side', intensity: 'Moderate' },
          { name: 'Static Stretching routine', sets: 1, reps: '10 mins', intensity: 'Relaxing' }
        ]
      }
    ];

    dietPlan = {
      breakfast: 'Omelet with 2 whole eggs, cheddar cheese, bell peppers + 1 green apple.',
      lunch: 'Tuna Salad wrap with avocado, whole wheat tortilla, and light mayonnaise.',
      snack: 'Greek Yogurt (200g) topped with mixed berries and a handful of walnuts.',
      dinner: 'Grilled Chicken breast (150g) with 150g brown rice and stir-fried greens.'
    };
  }

  return {
    biometrics: {
      heightCm: height,
      weightKg: weight,
      bmi: bmi || 0,
      bmiCategory: category
    },
    nutrition: {
      dailyCalories: calories,
      proteinG: proteinGrams,
      carbsG: carbsGrams,
      fatsG: fatsGrams,
      macrosRatio: 'Protein: 30%, Carbs: 45%, Fats: 25%'
    },
    workout: {
      splitName: workoutSplit,
      schedule: routine
    },
    diet: dietPlan,
    smartTip: `Based on your biometrics (${weight}kg, ${height}cm, BMI: ${bmi || 'N/A'}), our AI recommendation is to maintain a diet containing ${proteinGrams}g of protein daily to build or preserve muscular density and keep a scientific hydration standard of 3.5 liters of water daily.`
  };
};

/**
 * Analyzes gym attendance data to generate automated occupancy insights and peak timing reports
 */
const generateAttendanceInsights = (attendanceLogs) => {
  if (!attendanceLogs || attendanceLogs.length === 0) {
    return {
      peakHour: '6:00 PM',
      occupancyLevel: 'Low',
      summary: 'Not enough attendance records logged today to formulate occupancy graphs.',
      crowdAlert: 'Clear space',
      recommendations: 'No recommendations.'
    };
  }

  // Calculate hourly check-in distribution
  const hourlyCount = {};
  for (let i = 6; i <= 22; i++) {
    hourlyCount[i] = 0;
  }

  let totalDuration = 0;
  let checkoutCount = 0;

  attendanceLogs.forEach((log) => {
    if (log.checkIn) {
      const hour = new Date(log.checkIn).getHours();
      if (hour >= 6 && hour <= 22) {
        hourlyCount[hour] = (hourlyCount[hour] || 0) + 1;
      }
    }
    if (log.durationMinutes) {
      totalDuration += log.durationMinutes;
      checkoutCount++;
    }
  });

  // Find peak hour
  let peakHour = 18;
  let maxCount = 0;
  Object.keys(hourlyCount).forEach((hour) => {
    if (hourlyCount[hour] > maxCount) {
      maxCount = hourlyCount[hour];
      peakHour = parseInt(hour);
    }
  });

  const avgDuration = checkoutCount > 0 ? Math.round(totalDuration / checkoutCount) : 72; // default 72 mins

  const formattedPeakHour = peakHour > 12 ? `${peakHour - 12}:00 PM` : `${peakHour}:00 AM`;
  
  let occupancyLevel = 'Low';
  let crowdAlert = 'Comfortable and spacious. Perfect time for individual trainer workouts.';
  if (maxCount > 10) {
    occupancyLevel = 'Extreme';
    crowdAlert = 'Critical Rush! Equipment queues are likely. We recommend adding a floor assistant.';
  } else if (maxCount > 5) {
    occupancyLevel = 'Moderate';
    crowdAlert = 'Normal traffic. High demand on bench press & cardio decks.';
  }

  return {
    peakHour: formattedPeakHour,
    avgWorkoutDurationMinutes: avgDuration,
    occupancyLevel: occupancyLevel,
    crowdAlert: crowdAlert,
    recommendations: `1. Shift team trainer schedules to ${formattedPeakHour} to provide better floor coverage. 
2. Offer 10% discounts for off-peak memberships between 12:00 PM to 4:00 PM to flatten the peak occupancy wave.
3. Advise members interested in quiet sessions to check-in before 4:00 PM or after 8:30 PM.`,
    distribution: Object.keys(hourlyCount).map((hour) => ({
      hour: parseInt(hour) > 12 ? `${parseInt(hour) - 12} PM` : `${hour} AM`,
      count: hourlyCount[hour]
    })),
    summary: `AI Analysis indicates the facility peak rush occurs at ${formattedPeakHour}. Today's average workout duration spans ${avgDuration} minutes. High-occupancy periods call for sanitization rounds right after rush hours.`
  };
};

module.exports = {
  calculateBMI,
  getBMICategory,
  generateWorkoutAndDiet,
  generateAttendanceInsights
};
