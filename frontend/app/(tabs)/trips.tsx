import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Picker } from '@react-native-picker/picker';

export default function TripsScreen() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<any[]>([]);
  const [ambulances, setAmbulances] = useState<any[]>([]);
  const [approvedCases, setApprovedCases] = useState<any[]>([]);
  const [homeCaseCases, setHomeCaseCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [activeTrip, setActiveTrip] = useState<any>(null);
  const [formData, setFormData] = useState({
    ambulance_id: '',
    case_id: '',
    case_type: '', // 'regular' or 'home_care'
    destination: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
    
    // Auto-refresh every 1 minute (60000ms)
    const intervalId = setInterval(() => {
      loadData();
    }, 60000);
    
    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load trips, ambulances, and cases
      const [tripsRes, ambulancesRes, casesRes] = await Promise.all([
        api.get(user?.role === 'admin' || user?.role === 'viewer' ? '/trips/all' : '/trips/my-trips'),
        api.get('/ambulances'),
        api.get('/cases'),
      ]);
      
      setTrips(tripsRes.data);
      setAmbulances(ambulancesRes.data);
      
      // Filter only approved cases
      setApprovedCases(casesRes.data.filter((c: any) => c.status === 'approved'));
      
      // Try to load home care cases (may fail if no permission)
      try {
        const homeCareRes = await api.get('/home-care');
        setHomeCaseCases(homeCareRes.data || []);
      } catch (homeCareError) {
        console.log('Home care not accessible or empty:', homeCareError);
        setHomeCaseCases([]);
      }
      
      // Find active trip (only for drivers)
      if (user?.role === 'driver') {
        const active = tripsRes.data.find((t: any) => t.status === 'in_progress');
        setActiveTrip(active || null);
      }
    } catch (error: any) {
      console.error('Error loading trips:', error);
      if (error.response?.status === 401) {
        Alert.alert('خطأ', 'انتهت صلاحية الجلسة. الرجاء تسجيل الدخول مرة أخرى');
      } else {
        Alert.alert('خطأ', 'فشل تحميل البيانات');
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleStartTrip = async () => {
    if (!formData.ambulance_id) {
      Alert.alert('خطأ', 'الرجاء اختيار إسعاف');
      return;
    }

    if (!formData.case_id) {
      Alert.alert('خطأ', 'الرجاء اختيار الحالة المرتبطة بالرحلة');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/trips/start', formData);
      Alert.alert('نجاح', 'تم بدء الرحلة بنجاح وربطها بالحالة');
      setModalVisible(false);
      setFormData({
        ambulance_id: '',
        case_id: '',
        case_type: '',
        destination: '',
        notes: '',
      });
      loadData();
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل بدء الرحلة');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndTrip = () => {
    Alert.alert(
      'إنهاء الرحلة',
      'هل أنت متأكد من إنهاء الرحلة الحالية؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'إنهاء',
          onPress: async () => {
            try {
              await api.put(`/trips/${activeTrip.id}/end`, { notes: '' });
              Alert.alert('نجاح', 'تم إنهاء الرحلة بنجاح');
              loadData();
            } catch (error) {
              Alert.alert('خطأ', 'فشل إنهاء الرحلة');
            }
          },
        },
      ]
    );
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (dateString: string) => {
    return dateString;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {activeTrip && (
        <View style={styles.activeTripCard}>
          <View style={styles.activeTripHeader}>
            <Ionicons name="navigate-circle" size={32} color="#4caf50" />
            <Text style={styles.activeTripTitle}>رحلة نشطة</Text>
          </View>
          <View style={styles.activeTripInfo}>
            <Text style={styles.activeTripDestination}>
              {activeTrip.destination || 'غير محدد'}
            </Text>
            <Text style={styles.activeTripTime}>
              وقت التحرك: {formatTime(activeTrip.departure_time)}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.endTripButton}
            onPress={handleEndTrip}
          >
            <Ionicons name="stop-circle" size={24} color="#fff" />
            <Text style={styles.endTripText}>إنهاء الرحلة</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView
        style={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Text style={styles.sectionTitle}>سجل الرحلات</Text>
        {trips.filter((t) => t.status === 'completed').map((trip) => (
          <View key={trip.id} style={styles.tripCard}>
            <View style={styles.tripHeader}>
              <View style={styles.statusIndicator}>
                <Ionicons name="checkmark-circle" size={24} color="#4caf50" />
              </View>
              <View style={styles.tripInfo}>
                <Text style={styles.tripDate}>{formatDate(trip.date)}</Text>
                <Text style={styles.tripDestination}>
                  {trip.destination || 'غير محدد'}
                </Text>
              </View>
            </View>
            <View style={styles.tripTimes}>
              <View style={styles.timeItem}>
                <Ionicons name="log-out-outline" size={18} color="#666" />
                <Text style={styles.timeLabel}>التحرك</Text>
                <Text style={styles.timeValue}>
                  {formatTime(trip.departure_time)}
                </Text>
              </View>
              <View style={styles.timeItem}>
                <Ionicons name="log-in-outline" size={18} color="#666" />
                <Text style={styles.timeLabel}>الوصول</Text>
                <Text style={styles.timeValue}>
                  {trip.arrival_time ? formatTime(trip.arrival_time) : '-'}
                </Text>
              </View>
            </View>
            {trip.notes && (
              <Text style={styles.tripNotes}>ملاحظات: {trip.notes}</Text>
            )}
          </View>
        ))}

        {trips.filter((t) => t.status === 'completed').length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="car-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>لا توجد رحلات مسجلة</Text>
          </View>
        )}
      </ScrollView>

      {!activeTrip && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalContent}>
            <KeyboardAwareScrollView>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>بدء رحلة جديدة</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={28} color="#666" />
                </TouchableOpacity>
              </View>

              <Text style={styles.formLabel}>اختر الإسعاف *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.ambulance_id}
                  onValueChange={(itemValue) =>
                    setFormData({ ...formData, ambulance_id: itemValue })
                  }
                  style={styles.picker}
                >
                  <Picker.Item label="اختر إسعاف" value="" />
                  {ambulances
                    .filter((a) => a.status === 'active')
                    .map((ambulance) => (
                      <Picker.Item
                        key={ambulance.id}
                        label={`${ambulance.vehicle_number} - ${ambulance.model}`}
                        value={ambulance.id}
                      />
                    ))}
                </Picker>
              </View>

              <Text style={styles.formLabel}>اختر الحالة المرتبطة *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.case_id}
                  onValueChange={(itemValue) => {
                    // Find the case type based on selected id
                    const isHomeCare = homeCaseCases.find((c: any) => c.id === itemValue);
                    setFormData({ 
                      ...formData, 
                      case_id: itemValue,
                      case_type: isHomeCare ? 'home_care' : 'regular'
                    });
                  }}
                  style={styles.picker}
                >
                  <Picker.Item label="اختر الحالة" value="" />
                  
                  {/* Regular Cases (إحالات) */}
                  {approvedCases.length > 0 && (
                    <Picker.Item 
                      label="────── إحالات عادية ──────" 
                      value="" 
                      enabled={false}
                      style={{ fontWeight: 'bold' }}
                    />
                  )}
                  {approvedCases.map((caseItem) => (
                    <Picker.Item
                      key={`regular-${caseItem.id}`}
                      label={`🏥 ${caseItem.referral_number} - ${caseItem.patient_name}`}
                      value={caseItem.id}
                    />
                  ))}
                  
                  {/* Home Care Cases (الطب المنزلي) */}
                  {homeCaseCases.length > 0 && (
                    <Picker.Item 
                      label="────── الطب المنزلي ──────" 
                      value="" 
                      enabled={false}
                      style={{ fontWeight: 'bold' }}
                    />
                  )}
                  {homeCaseCases.map((caseItem) => (
                    <Picker.Item
                      key={`home-${caseItem.id}`}
                      label={`🏠 ${caseItem.medical_record_number} - ${caseItem.patient_name}`}
                      value={caseItem.id}
                    />
                  ))}
                </Picker>
              </View>

              <TextInput
                style={styles.input}
                placeholder="الوجهة (اختياري)"
                value={formData.destination}
                onChangeText={(text) =>
                  setFormData({ ...formData, destination: text })
                }
              />

              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="ملاحظات (اختياري)"
                value={formData.notes}
                onChangeText={(text) =>
                  setFormData({ ...formData, notes: text })
                }
                multiline
                numberOfLines={3}
              />

              <TouchableOpacity
                style={[
                  styles.submitButton,
                  submitting && styles.submitButtonDisabled,
                ]}
                onPress={handleStartTrip}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>بدء الرحلة</Text>
                )}
              </TouchableOpacity>
            </KeyboardAwareScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTripCard: {
    backgroundColor: '#e8f5e9',
    padding: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#4caf50',
  },
  activeTripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  activeTripTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginLeft: 12,
  },
  activeTripInfo: {
    marginBottom: 16,
  },
  activeTripDestination: {
    fontSize: 18,
    color: '#1a1a1a',
    marginBottom: 8,
    textAlign: 'right',
  },
  activeTripTime: {
    fontSize: 14,
    color: '#666',
    textAlign: 'right',
  },
  endTripButton: {
    backgroundColor: '#f44336',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 8,
  },
  endTripText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  list: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16,
    textAlign: 'right',
  },
  tripCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusIndicator: {
    marginRight: 12,
  },
  tripInfo: {
    flex: 1,
  },
  tripDate: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'right',
  },
  tripDestination: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'right',
  },
  tripTimes: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  timeItem: {
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: 4,
  },
  tripNotes: {
    fontSize: 14,
    color: '#666',
    marginTop: 12,
    fontStyle: 'italic',
    textAlign: 'right',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#0066cc',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0066cc',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  formLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
    textAlign: 'right',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    backgroundColor: '#fff',
    textAlign: 'right',
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
    textAlign: 'right',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#0066cc',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
