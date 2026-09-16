import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const CompletedScreen = () => {
  const [completedTodos, setCompletedTodos] = useState([]);

  useFocusEffect(
    React.useCallback(() => {
      loadCompletedTodos();
    }, [])
  );

  const loadCompletedTodos = async () => {
    try {
      const savedTodos = await AsyncStorage.getItem('todos');
      if (savedTodos) {
        const todos = JSON.parse(savedTodos);
        const completed = todos.filter((todo) => todo.completed);
        setCompletedTodos(completed);
      }
    } catch (error) {
      console.error('Error loading completed todos:', error);
    }
  };

  const toggleComplete = async (id) => {
    try {
      const savedTodos = await AsyncStorage.getItem('todos');
      if (savedTodos) {
        const todos = JSON.parse(savedTodos);
        const newTodos = todos.map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        await AsyncStorage.setItem('todos', JSON.stringify(newTodos));
        loadCompletedTodos();
      }
    } catch (error) {
      console.error('Error toggling todo:', error);
    }
  };

  const deleteTodo = (id) => {
    Alert.alert('Delete Task', 'Are you sure?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            const savedTodos = await AsyncStorage.getItem('todos');
            if (savedTodos) {
              const todos = JSON.parse(savedTodos);
              const newTodos = todos.filter((todo) => todo.id !== id);
              await AsyncStorage.setItem('todos', JSON.stringify(newTodos));
              loadCompletedTodos();
            }
          } catch (error) {
            console.error('Error deleting todo:', error);
          }
        },
      },
    ]);
  };

  const clearAll = () => {
    Alert.alert('Clear All', 'Delete all completed tasks?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Clear',
        onPress: async () => {
          try {
            const savedTodos = await AsyncStorage.getItem('todos');
            if (savedTodos) {
              const todos = JSON.parse(savedTodos);
              const newTodos = todos.filter((todo) => !todo.completed);
              await AsyncStorage.setItem('todos', JSON.stringify(newTodos));
              setCompletedTodos([]);
            }
          } catch (error) {
            console.error('Error clearing todos:', error);
          }
        },
      },
    ]);
  };

  const renderTodo = ({ item }) => (
    <View style={styles.todoItem}>
      <TouchableOpacity
        style={styles.checkBox}
        onPress={() => toggleComplete(item.id)}
      >
        <View style={[styles.checkBoxInner, styles.checkBoxChecked]}>
          <Text style={styles.checkMark}>✓</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.todoContent}>
        <Text style={[styles.todoText, styles.todoTextCompleted]}>
          {item.text}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => deleteTodo(item.id)}
      >
        <Text style={styles.deleteBtnText}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {completedTodos.length === 0 ? (
        <View style={styles.centerContent}>
          <Text style={styles.emptyText}>✨ No completed tasks yet!</Text>
          <Text style={styles.emptySubText}>Complete tasks to see them here</Text>
        </View>
      ) : (
        <View style={styles.listContainer}>
          <View style={styles.header}>
            <Text style={styles.countText}>
              {completedTodos.length} completed
            </Text>
            <TouchableOpacity onPress={clearAll}>
              <Text style={styles.clearBtn}>Clear All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={completedTodos}
            renderItem={renderTodo}
            keyExtractor={(item) => item.id}
            scrollEnabled={true}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  countText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  clearBtn: {
    fontSize: 14,
    color: '#FF3B30',
    fontWeight: '600',
  },
  todoItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  checkBox: {
    padding: 5,
  },
  checkBoxInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkBoxChecked: {
    backgroundColor: '#34C759',
    borderColor: '#34C759',
  },
  checkMark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  todoContent: {
    flex: 1,
  },
  todoText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  todoTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  deleteBtn: {
    padding: 5,
  },
  deleteBtnText: {
    fontSize: 18,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
  },
});

export default CompletedScreen;
