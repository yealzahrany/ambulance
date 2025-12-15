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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../utils/api';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Picker } from '@react-native-picker/picker';

export default function AmbulancesScreen() {
  const [ambulances, setAmbulances] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [editingAmbulance, setEditingAmbulance] = useState<any>(null);
  const [selectedAmbulance, setSelectedAmbulance] = useState<any>(null);
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [formData, setFormData] = useState({
    vehicle_number: '',
    model: '',
    year: new Date().getFullYear().toString(),
    status: 'active',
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
      const [ambulancesRes, usersRes] = await Promise.all([
        api.get('/ambulances'),
        api.get('/users'),
      ]);
      setAmbulances(ambulancesRes.data);
      setDrivers(usersRes.data.filter((u: any) => u.role === 'driver'));
    } catch (error) {
      Alert.alert('خطأ', 'فشل تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.vehicle_number || !formData.model || !formData.year) {
      Alert.alert('خطأ', 'الرجاء إدخال جميع الحقول المطلوبة');
      return;
    }

    try {
      setSubmitting(true);
      
      if (editingAmbulance) {
        // Update existing ambulance
        await api.put(`/ambulances/${editingAmbulance.id}`, {
          ...formData,
          year: parseInt(formData.year),
        });
        Alert.alert('نجاح', 'تم تحديث الإسعاف بنجاح');
      } else {
        // Create new ambulance
        await api.post('/ambulances', {
          ...formData,
          year: parseInt(formData.year),
        });
        Alert.alert('نجاح', 'تم إضافة الإسعاف بنجاح');
      }
      
      setModalVisible(false);
      setEditingAmbulance(null);
      setFormData({
        vehicle_number: '',
        model: '',
        year: new Date().getFullYear().toString(),
        status: 'active',
      });
      loadData();
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل حفظ الإسعاف');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (ambulance: any) => {
    setEditingAmbulance(ambulance);
    setFormData({
      vehicle_number: ambulance.vehicle_number,
      model: ambulance.model,
      year: ambulance.year.toString(),
      status: ambulance.status,
    });
    setModalVisible(true);
  };

  const handleDelete = (ambulanceId: string, vehicleNumber: string) => {
    Alert.alert(
      'حذف الإسعاف',
      `هل أنت متأكد من حذف الإسعاف ${vehicleNumber}؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/ambulances/${ambulanceId}`);
              Alert.alert('نجاح', 'تم حذف الإسعاف بنجاح');
              loadData();
            } catch (error) {
              Alert.alert('خطأ', 'فشل حذف الإسعاف');
            }
          },
        },
      ]
    );
  };

  const handleAssignDriver = async () => {
    if (!selectedDriverId) {
      Alert.alert('خطأ', 'الرجاء اختيار سائق');
      return;
    }

    try {
      setSubmitting(true);
      await api.put(`/ambulances/${selectedAmbulance.id}/assign-driver?driver_id=${selectedDriverId}`);
      Alert.alert('نجاح', 'تم تعيين السائق بنجاح');
      setAssignModalVisible(false);
      setSelectedAmbulance(null);
      setSelectedDriverId('');
      loadData();
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل تعيين السائق');
    } finally {
      setSubmitting(false);
    }
  };

  const openAssignModal = (ambulance: any) => {
    setSelectedAmbulance(ambulance);
    setSelectedDriverId(ambulance.assigned_driver_id || '');
    setAssignModalVisible(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#4caf50';
      case 'maintenance':
        return '#ff9800';
      case 'inactive':
        return '#f44336';
      default:
        return '#666';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'نشط';
      case 'maintenance':
        return 'تحت الصيانة';
      case 'inactive':
        return 'غير نشط';
      default:
        return status;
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
      <ScrollView style={styles.list}>
        {ambulances.map((ambulance) => (
          <View key={ambulance.id} style={styles.ambulanceCard}>
            <View style={styles.ambulanceHeader}>
              <Ionicons name="car-sport" size={40} color="#0066cc" />
              <View style={styles.ambulanceInfo}>
                <Text style={styles.vehicleNumber}>{ambulance.vehicle_number}</Text>
                <Text style={styles.model}>{ambulance.model} - {ambulance.year}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(ambulance.status) }]}>
                  <Text style={styles.statusText}>{getStatusLabel(ambulance.status)}</Text>
                </View>
              </View>
            </View>

            <View style={styles.driverSection}>
              {ambulance.assigned_driver_name ? (
                <View style={styles.driverInfo}>
                  <Ionicons name="person" size={20} color="#4caf50" />
                  <Text style={styles.driverName}>{ambulance.assigned_driver_name}</Text>
                </View>
              ) : (
                <Text style={styles.noDriver}>لم يتم تعيين سائق</Text>
              )}
              <TouchableOpacity
                style={styles.assignButton}
                onPress={() => openAssignModal(ambulance)}
              >
                <Ionicons name="person-add" size={20} color="#0066cc" />
                <Text style={styles.assignText}>تعيين سائق</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => handleEdit(ambulance)}
              >
                <Ionicons name="create-outline" size={20} color="#0066cc" />
                <Text style={styles.editText}>تعديل</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteIconButton}
                onPress={() => handleDelete(ambulance.id, ambulance.vehicle_number)}
              >
                <Ionicons name="trash-outline" size={20} color="#f44336" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Add Ambulance Modal */}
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
                <Text style={styles.modalTitle}>
                  {editingAmbulance ? 'تعديل الإسعاف' : 'إضافة إسعاف جديد'}
                </Text>
                <TouchableOpacity onPress={() => {
                  setModalVisible(false);
                  setEditingAmbulance(null);
                  setFormData({
                    vehicle_number: '',
                    model: '',
                    year: new Date().getFullYear().toString(),
                    status: 'active',
                  });
                }}>
                  <Ionicons name="close" size={28} color="#666" />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.input}
                placeholder="رقم المركبة *"
                value={formData.vehicle_number}
                onChangeText={(text) => setFormData({ ...formData, vehicle_number: text })}
              />

              <TextInput
                style={styles.input}
                placeholder="الموديل *"
                value={formData.model}
                onChangeText={(text) => setFormData({ ...formData, model: text })}
              />

              <TextInput
                style={styles.input}
                placeholder="السنة *"
                value={formData.year}
                onChangeText={(text) => setFormData({ ...formData, year: text })}
                keyboardType="number-pad"
              />

              <Text style={styles.formLabel}>الحالة</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.status}
                  onValueChange={(itemValue) =>
                    setFormData({ ...formData, status: itemValue })
                  }
                  style={styles.picker}
                >
                  <Picker.Item label="نشط" value="active" />
                  <Picker.Item label="تحت الصيانة" value="maintenance" />
                  <Picker.Item label="غير نشط" value="inactive" />
                </Picker>
              </View>

              <TouchableOpacity
                style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                onPress={handleCreate}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>إضافة</Text>
                )}
              </TouchableOpacity>
            </KeyboardAwareScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Assign Driver Modal */}
      <Modal
        visible={assignModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setAssignModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>تعيين سائق</Text>
              <TouchableOpacity onPress={() => setAssignModalVisible(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedDriverId}
                onValueChange={(itemValue) => setSelectedDriverId(itemValue)}
                style={styles.picker}
              >
                <Picker.Item label="اختر سائق" value="" />
                {drivers.map((driver) => (
                  <Picker.Item
                    key={driver.id}
                    label={driver.name}
                    value={driver.id}
                  />
                ))}
              </Picker>
            </View>

            <TouchableOpacity
              style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
              onPress={handleAssignDriver}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>تعيين</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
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
  list: {
    flex: 1,
    padding: 16,
  },
  ambulanceCard: {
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
  ambulanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  ambulanceInfo: {
    marginLeft: 12,
    flex: 1,
  },
  vehicleNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'right',
  },
  model: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'right',
  },
  statusBadge: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  driverSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverName: {
    fontSize: 16,
    color: '#1a1a1a',
    marginLeft: 8,
  },
  noDriver: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  assignButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  assignText: {
    fontSize: 14,
    color: '#0066cc',
    marginLeft: 4,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 12,
  },
  editText: {
    color: '#0066cc',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  deleteIconButton: {
    padding: 8,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 12,
    textAlign: 'right',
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
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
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
