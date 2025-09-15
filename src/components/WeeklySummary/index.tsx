import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WeeklyTotals } from '../../types';
import { 
  calculateCalorieProgress, 
  formatCalories, 
  formatNutritionValue,
  getWeekDateRange 
} from '../../utils/calculations';
import { styles } from './styles';

interface WeeklySummaryProps {
  totals: WeeklyTotals;
  weeklyGoal: number;
  onGoalPress: () => void;
}

export default function WeeklySummary({ 
  totals, 
  weeklyGoal, 
  onGoalPress 
}: WeeklySummaryProps) {
  const progress = calculateCalorieProgress(totals.totalCalories, weeklyGoal);
  const weekRange = getWeekDateRange();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.weekTitle}>This Week</Text>
        <Text style={styles.weekRange}>
          {weekRange.start} - {weekRange.end}
        </Text>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Calorie Progress</Text>
          <TouchableOpacity onPress={onGoalPress} style={styles.goalButton}>
            <Text style={styles.goalButtonText}>Set Goal</Text>
            <Ionicons name="settings-outline" size={16} color="#007AFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.progressBarContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill,
                { 
                  width: `${progress.percentage}%`,
                  backgroundColor: progress.isOverGoal ? '#ff4444' : '#4CAF50'
                }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {progress.percentage}% of weekly goal
          </Text>
        </View>

        <View style={styles.calorieStats}>
          <View style={styles.calorieItem}>
            <Text style={styles.calorieValue}>
              {formatCalories(totals.totalCalories)}
            </Text>
            <Text style={styles.calorieLabel}>Consumed</Text>
          </View>
          <View style={styles.calorieItem}>
            <Text style={[
              styles.calorieValue,
              progress.isOverGoal && styles.overGoalValue
            ]}>
              {formatCalories(progress.remaining)}
            </Text>
            <Text style={styles.calorieLabel}>
              {progress.isOverGoal ? 'Over Goal' : 'Remaining'}
            </Text>
          </View>
          <View style={styles.calorieItem}>
            <Text style={styles.calorieValue}>
              {formatCalories(weeklyGoal)}
            </Text>
            <Text style={styles.calorieLabel}>Goal</Text>
          </View>
        </View>
      </View>

      <View style={styles.nutritionSection}>
        <Text style={styles.sectionTitle}>Nutrition Breakdown</Text>
        
        <View style={styles.nutritionGrid}>
          <View style={styles.nutritionCard}>
            <Text style={styles.nutritionValue}>
              {formatNutritionValue(totals.totalProtein)}
            </Text>
            <Text style={styles.nutritionLabel}>Total Protein</Text>
            <Text style={styles.nutritionAverage}>
              {formatNutritionValue(totals.averageProtein)} daily avg
            </Text>
          </View>

          <View style={styles.nutritionCard}>
            <Text style={styles.nutritionValue}>
              {formatNutritionValue(totals.totalCarbs)}
            </Text>
            <Text style={styles.nutritionLabel}>Total Carbs</Text>
            <Text style={styles.nutritionAverage}>
              {formatNutritionValue(totals.averageCarbs)} daily avg
            </Text>
          </View>

          <View style={styles.nutritionCard}>
            <Text style={styles.nutritionValue}>
              {formatNutritionValue(totals.totalFat)}
            </Text>
            <Text style={styles.nutritionLabel}>Total Fat</Text>
            <Text style={styles.nutritionAverage}>
              {formatNutritionValue(totals.averageFat)} daily avg
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.mealCountSection}>
        <View style={styles.mealCountCard}>
          <Ionicons name="restaurant" size={24} color="#007AFF" />
          <View style={styles.mealCountText}>
            <Text style={styles.mealCountValue}>{totals.mealCount}</Text>
            <Text style={styles.mealCountLabel}>
              {totals.mealCount === 1 ? 'Meal' : 'Meals'} this week
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
