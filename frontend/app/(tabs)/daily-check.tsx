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
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Picker } from '@react-native-picker/picker';

export default function DailyCheckScreen() {
  const [checks, setChecks] = useState<any[]>([]);
  const [ambulances, setAmbulances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [formData, setFormData] = useState({
    ambulance_id: '',
    fuel_level: 'full',
    oil_status: true,
    tire_condition: true,
    equipment_complete: true,
    cleanliness: true,
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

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
      setAmbulances(ambulancesRes.data);
    } catch (error) {
      console.error('Error loading checks:', error);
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

  const handleSubmit = async () => {
    if (!formData.ambulance_id) {
      Alert.alert('خطأ', 'الرجاء اختيار إسعاف');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/daily-checks', formData);
      Alert.alert('نجاح', 'تم حفظ التشييك اليومي بنجاح');
      setModalVisible(false);
      setFormData({
        ambulance_id: '',
        fuel_level: 'full',
        oil_status: true,
        tire_condition: true,
        equipment_complete: true,
        cleanliness: true,
        notes: '',
      });
      loadData();
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل حفظ التشييك');
    } finally {
      setSubmitting(false);
    }
  };

  const getFuelLevelLabel = (level: string) => {
    switch (level) {
      case 'full':
        return 'ممتلئ';
      case 'half':
        return 'نصف ممتلئ';
      case 'low':
        return 'منخفض';
      default:
        return level;
    }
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
      <ScrollView
        style={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Text style={styles.sectionTitle}>التشييك اليومي</Text>

        {checks.length > 0 ? (
          checks.map((check) => (
            <View key={check.id} style={styles.checkCard}>
              <View style={styles.checkHeader}>
                <Ionicons name="checkmark-done-circle" size={32} color="#4caf50" />
                <View style={styles.checkInfo}>
                  <Text style={styles.checkTime}>
                    {check.time} - {check.date}
                  </Text>
                  <Text style={styles.ambulanceLabel}>
                    الإسعاف: {check.ambulance_id}
                  </Text>
                </View>
              </View>

              <View style={styles.checkItems}>
                <CheckItem
                  icon="water"
                  label="الوقود"
                  value={getFuelLevelLabel(check.fuel_level)}
                  status="info"
                />
                <CheckItem
                  icon="oil"
                  label="الزيت"
                  value={check.oil_status ? 'جيد' : 'يحتاج فحص'}
                  status={check.oil_status ? 'success' : 'error'}
                />
                <CheckItem
                  icon="disc"
                  label="الإطارات"
                  value={check.tire_condition ? 'جيدة' : 'تحتاج فحص'}
                  status={check.tire_condition ? 'success' : 'error'}
                />
                <CheckItem
                  icon="medical"
                  label="المعدات"
                  value={check.equipment_complete ? 'كاملة' : 'ناقصة'}
                  status={check.equipment_complete ? 'success' : 'error'}
                />
                <CheckItem
                  icon="sparkles"
                  label="النظافة"
                  value={check.cleanliness ? 'نظيفة' : 'تحتاج تنظيف'}
                  status={check.cleanliness ? 'success' : 'error'}
                />
              </View>

              {check.notes && (
                <Text style={styles.checkNotes}>ملاحظات: {check.notes}</Text>
              )}
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="clipboard-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>لم يتم إجراء التشييك اليومي بعد</Text>
            <TouchableOpacity
              style={styles.startCheckButton}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.startCheckText}>بدء التشييك اليومي</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {checks.length === 0 && (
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
                <Text style={styles.modalTitle}>التشييك اليومي للإسعاف</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={28} color="#666" />
                </TouchableOpacity>
              </View>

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

              <Text style={styles.formLabel}>مستوى الوقود</Text>
              <View style={styles.radioGroup}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.fuel_level === 'full' && styles.radioButtonActive,
                  ]}
                  onPress={() => setFormData({ ...formData, fuel_level: 'full' })}
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.fuel_level === 'full' && styles.radioTextActive,
                    ]}
                  >
                    ممتلئ
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.fuel_level === 'half' && styles.radioButtonActive,
                  ]}
                  onPress={() => setFormData({ ...formData, fuel_level: 'half' })}
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.fuel_level === 'half' && styles.radioTextActive,
                    ]}
                  >
                    نصف ممتلئ
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.fuel_level === 'low' && styles.radioButtonActive,
                  ]}
                  onPress={() => setFormData({ ...formData, fuel_level: 'low' })}
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.fuel_level === 'low' && styles.radioTextActive,
                    ]}
                  >
                    منخفض
                  </Text>
                </TouchableOpacity>
              </View>

              <FormToggle
                label="حالة الزيت"
                value={formData.oil_status}
                onToggle={(val) => setFormData({ ...formData, oil_status: val })}
              />
              <FormToggle
                label="حالة الإطارات"
                value={formData.tire_condition}
                onToggle={(val) => setFormData({ ...formData, tire_condition: val })}
              />
              <FormToggle
                label="المعدات الطبية"
                value={formData.equipment_complete}
                onToggle={(val) => setFormData({ ...formData, equipment_complete: val })}
              />
              <FormToggle
                label="النظافة"
                value={formData.cleanliness}
                onToggle={(val) => setFormData({ ...formData, cleanliness: val })}
              />

              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="ملاحظات (اختياري)"
                value={formData.notes}
                onChangeText={(text) => setFormData({ ...formData, notes: text })}
                multiline
                numberOfLines={3}
              />

              <TouchableOpacity
                style={[
                  styles.submitButton,
                  submitting && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>حفظ التشييك</Text>
                )}
              </TouchableOpacity>
            </KeyboardAwareScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function CheckItem({
  icon,
  label,
  value,
  status,
}: {
  icon: any;
  label: string;
  value: string;
  status: 'success' | 'error' | 'info';
}) {
  const getColor = () => {
    switch (status) {
      case 'success':
        return '#4caf50';
      case 'error':
        return '#f44336';
      case 'info':
        return '#0066cc';
    }
  };

  return (
    <View style={styles.checkItem}>
      <View style={styles.checkItemLeft}>
        <Ionicons name={icon} size={20} color={getColor()} />
        <Text style={styles.checkItemLabel}>{label}</Text>
      </View>
      <Text style={[styles.checkItemValue, { color: getColor() }]}>{value}</Text>
    </View>
  );
}

