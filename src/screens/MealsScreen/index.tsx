import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMealStore } from '../../state/useMealStore';
import { Meal, MealFormData } from '../../types';
import { calculateWeeklyTotals } from '../../utils/calculations';
import MealForm from '../../components/MealForm';
import MealListItem from '../../components/MealListItem';
import { styles } from './styles';

export default function MealsScreen() {
  const {
    meals,
    pendingMeals,
    isLoading,
    error,
    loadMeals,
    addMeal,
    updateMeal,
    deleteMeal,
    syncMeals,
    clearError,
  } = useMealStore();

  const [showForm, setShowForm] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMeals();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMeals();
    setRefreshing(false);
  };

  const handleSync = async () => {
    const result = await syncMeals();
    if (!result.success) {
      Alert.alert(
        'Sync Failed', 
        result.error || 'Unable to sync meals. Please try again.',
        [
          { text: 'OK', style: 'default' },
          { text: 'Retry', onPress: handleSync }
        ]
      );
    }
  };

  const handleAddMeal = () => {
    setEditingMeal(null);
    setShowForm(true);
  };

  const handleEditMeal = (meal: Meal) => {
    setEditingMeal(meal);
    setShowForm(true);
  };

  const handleFormSubmit = async (mealData: MealFormData) => {
    try {
      if (editingMeal) {
        await updateMeal(editingMeal.id, mealData);
      } else {
        await addMeal(mealData);
      }
      setShowForm(false);
      setEditingMeal(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to save meal');
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingMeal(null);
  };

  const handleDeleteMeal = async (mealId: string) => {
    try {
      await deleteMeal(mealId);
    } catch (error) {
      Alert.alert('Error', 'Failed to delete meal');
    }
  };

  const allMeals = [...meals, ...pendingMeals].map(meal => ({
    ...meal,
    isPending: 'pending' in meal ? meal.pending : false
  })).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  
  const weeklyTotals = calculateWeeklyTotals(allMeals);


  if (showForm) {
    return (
      <MealForm
        onSubmit={handleFormSubmit}
        onCancel={handleFormCancel}
        initialData={editingMeal || undefined}
        isLoading={isLoading}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{meals.length}</Text>
            <Text style={styles.statLabel}>Meals</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{weeklyTotals.totalCalories}</Text>
            <Text style={styles.statLabel}>Calories</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{pendingMeals.length}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.syncButton}
            onPress={handleSync}
            disabled={isLoading}
          >
            <Ionicons 
              name="refresh" 
              size={20} 
              color={isLoading ? '#ccc' : '#007AFF'} 
            />
            <Text style={[
              styles.syncButtonText,
              isLoading && styles.disabledText
            ]}>
              Sync
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddMeal}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={clearError}>
            <Ionicons name="close" size={20} color="#ff4444" />
          </TouchableOpacity>
        </View>
      )}
      {allMeals.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="restaurant-outline" size={64} color="#ccc" />
          <Text style={styles.emptyTitle}>No meals yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap the + button to add your first meal
          </Text>
        </View>
      ) : (
        <FlatList
          data={allMeals}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MealListItem
              meal={item}
              onEdit={handleEditMeal}
              onDelete={handleDeleteMeal}
              isPending={'isPending' in item ? (item as any).isPending : false}
            />
          )}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#007AFF"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
