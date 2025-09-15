import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { MealFormData, ValidationError } from '../../types';
import { validateMealForm, getFieldError, hasErrors } from '../../utils/validation';
import { styles } from './styles';

interface MealFormProps {
  onSubmit: (mealData: MealFormData) => void;
  onCancel: () => void;
  initialData?: Partial<MealFormData>;
  isLoading?: boolean;
}

export default function MealForm({ 
  onSubmit, 
  onCancel, 
  initialData,
  isLoading = false 
}: MealFormProps) {
  const [formData, setFormData] = useState<MealFormData>({
    title: initialData?.title || '',
    calories: initialData?.calories || 0,
    protein: initialData?.protein || 0,
    carbs: initialData?.carbs || 0,
    fat: initialData?.fat || 0,
  });

  const [errors, setErrors] = useState<ValidationError[]>([]);

  const handleSubmit = () => {
    const validationErrors = validateMealForm(formData);
    setErrors(validationErrors);

    if (!hasErrors(validationErrors)) {
      onSubmit(formData);
    }
  };

  const updateField = (field: keyof MealFormData, value: string) => {
    const numericValue = field === 'title' ? value : parseFloat(value) || 0;
    setFormData(prev => ({ ...prev, [field]: numericValue }));
    
    if (errors.some(error => error.field === field)) {
      setErrors(prev => prev.filter(error => error.field !== field));
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.form}>
        <Text style={styles.title}>
          {initialData ? 'Edit Meal' : 'Add New Meal'}
        </Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Meal Title *</Text>
          <TextInput
            style={[
              styles.input,
              getFieldError(errors, 'title') && styles.inputError
            ]}
            value={formData.title}
            onChangeText={(value) => updateField('title', value)}
            placeholder="e.g., Grilled Chicken Salad"
            placeholderTextColor="#999"
            maxLength={50}
          />
          {getFieldError(errors, 'title') && (
            <Text style={styles.errorText}>
              {getFieldError(errors, 'title')}
            </Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Calories *</Text>
          <TextInput
            style={[
              styles.input,
              getFieldError(errors, 'calories') && styles.inputError
            ]}
            value={formData.calories.toString()}
            onChangeText={(value) => updateField('calories', value)}
            placeholder="0"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
          {getFieldError(errors, 'calories') && (
            <Text style={styles.errorText}>
              {getFieldError(errors, 'calories')}
            </Text>
          )}
        </View>

        <View style={styles.macroRow}>
          <View style={[styles.inputGroup, styles.macroInput]}>
            <Text style={styles.label}>Protein (g)</Text>
            <TextInput
              style={[
                styles.input,
                getFieldError(errors, 'protein') && styles.inputError
              ]}
              value={formData.protein.toString()}
              onChangeText={(value) => updateField('protein', value)}
              placeholder="0"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
            {getFieldError(errors, 'protein') && (
              <Text style={styles.errorText}>
                {getFieldError(errors, 'protein')}
              </Text>
            )}
          </View>

          <View style={[styles.inputGroup, styles.macroInput]}>
            <Text style={styles.label}>Carbs (g)</Text>
            <TextInput
              style={[
                styles.input,
                getFieldError(errors, 'carbs') && styles.inputError
              ]}
              value={formData.carbs.toString()}
              onChangeText={(value) => updateField('carbs', value)}
              placeholder="0"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
            {getFieldError(errors, 'carbs') && (
              <Text style={styles.errorText}>
                {getFieldError(errors, 'carbs')}
              </Text>
            )}
          </View>

          <View style={[styles.inputGroup, styles.macroInput]}>
            <Text style={styles.label}>Fat (g)</Text>
            <TextInput
              style={[
                styles.input,
                getFieldError(errors, 'fat') && styles.inputError
              ]}
              value={formData.fat.toString()}
              onChangeText={(value) => updateField('fat', value)}
              placeholder="0"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
            {getFieldError(errors, 'fat') && (
              <Text style={styles.errorText}>
                {getFieldError(errors, 'fat')}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={onCancel}
            disabled={isLoading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              styles.submitButton,
              isLoading && styles.disabledButton
            ]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <Text style={styles.submitButtonText}>
              {isLoading ? 'Saving...' : (initialData ? 'Update' : 'Add Meal')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
