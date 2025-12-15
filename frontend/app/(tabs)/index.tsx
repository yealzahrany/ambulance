import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { Ionicons } from '@expo/vector-icons';
import api from '../../utils/api';

export default function HomeScreen() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (user) {
      loadData();
      
      // Auto-refresh every 1 minute (60000ms)
      const intervalId = setInterval(() => {
        loadData();
      }, 60000);
      
      // Cleanup interval on unmount
      return () => clearInterval(intervalId);
    }
  }, [user]);

  const loadData = async () => {
    if (user?.role === 'admin' || user?.role === 'manager' || user?.role === 'viewer') {
      try {
        setLoading(true);
        const response = await api.get('/dashboard/stats');
        setStats(response.data);
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getRoleTitle = () => {
    switch (user?.role) {
      case 'admin':
        return 'مدير النظام';
      case 'manager':
        return 'مدير النظام';
      case 'driver':
        return 'مسعف / سائق';
      case 'case_entry':
        return 'قسم الإحالة';
      case 'nursing':
        return 'قسم التمريض';
      case 'maintenance':
        return 'قسم الصيانة';
      case 'viewer':
        return 'حساب متابعة';
      default:
        return '';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Image
            source={{ uri: 'https://customer-assets.emergentagent.com/job_bf1a43f9-e18f-44f5-8550-64f4a0b700e4/artifacts/rv1ha4ds_%D8%B4%D8%B9%D8%A7%D8%B1%20%D8%A7%D9%84%D8%AA%D8%AC%D9%85%D8%B9.jpg' }}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <View style={styles.headerTitles}>
            <Text style={styles.headerTitle}>إدارة النقل الطبي</Text>
            <Text style={styles.headerSubtitle}>مستشفى قلوه العام</Text>
          </View>
        </View>
        <View style={styles.welcomeCard}>
          <Ionicons name="person-circle" size={50} color="#0066cc" />
          <View style={styles.welcomeText}>
            <Text style={styles.welcomeTitle}>مرحباً</Text>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.userRole}>{getRoleTitle()}</Text>
          </View>
        </View>
      </View>

      {(user?.role === 'admin' || user?.role === 'manager' || user?.role === 'viewer') && (
        <View style={styles.statsContainer}>
          {loading ? (
            <ActivityIndicator size="large" color="#0066cc" />
          ) : stats ? (
            <>
              <View style={styles.statsRow}>
                <StatCard
                  icon="car"
                  title={t('dashboard.totalAmbulances')}
                  value={stats.total_ambulances}
                  color="#0066cc"
                />
                <StatCard
                  icon="car-sport"
                  title={t('dashboard.activeAmbulances')}
                  value={stats.active_ambulances}
                  color="#4caf50"
                />
              </View>
              <View style={styles.statsRow}>
                <StatCard
                  icon="people"
                  title={t('dashboard.drivers')}
                  value={stats.total_drivers}
                  color="#ff9800"
                />
                <StatCard
                  icon="navigate"
                  title={t('dashboard.activeTrips')}
                  value={stats.active_trips}
                  color="#9c27b0"
                />
              </View>
              <View style={styles.statsRow}>
                <StatCard
                  icon="document-text"
                  title={t('dashboard.pendingCases')}
                  value={stats.pending_cases}
                  color="#f44336"
                />
                <StatCard
                  icon="build"
                  title={t('dashboard.pendingMaintenance')}
                  value={stats.pending_maintenance}
                  color="#ff5722"
                />
              </View>
            </>
          ) : null}
        </View>
      )}

      {user?.role === 'driver' && (
        <View style={styles.infoContainer}>
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={24} color="#0066cc" />
            <Text style={styles.infoText}>
              مرحباً بك في نظام إدارة الإسعاف. يمكنك إدارة رحلاتك وإجراء التشييك اليومي للإسعاف
              من القوائم أدناه.
            </Text>
          </View>
        </View>
      )}

      {user?.role === 'case_entry' && (
        <View style={styles.infoContainer}>
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={24} color="#0066cc" />
            <Text style={styles.infoText}>
              يمكنك إدخال الحالات المرضية التي تحتاج إلى تحويل من قائمة الحالات.
            </Text>
          </View>
        </View>
      )}

      {user?.role === 'nursing' && (
        <View style={styles.infoContainer}>
          <View style={styles.infoCard}>
            <Ionicons name="medkit" size={24} color="#9c27b0" />
            <Text style={styles.infoText}>
              مرحباً بك في قسم التمريض. يمكنك إدخال حالات المرضى والقيام بالتشييك الطبي اليومي للمعدات الطبية في الإسعافات.
            </Text>
          </View>
        </View>
      )}

      {user?.role === 'maintenance' && (
        <View style={styles.infoContainer}>
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={24} color="#0066cc" />
            <Text style={styles.infoText}>
              يمكنك تسجيل تقارير الصيانة للإسعافات من قائمة الصيانة.
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function StatCard({
  icon,
  title,
  value,
  color,
}: {
  icon: any;
  title: string;
  value: number;
  color: string;
}) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Ionicons name={icon} size={32} color={color} />
      <View style={styles.statContent}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerLogo: {
    width: 80,
    height: 80,
    marginLeft: 16,
  },
  headerTitles: {
    flex: 1,
    alignItems: 'flex-end',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'right',
  },
  headerSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0066cc',
    marginTop: 4,
    textAlign: 'right',
  },
  welcomeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  welcomeText: {
    marginLeft: 16,
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'right',
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: 4,
    textAlign: 'right',
  },
  userRole: {
    fontSize: 14,
    color: '#0066cc',
    marginTop: 4,
    textAlign: 'right',
  },
  statsContainer: {
    padding: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 4,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statContent: {
    marginLeft: 12,
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'right',
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'right',
  },
  infoContainer: {
    padding: 16,
  },
  infoCard: {
    backgroundColor: '#e3f2fd',
    padding: 20,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#90caf9',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1565c0',
    marginLeft: 12,
    textAlign: 'right',
    lineHeight: 22,
  },
});