function FormToggle({
  label,
  value,
  onToggle,
}: {
  label: string;
  value: boolean;
  onToggle: (value: boolean) => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <View style={styles.toggleButtons}>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            value && styles.toggleButtonActiveGreen,
          ]}
          onPress={() => onToggle(true)}
        >
          <Text
            style={[
              styles.toggleButtonText,
              value && styles.toggleButtonTextActive,
            ]}
          >
            جيد
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            !value && styles.toggleButtonActiveRed,
          ]}
          onPress={() => onToggle(false)}
        >
          <Text
            style={[
              styles.toggleButtonText,
              !value && styles.toggleButtonTextActive,
            ]}
          >
            غير جيد
          </Text>
        </TouchableOpacity>
      </View>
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16,
    textAlign: 'right',
  },
  checkCard: {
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
  checkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  checkInfo: {
    marginLeft: 12,
    flex: 1,
  },
  checkTime: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'right',
  },
  ambulanceLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'right',
  },
  checkItems: {
    marginBottom: 12,
  },
  checkItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  checkItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkItemLabel: {
    fontSize: 15,
    color: '#1a1a1a',
    marginLeft: 8,
  },
  checkItemValue: {
    fontSize: 15,
    fontWeight: '500',
  },
  checkNotes: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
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
    marginBottom: 24,
    textAlign: 'center',
  },
  startCheckButton: {
    backgroundColor: '#0066cc',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
  },
  startCheckText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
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
    maxHeight: '90%',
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
  },
  formLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 12,
    textAlign: 'right',
  },
  radioGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  radioButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  radioButtonActive: {
    backgroundColor: '#0066cc',
  },
  radioText: {
    fontSize: 14,
    color: '#666',
  },
  radioTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  toggleLabel: {
    fontSize: 16,
    color: '#1a1a1a',
  },
  toggleButtons: {
    flexDirection: 'row',
  },
  toggleButton: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  toggleButtonActiveGreen: {
    backgroundColor: '#4caf50',
  },
  toggleButtonActiveRed: {
    backgroundColor: '#f44336',
  },
  toggleButtonText: {
    fontSize: 14,
    color: '#666',
  },
  toggleButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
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
    marginTop: 8,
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
