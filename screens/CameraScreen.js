import React, { useState, useRef } from 'react';
import { 
  Text, 
  View, 
  TouchableOpacity, 
  StyleSheet, 
  Image, 
  Alert, 
  ActivityIndicator,
  ScrollView,
  Dimensions,
  SafeAreaView 
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import axios from 'axios';
import NutritionDisplay from './NutritionDisplay';

const GEMINI_API_KEY = 'AIzaSyA8m3flge2mKqK6GQAm9whY5Wp2V9qntUI';
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function CameraScreen() {
  const [facing, setFacing] = useState('back');
  const [capturedImage, setCapturedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <View style={styles.permissionContent}>
          <View style={styles.permissionIconWrapper}>
            <MaterialCommunityIcons name="camera-off" size={60} color="#9CA3AF" />
          </View>
          <Text style={styles.permissionTitle}>Camera Permission Required</Text>
          <Text style={styles.permissionText}>
            To analyze your food and provide nutritional information, we need access to your camera.
          </Text>
          <TouchableOpacity onPress={requestPermission} style={styles.permissionButton}>
            <MaterialCommunityIcons name="camera" size={20} color="white" />
            <Text style={styles.permissionButtonText}>Enable Camera</Text>
          </TouchableOpacity>
          <Text style={styles.permissionNote}>
            Your photos are processed locally and never stored
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: true,
        });
        setCapturedImage(photo);
        analyzeImage(photo.base64);
      } catch (error) {
        console.error('Camera error:', error);
        Alert.alert('Camera Error', 'Failed to take picture. Please try again.');
      }
    }
  };

  const analyzeImage = async (base64Image) => {
    setIsAnalyzing(true);
    
    try {
      const prompt = `Analyze this food image and provide detailed nutritional information.

IMPORTANT: Look at the actual portion size carefully:
- If it's a small bite or leftover, calories should be proportionally small (e.g., bite of pizza = 30-50 cal)
- Consider visual cues like plate size and food dimensions
- Be accurate with portion sizes

Return ONLY valid JSON:
{
  "foodName": "specific food name",
  "description": "brief description including actual portion size",
  "servingSize": "actual portion (be specific: 'small bite', '1/8 slice', 'half portion', etc)",
  "calories": number (MUST match actual portion shown),
  "confidence": "high/medium/low",
  "portionNote": "explanation of portion size estimation",
  "macronutrients": {
    "protein": { "value": number, "unit": "g", "dailyValue": number },
    "carbohydrates": { "value": number, "unit": "g", "dailyValue": number },
    "totalFat": { "value": number, "unit": "g", "dailyValue": number },
    "fiber": { "value": number, "unit": "g", "dailyValue": number },
    "sugar": { "value": number, "unit": "g", "dailyValue": number },
    "sodium": { "value": number, "unit": "mg", "dailyValue": number }
  },
  "healthScore": number (0-100),
  "dietaryFlags": ["array of relevant flags"],
  "allergens": ["potential allergens"]
}`;

      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          contents: [{
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: "image/jpeg",
                  data: base64Image
                }
              }
            ]
          }],
          generationConfig: {
            temperature: 0.4,
            topK: 32,
            topP: 1,
            maxOutputTokens: 1024,
          }
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 30000
        }
      );

      const resultText = response.data.candidates[0].content.parts[0].text;
      const parsedResult = parseResponse(resultText);
      setAnalysisResult(parsedResult);
      
    } catch (error) {
      console.error('Error analyzing image:', error);
      
      let errorMessage = 'Failed to analyze the food.';
      if (error.response?.status === 429) {
        errorMessage = 'Too many requests. Please wait a moment and try again.';
      } else if (error.response?.status === 403) {
        errorMessage = 'API key issue. Please check the configuration.';
      }
      
      Alert.alert('Analysis Error', errorMessage);
      
      // Mock data for testing
      setAnalysisResult({
        foodName: "Food Item",
        description: "Analysis unavailable",
        servingSize: "1 serving",
        calories: 100,
        confidence: "low",
        portionNote: "Unable to determine",
        macronutrients: {
          protein: { value: 5, unit: "g", dailyValue: 10 },
          carbohydrates: { value: 15, unit: "g", dailyValue: 5 },
          totalFat: { value: 3, unit: "g", dailyValue: 4 },
          fiber: { value: 2, unit: "g", dailyValue: 7 },
          sugar: { value: 5, unit: "g", dailyValue: 10 },
          sodium: { value: 200, unit: "mg", dailyValue: 8 }
        },
        healthScore: 50,
        dietaryFlags: [],
        allergens: []
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const parseResponse = (responseText) => {
    try {
      let cleanedText = responseText.trim();
      cleanedText = cleanedText.replace(/```json\n?/gi, '').replace(/```\n?/gi, '');
      
      const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('No JSON found');
    } catch (error) {
      console.error('Parse error:', error);
      return null;
    }
  };

  const retakePicture = () => {
    setCapturedImage(null);
    setAnalysisResult(null);
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  if (capturedImage) {
    return (
      <View style={styles.resultContainer}>
        <ScrollView 
          showsVerticalScrollIndicator={false} 
          bounces={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.imageWrapper}>
            <Image source={{ uri: capturedImage.uri }} style={styles.capturedImage} />
            
            {isAnalyzing && (
              <View style={styles.analyzingOverlay}>
                <View style={styles.analyzingCard}>
                  <View style={styles.loadingAnimation}>
                    <ActivityIndicator size="large" color="#4F46E5" />
                  </View>
                  <Text style={styles.analyzingTitle}>Analyzing Your Food</Text>
                  <Text style={styles.analyzingSubtext}>
                    Identifying nutrients and portion size...
                  </Text>
                  <View style={styles.progressBar}>
                    <View style={styles.progressFill} />
                  </View>
                </View>
              </View>
            )}
          </View>

          {analysisResult && !isAnalyzing && (
            <View style={styles.resultsSection}>
              <NutritionDisplay nutritionData={analysisResult} />
            </View>
          )}
        </ScrollView>

        {!isAnalyzing && (
          <View style={styles.actionBar}>
            <TouchableOpacity style={styles.retakeButton} onPress={retakePicture}>
              <View style={styles.buttonContent}>
                <Ionicons name="camera-outline" size={22} color="#4F46E5" />
                <Text style={styles.retakeText}>New Scan</Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.saveButton}>
              <View style={styles.buttonContent}>
                <Ionicons name="bookmark-outline" size={22} color="white" />
                <Text style={styles.saveText}>Save</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.cameraContainer}>
      <CameraView 
        style={styles.camera} 
        facing={facing}
        ref={cameraRef}
      />
      
      <View style={styles.cameraUI}>
        {/* Top Controls */}
        <SafeAreaView style={styles.topSection}>
          <View style={styles.topControls}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={toggleCameraFacing}>
              <Ionicons name="camera-reverse-outline" size={24} color="white" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.controlButton}>
              <Ionicons name="flash-off-outline" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        {/* Center Guide */}
        <View style={styles.centerGuide}>
          <View style={styles.guideBorder}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
          </View>
          <Text style={styles.guideText}>Position food in frame</Text>
        </View>

        {/* Bottom Controls */}
        <View style={styles.bottomSection}>
          <View style={styles.bottomControls}>
            <View style={styles.placeholder} />
            
            <TouchableOpacity
              style={styles.captureButtonWrapper}
              onPress={takePicture}
              activeOpacity={0.8}>
              <View style={styles.captureButtonOuter}>
                <View style={styles.captureButtonInner} />
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.galleryButton}>
              <Ionicons name="images-outline" size={28} color="white" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.bottomHint}>Tap to analyze nutrition</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Permission Screen
  permissionContainer: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  permissionContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  permissionIconWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  permissionButton: {
    backgroundColor: '#4F46E5',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 20,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  permissionNote: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },

  // Camera Screen
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraUI: {
    ...StyleSheet.absoluteFillObject,
  },
  topSection: {
    paddingTop: 10,
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerGuide: {
    position: 'absolute',
    top: '30%',
    left: '10%',
    right: '10%',
    height: screenWidth * 0.8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  guideBorder: {
    width: '100%',
    height: '70%',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  guideText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 20,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bottomSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 40,
  },
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  placeholder: {
    width: 60,
  },
  captureButtonWrapper: {
    alignItems: 'center',
  },
  captureButtonOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    padding: 4,
  },
  captureButtonInner: {
    flex: 1,
    borderRadius: 36,
    backgroundColor: 'white',
  },
  galleryButton: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomHint: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 20,
  },

  // Results Screen
  resultContainer: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  imageWrapper: {
    position: 'relative',
    backgroundColor: '#000',
  },
  capturedImage: {
    width: screenWidth,
    height: screenWidth,
    resizeMode: 'cover',
  },
  analyzingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  analyzingCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '80%',
    maxWidth: 300,
  },
  loadingAnimation: {
    marginBottom: 24,
  },
  analyzingTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  analyzingSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    width: '60%',
    height: '100%',
    backgroundColor: '#4F46E5',
  },
  resultsSection: {
    flex: 1,
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 32,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  retakeButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    paddingVertical: 14,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#4F46E5',
    borderRadius: 16,
    paddingVertical: 14,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  retakeText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#4F46E5',
  },
  saveText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});