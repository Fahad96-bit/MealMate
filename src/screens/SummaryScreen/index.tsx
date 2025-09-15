import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMealStore } from '../../state/useMealStore';
import { calculateWeeklyTotals } from '../../utils/calculations';
import WeeklySummary from '../../components/WeeklySummary';
import { styles } from './styles';

export default function SummaryScreen() {
  const {
    meals,
    pendingMeals,
    weeklyCalorieGoal,
    isLoading,
    error,
    loadMeals,
    setWeeklyGoal,
    loadWeeklyGoal,
    clearError,
  } = useMealStore();

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [newGoal, setNewGoal] = useState(weeklyCalorieGoal.toString());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMeals();
    loadWeeklyGoal();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMeals();
    setRefreshing(false);
  };

  const allMeals = [...meals, ...pendingMeals];
  const weeklyTotals = calculateWeeklyTotals(allMeals);

  const handleGoalPress = () => {
    setNewGoal(weeklyCalorieGoal.toString());
    setShowGoalModal(true);
  };

  const handleGoalSave = async () => {
    const goal = parseInt(newGoal, 10);
    if (isNaN(goal) || goal <= 0) {
      Alert.alert('Invalid Goal', 'Please enter a valid calorie goal');
      return;
    }

    try {
      await setWeeklyGoal(goal);
      setShowGoalModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to save goal');
    }
  };

  const handleGoalCancel = () => {
    setNewGoal(weeklyCalorieGoal.toString());
    setShowGoalModal(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#007AFF"
          />
        }
      >
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={clearError}>
              <Ionicons name="close" size={20} color="#ff4444" />
            </TouchableOpacity>
          </View>
        )}
        <WeeklySummary
          totals={weeklyTotals}
          weeklyGoal={weeklyCalorieGoal}
          onGoalPress={handleGoalPress}
        />

        <View style={styles.insightsContainer}>
          <Text style={styles.insightsTitle}>Weekly Insights</Text>
          
          <View style={styles.insightCard}>
            <Ionicons name="trending-up" size={24} color="#4CAF50" />
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Average Daily Calories</Text>
              <Text style={styles.insightValue}>
                {Math.round(weeklyTotals.averageCalories)} cal/day
              </Text>
            </View>
          </View>

          <View style={styles.insightCard}>
            <Ionicons name="fitness" size={24} color="#FF9800" />
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Protein Intake</Text>
              <Text style={styles.insightValue}>
                {Math.round(weeklyTotals.averageProtein)}g/day
              </Text>
            </View>
          </View>

          <View style={styles.insightCard}>
            <Ionicons name="time" size={24} color="#2196F3" />
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Meal Frequency</Text>
              <Text style={styles.insightValue}>
                {Math.round(weeklyTotals.mealCount / 7 * 10) / 10} meals/day
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={showGoalModal}
        transparent
        animationType="slide"
        onRequestClose={handleGoalCancel}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Set Weekly Calorie Goal</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Calories per week</Text>
              <TextInput
                style={styles.input}
                value={newGoal}
                onChangeText={setNewGoal}
                placeholder="2000"
                keyboardType="numeric"
                autoFocus
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={handleGoalCancel}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleGoalSave}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
