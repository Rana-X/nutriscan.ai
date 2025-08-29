import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

const { width: screenWidth } = Dimensions.get('window');

const NutritionDisplay = ({ nutritionData }) => {
  const [expandedSections, setExpandedSections] = useState({
    macros: true,
    vitamins: false,
    minerals: false,
    details: false,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const getHealthScoreColor = (score) => {
    if (score >= 80) return '#4CAF50';
    if (score >= 60) return '#FFC107';
    if (score >= 40) return '#FF9800';
    return '#F44336';
  };

  const renderNutrientBar = (value, dailyValue, color = '#4CAF50') => {
    const percentage = Math.min(dailyValue || 0, 100);
    return (
      <View style={styles.nutrientBar}>
        <View style={[styles.nutrientBarFill, { width: `${percentage}%`, backgroundColor: color }]} />
      </View>
    );
  };

  const renderNutrientItem = (label, nutrient, icon, color = '#4CAF50') => {
    if (!nutrient) return null;
    return (
      <View style={styles.nutrientItem}>
        <View style={styles.nutrientHeader}>
          <View style={styles.nutrientLabelContainer}>
            {icon && <MaterialCommunityIcons name={icon} size={16} color={color} style={{ marginRight: 6 }} />}
            <Text style={styles.nutrientLabel}>{label}</Text>
          </View>
          <View style={styles.nutrientValueContainer}>
            <Text style={styles.nutrientValue}>
              {nutrient.value}{nutrient.unit}
            </Text>
            {nutrient.dailyValue !== undefined && (
              <Text style={styles.nutrientDV}>{nutrient.dailyValue}% DV</Text>
            )}
          </View>
        </View>
        {nutrient.dailyValue !== undefined && renderNutrientBar(nutrient.value, nutrient.dailyValue, color)}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <Text style={styles.foodName}>{nutritionData.foodName}</Text>
        <Text style={styles.description}>{nutritionData.description}</Text>
        
        <View style={styles.mainStats}>
          <View style={styles.calorieContainer}>
            <FontAwesome5 name="fire" size={24} color="#FF6B6B" />
            <Text style={styles.calorieValue}>{nutritionData.calories}</Text>
            <Text style={styles.calorieLabel}>Calories</Text>
          </View>
          
          <View style={styles.servingContainer}>
            <MaterialCommunityIcons name="scale" size={20} color="#666" />
            <Text style={styles.servingSize}>{nutritionData.servingSize}</Text>
          </View>
        </View>

        {/* Portion Analysis Card */}
        {nutritionData.portionAnalysis && (
          <View style={styles.portionCard}>
            <Text style={styles.portionTitle}>Portion Analysis</Text>
            <View style={styles.portionDetails}>
              <Text style={styles.portionText}>
                <Text style={styles.portionLabel}>Detected: </Text>
                {nutritionData.portionAnalysis.actualSize}
              </Text>
              {nutritionData.portionAnalysis.comparisonToStandard && (
                <Text style={styles.portionComparison}>
                  {nutritionData.portionAnalysis.comparisonToStandard}
                </Text>
              )}
              {nutritionData.portionDetails && nutritionData.portionDetails.standardCalories && (
                <Text style={styles.calorieComparison}>
                  Standard serving: {nutritionData.portionDetails.standardCalories} cal → 
                  Your portion: {nutritionData.calories} cal
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Health Score */}
        {nutritionData.healthScore !== undefined && (
          <View style={styles.healthScoreContainer}>
            <Text style={styles.healthScoreLabel}>Health Score</Text>
            <View style={styles.healthScoreBar}>
              <View 
                style={[
                  styles.healthScoreFill, 
                  { 
                    width: `${nutritionData.healthScore}%`,
                    backgroundColor: getHealthScoreColor(nutritionData.healthScore)
                  }
                ]} 
              />
            </View>
            <Text style={[styles.healthScoreValue, { color: getHealthScoreColor(nutritionData.healthScore) }]}>
              {nutritionData.healthScore}/100
            </Text>
          </View>
        )}

        {/* Dietary Flags */}
        {nutritionData.dietaryFlags && nutritionData.dietaryFlags.length > 0 && (
          <View style={styles.flagsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {nutritionData.dietaryFlags.map((flag, index) => (
                <View key={index} style={styles.flagBadge}>
                  <Text style={styles.flagText}>{flag}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Macronutrients Section */}
      <TouchableOpacity 
        style={styles.sectionHeader}
        onPress={() => toggleSection('macros')}
      >
        <View style={styles.sectionTitleContainer}>
          <MaterialCommunityIcons name="food-variant" size={20} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Macronutrients</Text>
        </View>
        <Ionicons 
          name={expandedSections.macros ? "chevron-up" : "chevron-down"} 
          size={20} 
          color="#666" 
        />
      </TouchableOpacity>

      {expandedSections.macros && nutritionData.macronutrients && (
        <View style={styles.sectionContent}>
          {renderNutrientItem('Protein', nutritionData.macronutrients.protein, 'food-steak', '#E91E63')}
          {renderNutrientItem('Carbohydrates', nutritionData.macronutrients.carbohydrates, 'bread-slice', '#FF9800')}
          {renderNutrientItem('Total Fat', nutritionData.macronutrients.totalFat, 'oil', '#FFC107')}
          {renderNutrientItem('Saturated Fat', nutritionData.macronutrients.saturatedFat, null, '#FF5722')}
          {renderNutrientItem('Trans Fat', nutritionData.macronutrients.transFat, null, '#F44336')}
          {renderNutrientItem('Fiber', nutritionData.macronutrients.fiber, 'leaf', '#4CAF50')}
          {renderNutrientItem('Sugar', nutritionData.macronutrients.sugar, 'cube-outline', '#9C27B0')}
          {renderNutrientItem('Sodium', nutritionData.macronutrients.sodium, 'shaker', '#2196F3')}
          {renderNutrientItem('Cholesterol', nutritionData.macronutrients.cholesterol, null, '#795548')}
        </View>
      )}

      {/* Vitamins Section */}
      <TouchableOpacity 
        style={styles.sectionHeader}
        onPress={() => toggleSection('vitamins')}
      >
        <View style={styles.sectionTitleContainer}>
          <MaterialCommunityIcons name="pill" size={20} color="#9C27B0" />
          <Text style={styles.sectionTitle}>Vitamins</Text>
        </View>
        <Ionicons 
          name={expandedSections.vitamins ? "chevron-up" : "chevron-down"} 
          size={20} 
          color="#666" 
        />
      </TouchableOpacity>

      {expandedSections.vitamins && nutritionData.vitamins && (
        <View style={styles.sectionContent}>
          {renderNutrientItem('Vitamin A', nutritionData.vitamins.vitaminA, null, '#FF6B6B')}
          {renderNutrientItem('Vitamin C', nutritionData.vitamins.vitaminC, null, '#FFA726')}
          {renderNutrientItem('Vitamin D', nutritionData.vitamins.vitaminD, null, '#FFEB3B')}
          {renderNutrientItem('Vitamin E', nutritionData.vitamins.vitaminE, null, '#66BB6A')}
          {renderNutrientItem('Vitamin K', nutritionData.vitamins.vitaminK, null, '#26A69A')}
          {renderNutrientItem('Thiamin (B1)', nutritionData.vitamins.thiamin, null, '#42A5F5')}
          {renderNutrientItem('Riboflavin (B2)', nutritionData.vitamins.riboflavin, null, '#5C6BC0')}
          {renderNutrientItem('Niacin (B3)', nutritionData.vitamins.niacin, null, '#7E57C2')}
          {renderNutrientItem('Vitamin B6', nutritionData.vitamins.vitaminB6, null, '#AB47BC')}
          {renderNutrientItem('Folate', nutritionData.vitamins.folate, null, '#EC407A')}
          {renderNutrientItem('Vitamin B12', nutritionData.vitamins.vitaminB12, null, '#EF5350')}
        </View>
      )}

      {/* Minerals Section */}
      <TouchableOpacity 
        style={styles.sectionHeader}
        onPress={() => toggleSection('minerals')}
      >
        <View style={styles.sectionTitleContainer}>
          <MaterialCommunityIcons name="diamond-stone" size={20} color="#00BCD4" />
          <Text style={styles.sectionTitle}>Minerals</Text>
        </View>
        <Ionicons 
          name={expandedSections.minerals ? "chevron-up" : "chevron-down"} 
          size={20} 
          color="#666" 
        />
      </TouchableOpacity>

      {expandedSections.minerals && nutritionData.minerals && (
        <View style={styles.sectionContent}>
          {renderNutrientItem('Calcium', nutritionData.minerals.calcium, 'bone', '#F5F5F5')}
          {renderNutrientItem('Iron', nutritionData.minerals.iron, null, '#8D6E63')}
          {renderNutrientItem('Magnesium', nutritionData.minerals.magnesium, null, '#9E9E9E')}
          {renderNutrientItem('Phosphorus', nutritionData.minerals.phosphorus, null, '#FDD835')}
          {renderNutrientItem('Potassium', nutritionData.minerals.potassium, null, '#43A047')}
          {renderNutrientItem('Zinc', nutritionData.minerals.zinc, null, '#757575')}
          {renderNutrientItem('Copper', nutritionData.minerals.copper, null, '#D84315')}
          {renderNutrientItem('Manganese', nutritionData.minerals.manganese, null, '#6D4C41')}
          {renderNutrientItem('Selenium', nutritionData.minerals.selenium, null, '#546E7A')}
        </View>
      )}

      {/* Additional Details Section */}
      <TouchableOpacity 
        style={styles.sectionHeader}
        onPress={() => toggleSection('details')}
      >
        <View style={styles.sectionTitleContainer}>
          <MaterialCommunityIcons name="information" size={20} color="#607D8B" />
          <Text style={styles.sectionTitle}>Additional Details</Text>
        </View>
        <Ionicons 
          name={expandedSections.details ? "chevron-up" : "chevron-down"} 
          size={20} 
          color="#666" 
        />
      </TouchableOpacity>

      {expandedSections.details && (
        <View style={styles.sectionContent}>
          {/* Allergens */}
          {nutritionData.allergens && nutritionData.allergens.length > 0 && (
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>Potential Allergens</Text>
              <View style={styles.allergenContainer}>
                {nutritionData.allergens.map((allergen, index) => (
                  <View key={index} style={styles.allergenBadge}>
                    <MaterialCommunityIcons name="alert" size={14} color="#F44336" />
                    <Text style={styles.allergenText}>{allergen}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Ingredients */}
          {nutritionData.ingredients && nutritionData.ingredients.length > 0 && (
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>Identified Ingredients</Text>
              <View style={styles.ingredientsList}>
                {nutritionData.ingredients.map((ingredient, index) => (
                  <Text key={index} style={styles.ingredientItem}>• {ingredient}</Text>
                ))}
              </View>
            </View>
          )}

          {/* Confidence Level */}
          {nutritionData.confidence && (
            <View style={styles.confidenceContainer}>
              <Text style={styles.confidenceLabel}>Analysis Confidence: </Text>
              <Text style={[
                styles.confidenceValue,
                { color: nutritionData.confidence === 'high' ? '#4CAF50' : 
                         nutritionData.confidence === 'medium' ? '#FF9800' : '#F44336' }
              ]}>
                {nutritionData.confidence.toUpperCase()}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 15,
    paddingBottom: 100,
  },
  headerCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  foodName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  mainStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  calorieContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calorieValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 10,
  },
  calorieLabel: {
    fontSize: 14,
    color: '#666',
  },
  servingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  servingSize: {
    fontSize: 14,
    color: '#666',
    marginLeft: 5,
  },
  healthScoreContainer: {
    marginTop: 10,
  },
  healthScoreLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  healthScoreBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  healthScoreFill: {
    height: '100%',
    borderRadius: 4,
  },
  healthScoreValue: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 5,
  },
  flagsContainer: {
    marginTop: 15,
  },
  flagBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
  },
  flagText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 1,
    borderRadius: 10,
    marginTop: 10,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  sectionContent: {
    backgroundColor: 'white',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    marginBottom: 5,
  },
  nutrientItem: {
    marginVertical: 8,
  },
  nutrientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  nutrientLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  nutrientLabel: {
    fontSize: 14,
    color: '#555',
  },
  nutrientValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nutrientValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginRight: 8,
  },
  nutrientDV: {
    fontSize: 12,
    color: '#999',
  },
  nutrientBar: {
    height: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 4,
  },
  nutrientBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  detailSection: {
    marginVertical: 10,
  },
  detailTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  allergenContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  allergenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  allergenText: {
    fontSize: 12,
    color: '#F44336',
    marginLeft: 4,
    fontWeight: '500',
  },
  ingredientsList: {
    paddingLeft: 10,
  },
  ingredientItem: {
    fontSize: 13,
    color: '#666',
    marginVertical: 2,
  },
  confidenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  confidenceLabel: {
    fontSize: 13,
    color: '#666',
  },
  confidenceValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  portionCard: {
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
    borderWidth: 1,
    borderColor: '#FFB74D',
  },
  portionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E65100',
    marginBottom: 8,
  },
  portionDetails: {
    gap: 4,
  },
  portionText: {
    fontSize: 13,
    color: '#666',
  },
  portionLabel: {
    fontWeight: '600',
    color: '#333',
  },
  portionComparison: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
    marginTop: 4,
  },
  calorieComparison: {
    fontSize: 12,
    color: '#E65100',
    marginTop: 6,
    fontWeight: '500',
  },
});

export default NutritionDisplay;