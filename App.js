import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Dimensions, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import CameraScreen from './screens/CameraScreen';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function App() {
  const [showCamera, setShowCamera] = useState(false);

  if (showCamera) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.cameraHeader}>
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton} 
              onPress={() => setShowCamera(false)}
            >
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Food Scanner</Text>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
        <CameraScreen />
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      <StatusBar style="dark" />
      
      {/* Decorative Background Elements */}
      <View style={styles.backgroundCircle1} />
      <View style={styles.backgroundCircle2} />
      
      <SafeAreaView style={styles.safeContainer}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* App Logo and Title */}
          <View style={styles.logoSection}>
            <View style={styles.logoWrapper}>
              <View style={styles.logoBackground}>
                <MaterialCommunityIcons name="nutrition" size={45} color="#fff" />
              </View>
            </View>
            <Text style={styles.appTitle}>not-cal.ai</Text>
            <Text style={styles.appTagline}>
              AI-Powered Nutrition Tracking
            </Text>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <FontAwesome5 name="brain" size={24} color="#7C3AED" />
              <Text style={styles.statNumber}>99%</Text>
              <Text style={styles.statLabel}>Accuracy</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="flash" size={24} color="#F59E0B" />
              <Text style={styles.statNumber}>2s</Text>
              <Text style={styles.statLabel}>Analysis</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialCommunityIcons name="food-variant" size={24} color="#10B981" />
              <Text style={styles.statNumber}>10K+</Text>
              <Text style={styles.statLabel}>Foods</Text>
            </View>
          </View>

          {/* Features List */}
          <View style={styles.featuresCard}>
            <Text style={styles.featuresTitle}>What you'll get</Text>
            
            <View style={styles.featureItem}>
              <View style={styles.featureIconWrapper}>
                <MaterialCommunityIcons name="chart-donut" size={18} color="#4F46E5" />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Complete Nutrition Breakdown</Text>
                <Text style={styles.featureDescription}>
                  Macros, vitamins, minerals & more
                </Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <View style={styles.featureIconWrapper}>
                <MaterialCommunityIcons name="target" size={18} color="#EC4899" />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Smart Portion Detection</Text>
                <Text style={styles.featureDescription}>
                  Accurate serving size estimation
                </Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <View style={styles.featureIconWrapper}>
                <Ionicons name="warning" size={18} color="#EF4444" />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Allergen Detection</Text>
                <Text style={styles.featureDescription}>
                  Identify potential allergens instantly
                </Text>
              </View>
            </View>
          </View>

          {/* CTA Button */}
          <TouchableOpacity 
            style={styles.scanButton}
            onPress={() => setShowCamera(true)}
            activeOpacity={0.9}
          >
            <View style={styles.scanButtonInner}>
              <View style={styles.scanButtonIcon}>
                <Ionicons name="scan" size={24} color="#fff" />
              </View>
              <Text style={styles.scanButtonText}>Scan Your Food</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" style={styles.scanButtonArrow} />
            </View>
          </TouchableOpacity>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Advanced</Text>
            <Text style={styles.footerBrand}>AI Analysis</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  mainContainer: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  safeContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  cameraHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: 'rgba(0,0,0,0.9)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  backgroundCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#4F46E5',
    opacity: 0.05,
  },
  backgroundCircle2: {
    position: 'absolute',
    bottom: -150,
    left: -150,
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: '#10B981',
    opacity: 0.05,
  },
  logoSection: {
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 30,
  },
  logoWrapper: {
    marginBottom: 20,
  },
  logoBackground: {
    width: 90,
    height: 90,
    borderRadius: 30,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  appTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1F2937',
    letterSpacing: -1,
  },
  appTagline: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 30,
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 12,
  },
  statLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  featuresCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 24,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  featureIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  scanButton: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  scanButtonInner: {
    backgroundColor: '#4F46E5',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 24,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  scanButtonIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  scanButtonText: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  scanButtonArrow: {
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  footerBrand: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 4,
  },
});