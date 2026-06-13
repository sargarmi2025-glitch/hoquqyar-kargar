import { Tabs } from 'expo-router';
import { View, StyleSheet, Text } from 'react-native';
import {
  Home,
  Clock,
  Briefcase,
  CalendarOff,
  MapPin,
  FileText,
  Archive,
  Settings,
} from 'lucide-react-native';
import { Colors, fontFamily, fontSize, spacing } from '@/utils/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.primary[600],
        tabBarInactiveTintColor: Colors.neutral[500],
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'خانه',
          tabBarIcon: ({ size, color }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="entries"
        options={{
          title: 'ورود/خروج',
          tabBarIcon: ({ size, color }) => <Clock size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="overtime"
        options={{
          title: 'اضافه‌کاری',
          tabBarIcon: ({ size, color }) => <Briefcase size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="leave"
        options={{
          title: 'مرخصی',
          tabBarIcon: ({ size, color }) => <CalendarOff size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="mission"
        options={{
          title: 'مأموریت',
          tabBarIcon: ({ size, color }) => <MapPin size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="salary"
        options={{
          title: 'حقوق',
          tabBarIcon: ({ size, color }) => <FileText size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="archive"
        options={{
          title: 'آرشیو',
          tabBarIcon: ({ size, color }) => <Archive size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'تنظیمات',
          tabBarIcon: ({ size, color }) => <Settings size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.neutral[0],
    borderTopWidth: 1,
    borderTopColor: Colors.neutral[200],
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    height: 65,
  },
  tabBarLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.xs,
    marginTop: 4,
  },
});
