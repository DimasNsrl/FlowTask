import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { FloatingTabBar } from '../components/FloatingTabBar';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { AuthScreen } from '../screens/AuthScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { CategoriesScreen } from '../screens/CategoriesScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { TaskDetailScreen } from '../screens/TaskDetailScreen';
import { TaskFormScreen } from '../screens/TaskFormScreen';
import { TaskListScreen } from '../screens/TaskListScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { MainTabParamList, RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const EmptyCreatePlaceholder = () => null;

const MainTabs: React.FC<{ onOpenCreate: () => void }> = ({ onOpenCreate }) => (
  <Tab.Navigator
    screenOptions={{ headerShown: false }}
    tabBar={(props) => <FloatingTabBar {...props} onPressCreate={onOpenCreate} />}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Tasks" component={TaskListScreen} />
    <Tab.Screen
      name="CreatePlaceholder"
      component={EmptyCreatePlaceholder}
      listeners={{
        tabPress: (e) => {
          e.preventDefault();
          onOpenCreate();
        },
      }}
    />
    <Tab.Screen name="Calendar" component={CalendarScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

export const AppNavigator: React.FC = () => {
  const { theme } = useTheme();
  const { session, authLoading } = useApp();

  if (authLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={theme.text} />
      </View>
    );
  }

  const navTheme = {
    ...DefaultTheme,
    dark: theme.isDark,
    colors: {
      ...DefaultTheme.colors,
      background: theme.bg,
      card: theme.surface,
      text: theme.text,
      border: theme.border,
      primary: theme.text,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {!session ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Auth" component={AuthScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs">
              {({ navigation }) => (
                <MainTabs
                  onOpenCreate={() => navigation.navigate('TaskForm')}
                />
              )}
            </Stack.Screen>
            <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
            <Stack.Screen
              name="TaskForm"
              component={TaskFormScreen}
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen name="Categories" component={CategoriesScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
