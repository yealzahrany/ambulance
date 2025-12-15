import React, { createContext, useState, useContext, useEffect } from 'react';
import { Audio } from 'expo-av';
import api from '../utils/api';
import { useAuth } from './AuthContext';

interface Notification {
  id: string;
  message: string;
  type: 'new_case' | 'case_approved' | 'case_rejected';
  timestamp: Date;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [lastChecked, setLastChecked] = useState<Date>(new Date());
  const [sound, setSound] = useState<Audio.Sound>();

  useEffect(() => {
    loadSound();
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);

  useEffect(() => {
    if (user) {
      checkForNewCases();
      const interval = setInterval(checkForNewCases, 10000); // كل 10 ثواني
      return () => clearInterval(interval);
    }
  }, [user, lastChecked]);

  const loadSound = async () => {
    try {
      // استخدام Text-to-Speech API لإنشاء صوت "سيفتي إسعاف"
      // يمكن استبدال هذا بملف صوتي محلي إذا كان متاحاً
      const { sound: newSound } = await Audio.Sound.createAsync(
        // استخدام صوت جرس قوي كبديل مؤقت
        { uri: 'https://www.soundjay.com/misc/sounds/emergency-alarm-with-reverb-29431.mp3' }
      );
      setSound(newSound);
    } catch (error) {
      console.error('Error loading sound:', error);
    }
  };

  const playNotificationSound = async () => {
    try {
      if (sound) {
        await sound.replayAsync();
      }
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  };

  const checkForNewCases = async () => {
    if (!user) return;

    try {
      const response = await api.get('/cases');
      const cases = response.data;

      // تحقق من الحالات الجديدة - فقط للسائقين والمدير
      if (user.role === 'driver' || user.role === 'admin' || user.role === 'manager') {
        const newCases = cases.filter(
          (c: any) => new Date(c.created_at) > lastChecked && c.status === 'pending'
        );

        if (newCases.length > 0) {
          // إضافة إشعارات للحالات الجديدة مع رسالة "سيفتي إسعاف"
          const newNotifications = newCases.map((c: any) => ({
            id: `new_${c.id}_${Date.now()}`,
            message: `🚨 سيفتي إسعاف - حالة جديدة: ${c.patient_name}`,
            type: 'new_case' as const,
            timestamp: new Date(c.created_at),
          }));

          setNotifications(prev => [...newNotifications, ...prev]);
          playNotificationSound();
        }
      }

      // تحقق من الحالات المقبولة للمستخدم الذي أنشأها
      if (user.role === 'case_entry' || user.role === 'nursing') {
        const approvedCases = cases.filter(
          (c: any) =>
            c.created_by === user.id &&
            c.status === 'approved' &&
            new Date(c.updated_at) > lastChecked
        );

        if (approvedCases.length > 0) {
          const approvedNotifications = approvedCases.map((c: any) => ({
            id: `approved_${c.id}_${Date.now()}`,
            message: `تم قبول الحالة: ${c.patient_name}`,
            type: 'case_approved' as const,
            timestamp: new Date(c.updated_at),
          }));

          setNotifications(prev => [...approvedNotifications, ...prev]);
          playNotificationSound();
        }

        // تحقق من الحالات المرفوضة
        const rejectedCases = cases.filter(
          (c: any) =>
            c.created_by === user.id &&
            c.status === 'rejected' &&
            new Date(c.updated_at) > lastChecked
        );

        if (rejectedCases.length > 0) {
          const rejectedNotifications = rejectedCases.map((c: any) => ({
            id: `rejected_${c.id}_${Date.now()}`,
            message: `تم رفض الحالة: ${c.patient_name}`,
            type: 'case_rejected' as const,
            timestamp: new Date(c.updated_at),
          }));

          setNotifications(prev => [...rejectedNotifications, ...prev]);
          playNotificationSound();
        }
      }

      setLastChecked(new Date());
    } catch (error) {
      console.error('Error checking for new cases:', error);
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        clearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
