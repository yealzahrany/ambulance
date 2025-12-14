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

export default function DailyCheckScreen() {
  const { user } = useAuth();
  const [checks, setChecks] = useState<any[]>([]);
  const [ambulances, setAmbulances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Driver form data
  const [driverFormData, setDriverFormData] = useState({
    ambulance_id: '',
    check_type: 'driver',
    fuel_level: 'full',
    exterior_condition: 'excellent',
    tire_condition: 'excellent',
    cabin_condition: 'excellent',
    cleanliness: 'excellent',
    notes: '',
  });

  // Nursing form data
  const [nursingFormData, setNursingFormData] = useState({
    ambulance_id: '',
    check_type: 'nursing',
    cabin_cleanliness: 'excellent',
    medical_equipment: 'complete',
    oxygen_level: 'full',
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [checksRes, ambulancesRes] = await Promise.all([
        api.get('/daily-checks/today'),
        api.get('/ambulances'),
      ]);
      setChecks(checksRes.data);
      setAmbulances(ambulancesRes.data.filter((a: any) => a.status === 'active'));
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('خطأ', 'فشل تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleSubmitDriver = async () => {
    if (!driverFormData.ambulance_id) {
      Alert.alert('خطأ', 'الرجاء اختيار الإسعاف');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/daily-checks', driverFormData);
      Alert.alert('نجاح', 'تم إجراء التشييك اليومي بنجاح');
      setModalVisible(false);
      setDriverFormData({
        ambulance_id: '',
        check_type: 'driver',
        fuel_level: 'full',
        exterior_condition: 'excellent',
        tire_condition: 'excellent',
        cabin_condition: 'excellent',
        cleanliness: 'excellent',
        notes: '',
      });
      loadData();
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل إجراء التشييك');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitNursing = async () => {
    if (!nursingFormData.ambulance_id) {
      Alert.alert('خطأ', 'الرجاء اختيار الإسعاف');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/daily-checks', nursingFormData);
      Alert.alert('نجاح', 'تم إجراء التشييك الطبي بنجاح');
      setModalVisible(false);
      setNursingFormData({
        ambulance_id: '',
        check_type: 'nursing',
        cabin_cleanliness: 'excellent',
        medical_equipment: 'complete',
        oxygen_level: 'full',
        notes: '',
      });
      loadData();
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل إجراء التشييك');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (value: string) => {
    if (value === 'excellent' || value === 'full' || value === 'complete') return '#4caf50';
    if (value === 'good' || value === 'half' || value === 'incomplete') return '#ff9800';
    return '#f44336';
  };

  const getStatusLabel = (value: string) => {
    const labels: any = {
      excellent: 'ممتاز',
      good: 'جيد',
      needs_attention: 'يحتاج عناية',
      needs_cleaning: 'يحتاج تنظيف',
      needs_replacement: 'يحتاج استبدال',
      full: 'ممتلئ',
      half: 'نصف',
      low: 'منخفض',
      quarter: 'ربع',
      empty: 'فارغ',
      complete: 'مكتمل',
      incomplete: 'غير مكتمل',
      needs_maintenance: 'يحتاج صيانة',
    };
    return labels[value] || value;
  };

  const formatTime = (time: string) => {
    return time;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
      </View>
    );
  }

  const isDriver = user?.role === 'driver';
  const isNursing = user?.role === 'nursing';

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {checks.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name={isNursing ? 'medkit-outline' : 'checkmark-circle-outline'}
              size={64}
              color="#ccc"
            />
            <Text style={styles.emptyText}>
              لم يتم إجراء أي تشييك اليوم
            </Text>
          </View>
        ) : (
          checks.map((check) => (
            <View key={check.id} style={styles.checkCard}>
              <View style={styles.checkHeader}>
                <View style={styles.checkHeaderLeft}>
                  <Ionicons
                    name={check.check_type === 'nursing' ? 'medkit' : 'car'}
                    size={32}
                    color={check.check_type === 'nursing' ? '#9c27b0' : '#0066cc'}
                  />
                  <View style={styles.checkInfo}>
                    <Text style={styles.ambulanceNumber}>
                      {check.ambulance_number}
                    </Text>
                    <Text style={styles.checkType}>
                      {check.check_type === 'nursing' ? 'تشييك طبي' : 'تشييك سائق'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.checkTime}>{formatTime(check.time)}</Text>
              </View>

              <View style={styles.checkBody}>
                {check.check_type === 'driver' && (
                  <>
                    <View style={styles.checkItem}>
                      <Text style={styles.checkLabel}>مستوى الوقود:</Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(check.fuel_level) },
                        ]}
                      >
                        <Text style={styles.statusText}>
                          {getStatusLabel(check.fuel_level)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.checkItem}>
                      <Text style={styles.checkLabel}>الحالة الخارجية:</Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(check.exterior_condition) },
                        ]}
                      >
                        <Text style={styles.statusText}>
                          {getStatusLabel(check.exterior_condition)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.checkItem}>
                      <Text style={styles.checkLabel}>حالة الإطارات:</Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(check.tire_condition) },
                        ]}
                      >
                        <Text style={styles.statusText}>
                          {getStatusLabel(check.tire_condition)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.checkItem}>
                      <Text style={styles.checkLabel}>حالة الكابينة:</Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(check.cabin_condition) },
                        ]}
                      >
                        <Text style={styles.statusText}>
                          {getStatusLabel(check.cabin_condition)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.checkItem}>
                      <Text style={styles.checkLabel}>النظافة:</Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(check.cleanliness) },
                        ]}
                      >
                        <Text style={styles.statusText}>
                          {getStatusLabel(check.cleanliness)}
                        </Text>
                      </View>
                    </View>
                  </>
                )}

                {check.check_type === 'nursing' && (
                  <>
                    <View style={styles.checkItem}>
                      <Text style={styles.checkLabel}>نظافة الكابينة:</Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(check.cabin_cleanliness) },
                        ]}
                      >
                        <Text style={styles.statusText}>
                          {getStatusLabel(check.cabin_cleanliness)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.checkItem}>
                      <Text style={styles.checkLabel}>الأجهزة الطبية:</Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(check.medical_equipment) },
                        ]}
                      >
                        <Text style={styles.statusText}>
                          {getStatusLabel(check.medical_equipment)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.checkItem}>
                      <Text style={styles.checkLabel}>نسبة الأوكسجين:</Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(check.oxygen_level) },
                        ]}
                      >
                        <Text style={styles.statusText}>
                          {getStatusLabel(check.oxygen_level)}
                        </Text>
                      </View>
                    </View>
                  </>
                )}

                {check.notes && (
                  <View style={styles.notesContainer}>
                    <Text style={styles.notesLabel}>ملاحظات:</Text>
                    <Text style={styles.notesText}>{check.notes}</Text>
                  </View>
                )}
              </View>

              <View style={styles.checkFooter}>
                <Text style={styles.checkerName}>تم بواسطة: {check.checker_name}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {(isDriver || isNursing) && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      )}

      {/* Driver Check Modal */}
      {isDriver && (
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
                  <Text style={styles.modalTitle}>تشييك يومي للسائق</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={28} color="#666" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.formLabel}>اختر الإسعاف *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={driverFormData.ambulance_id}
                    onValueChange={(itemValue) =>
                      setDriverFormData({ ...driverFormData, ambulance_id: itemValue })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="اختر الإسعاف" value="" />
                    {ambulances.map((ambulance) => (
                      <Picker.Item
                        key={ambulance.id}
                        label={ambulance.vehicle_number}
                        value={ambulance.id}
                      />
                    ))}
                  </Picker>
                </View>

                <Text style={styles.formLabel}>مستوى الوقود *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={driverFormData.fuel_level}
                    onValueChange={(itemValue) =>
                      setDriverFormData({ ...driverFormData, fuel_level: itemValue })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="ممتلئ" value="full" />
                    <Picker.Item label="نصف" value="half" />
                    <Picker.Item label="ربع" value="quarter" />
                    <Picker.Item label="منخفض" value="low" />
                  </Picker>
                </View>

                <Text style={styles.formLabel}>حالة الإسعاف الخارجية *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={driverFormData.exterior_condition}
                    onValueChange={(itemValue) =>
                      setDriverFormData({ ...driverFormData, exterior_condition: itemValue })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="ممتاز" value="excellent" />
                    <Picker.Item label="جيد" value="good" />
                    <Picker.Item label="يحتاج عناية" value="needs_attention" />
                  </Picker>
                </View>

                <Text style={styles.formLabel}>حالة الإطارات *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={driverFormData.tire_condition}
                    onValueChange={(itemValue) =>
                      setDriverFormData({ ...driverFormData, tire_condition: itemValue })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="ممتاز" value="excellent" />
                    <Picker.Item label="جيد" value="good" />
                    <Picker.Item label="يحتاج استبدال" value="needs_replacement" />
                  </Picker>
                </View>

                <Text style={styles.formLabel}>حالة الكابينة *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={driverFormData.cabin_condition}
                    onValueChange={(itemValue) =>
                      setDriverFormData({ ...driverFormData, cabin_condition: itemValue })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="ممتاز" value="excellent" />
                    <Picker.Item label="جيد" value="good" />
                    <Picker.Item label="يحتاج تنظيف" value="needs_cleaning" />
                  </Picker>
                </View>

                <Text style={styles.formLabel}>النظافة *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={driverFormData.cleanliness}
                    onValueChange={(itemValue) =>
                      setDriverFormData({ ...driverFormData, cleanliness: itemValue })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="ممتاز" value="excellent" />
                    <Picker.Item label="جيد" value="good" />
                    <Picker.Item label="يحتاج تنظيف" value="needs_cleaning" />
                  </Picker>
                </View>

                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="ملاحظات (اختياري)"
                  value={driverFormData.notes}
                  onChangeText={(text) =>
                    setDriverFormData({ ...driverFormData, notes: text })
                  }
                  multiline
                  numberOfLines={3}
                />

                <TouchableOpacity
                  style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                  onPress={handleSubmitDriver}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.submitButtonText}>إجراء التشييك</Text>
                  )}
                </TouchableOpacity>
              </KeyboardAwareScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* Nursing Check Modal */}
      {isNursing && (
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
                  <Text style={styles.modalTitle}>تشييك طبي يومي</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={28} color="#666" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.formLabel}>اختر الإسعاف *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={nursingFormData.ambulance_id}
                    onValueChange={(itemValue) =>
                      setNursingFormData({ ...nursingFormData, ambulance_id: itemValue })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="اختر الإسعاف" value="" />
                    {ambulances.map((ambulance) => (
                      <Picker.Item
                        key={ambulance.id}
                        label={ambulance.vehicle_number}
                        value={ambulance.id}
                      />
                    ))}
                  </Picker>
                </View>

                <Text style={styles.formLabel}>نظافة الكابينة *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={nursingFormData.cabin_cleanliness}
                    onValueChange={(itemValue) =>
                      setNursingFormData({ ...nursingFormData, cabin_cleanliness: itemValue })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="ممتاز" value="excellent" />
                    <Picker.Item label="جيد" value="good" />
                    <Picker.Item label="يحتاج تنظيف" value="needs_cleaning" />
                  </Picker>
                </View>

                <Text style={styles.formLabel}>الأجهزة الطبية *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={nursingFormData.medical_equipment}
                    onValueChange={(itemValue) =>
                      setNursingFormData({ ...nursingFormData, medical_equipment: itemValue })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="مكتمل" value="complete" />
                    <Picker.Item label="غير مكتمل" value="incomplete" />
                    <Picker.Item label="يحتاج صيانة" value="needs_maintenance" />
                  </Picker>
                </View>

                <Text style={styles.formLabel}>نسبة الأوكسجين *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={nursingFormData.oxygen_level}
                    onValueChange={(itemValue) =>
                      setNursingFormData({ ...nursingFormData, oxygen_level: itemValue })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="ممتلئ" value="full" />
                    <Picker.Item label="نصف" value="half" />
                    <Picker.Item label="منخفض" value="low" />
                    <Picker.Item label="فارغ" value="empty" />
                  </Picker>
                </View>

                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="ملاحظات (اختياري)"
                  value={nursingFormData.notes}
                  onChangeText={(text) =>
                    setNursingFormData({ ...nursingFormData, notes: text })
                  }
                  multiline
                  numberOfLines={3}
                />

                <TouchableOpacity
                  style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                  onPress={handleSubmitNursing}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.submitButtonText}>إجراء التشييك</Text>
                  )}
                </TouchableOpacity>
              </KeyboardAwareScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}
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
  list: {
    flex: 1,
    padding: 16,
  },
  checkCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  checkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  checkHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkInfo: {
    marginLeft: 12,
  },
  ambulanceNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'right',
  },
  checkType: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'right',
  },
  checkTime: {
    fontSize: 14,
    color: '#666',
  },
  checkBody: {
    gap: 12,
  },
  checkItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  checkLabel: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  notesContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
    textAlign: 'right',
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
    textAlign: 'right',
  },
  checkFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  checkerName: {
    fontSize: 13,
    color: '#999',
    textAlign: 'right',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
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
    maxHeight: '85%',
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
    marginBottom: 12,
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
    height: 100,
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
