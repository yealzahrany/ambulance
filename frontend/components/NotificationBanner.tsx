import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNotifications } from '../contexts/NotificationContext';

const { width } = Dimensions.get('window');

export default function NotificationBanner() {
  const { notifications, markAsRead } = useNotifications();
  const [slideAnim] = useState(new Animated.Value(-100));
  const [currentNotification, setCurrentNotification] = useState<any>(null);

  useEffect(() => {
    if (notifications.length > 0 && !currentNotification) {
      showNotification(notifications[0]);
    }
  }, [notifications]);

  const showNotification = (notification: any) => {
    setCurrentNotification(notification);
    Animated.sequence([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(4000),
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      markAsRead(notification.id);
      setCurrentNotification(null);
    });
  };

  const handleDismiss = () => {
    Animated.timing(slideAnim, {
      toValue: -100,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      if (currentNotification) {
        markAsRead(currentNotification.id);
      }
      setCurrentNotification(null);
    });
  };

  if (!currentNotification) return null;

  const getIcon = () => {
    switch (currentNotification.type) {
      case 'new_case':
        return 'notifications';
      case 'case_approved':
        return 'checkmark-circle';
      case 'case_rejected':
        return 'close-circle';
      default:
        return 'notifications';
    }
  };

  const getColor = () => {
    switch (currentNotification.type) {
      case 'new_case':
        return '#0066cc';
      case 'case_approved':
        return '#4caf50';
      case 'case_rejected':
        return '#f44336';
      default:
        return '#0066cc';
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
          backgroundColor: getColor(),
        },
      ]}
    >
      <View style={styles.content}>
        <Ionicons name={getIcon()} size={24} color="#fff" />
        <Text style={styles.message} numberOfLines={2}>
          {currentNotification.message}
        </Text>
        <TouchableOpacity onPress={handleDismiss} style={styles.closeButton}>
          <Ionicons name="close" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  message: {
    flex: 1,
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginHorizontal: 12,
    textAlign: 'right',
  },
  closeButton: {
    padding: 4,
  },
});
