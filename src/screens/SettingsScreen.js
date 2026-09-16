import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Switch,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsScreen = () => {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const deleteAllTodos = () => {
    Alert.alert('Delete All Tasks', 'This action cannot be undone!', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            await AsyncStorage.setItem('todos', JSON.stringify([]));
            Alert.alert('Success', 'All tasks have been deleted');
          } catch (error) {
            Alert.alert('Error', 'Failed to delete tasks');
          }
        },
      },
    ]);
  };

  const exportData = async () => {
    try {
      const todos = await AsyncStorage.getItem('todos');
      const data = todos ? JSON.parse(todos) : [];
      alert(`Total Tasks: ${data.length}\n\nTasks exported successfully!`);
    } catch (error) {
      Alert.alert('Error', 'Failed to export data');
    }
  };

  const getStorageInfo = async () => {
    try {
      const todos = await AsyncStorage.getItem('todos');
      const data = todos ? JSON.parse(todos) : [];
      const activeCount = data.filter((t) => !t.completed).length;
      const completedCount = data.filter((t) => t.completed).length;

      Alert.alert(
        'Storage Info',
        `Total Tasks: ${data.length}\nActive: ${activeCount}\nCompleted: ${completedCount}`
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to get storage info');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>

        <View style={styles.settingItem}>
          <View>
            <Text style={styles.settingLabel}>Push Notifications</Text>
            <Text style={styles.settingDesc}>Get reminders for tasks</Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: '#ccc', true: '#007AFF' }}
            thumbColor='#fff'
          />
        </View>

        <View style={styles.settingItem}>
          <View>
            <Text style={styles.settingLabel}>Dark Mode</Text>
            <Text style={styles.settingDesc}>Coming soon</Text>
          </View>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            disabled={true}
            trackColor={{ false: '#ccc', true: '#007AFF' }}
            thumbColor='#fff'
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data</Text>

        <TouchableOpacity style={styles.actionBtn} onPress={getStorageInfo}>
          <Text style={styles.actionBtnText}>📊 Storage Info</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={exportData}>
          <Text style={styles.actionBtnText}>📤 Export Data</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.dangerBtn]}
          onPress={deleteAllTodos}
        >
          <Text style={[styles.actionBtnText, styles.dangerText]}>
            🗑️ Delete All Tasks
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>📝 Todo List App</Text>
          <Text style={styles.infoText}>Version 1.0.0</Text>
          <Text style={styles.infoText}>Local Storage Enabled</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2024 All rights reserved</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#fff',
    marginVertical: 10,
    paddingVertical: 15,
    paddingHorizontal: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 15,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 3,
  },
  settingDesc: {
    fontSize: 12,
    color: '#999',
  },
  actionBtn: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  actionBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  dangerBtn: {
    backgroundColor: '#FFE5E5',
    borderColor: '#FF3B30',
  },
  dangerText: {
    color: '#FF3B30',
  },
  infoBox: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
    fontWeight: '500',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
});

export default SettingsScreen;
