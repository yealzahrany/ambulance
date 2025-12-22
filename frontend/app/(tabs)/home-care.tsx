import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../utils/api';

export default function HomeCareScreen() {
  const { t } = useLanguage();
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCase, setEditingCase] = useState<any>(null);
  const [formData, setFormData] = useState({
    medical_record_number: '',
    patient_name: '',
    age: '',
    department: '',
    home_address: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadCases();
    
    // Auto-refresh every 1 minute
    const intervalId = setInterval(() => {
      loadCases();
    }, 60000);
    
    return () => clearInterval(intervalId);
  }, []);

  const loadCases = async () => {
    try {
      setLoading(true);
      const response = await api.get('/home-care');
      setCases(response.data);
    } catch (error: any) {
      console.error('Error loading cases:', error);
      if (error.response?.status === 401) {
        Alert.alert(t('common.error'), t('profile.sessionExpired'));
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCases();
    setRefreshing(false);
  };

  const handleCreate = async () => {
    if (!formData.medical_record_number || !formData.patient_name || !formData.age || !formData.department || !formData.home_address) {
      Alert.alert(t('common.error'), 'الرجاء إدخال جميع الحقول المطلوبة');
      return;
    }

    try {
      setSubmitting(true);
      
      const dataToSend = {
        ...formData,
        age: parseInt(formData.age),
      };

      if (editingCase) {
        await api.put(`/home-care/${editingCase.id}`, dataToSend);
        Alert.alert(t('common.success'), 'تم تحديث الحالة بنجاح');
      } else {
        await api.post('/home-care', dataToSend);
        Alert.alert(t('common.success'), t('homeCare.caseCreated'));
      }
      
      setModalVisible(false);
      setEditingCase(null);
      setFormData({
        medical_record_number: '',
        patient_name: '',
        age: '',
        department: '',
        home_address: '',
      });
      loadCases();
    } catch (error: any) {
      console.error('Error saving case:', error);
      if (error.response?.status === 401) {
        Alert.alert(t('common.error'), t('profile.sessionExpired'));
      } else {
        Alert.alert(t('common.error'), error.response?.data?.detail || 'فشل حفظ الحالة');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (caseItem: any) => {
    setEditingCase(caseItem);
    setFormData({
      medical_record_number: caseItem.medical_record_number,
      patient_name: caseItem.patient_name,
      age: caseItem.age.toString(),
      department: caseItem.department,
      home_address: caseItem.home_address,
    });
    setModalVisible(true);
  };

  const handleDelete = (caseId: string) => {
    Alert.alert(
      'تأكيد الحذف',
      'هل أنت متأكد من حذف هذه الحالة؟',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/home-care/${caseId}`);
              Alert.alert(t('common.success'), 'تم حذف الحالة بنجاح');
              loadCases();
            } catch (error: any) {
              Alert.alert(t('common.error'), error.response?.data?.detail || 'فشل حذف الحالة');
            }
          },
        },
      ]
    );
  };

  const openAddModal = () => {
    setEditingCase(null);
    setFormData({
      medical_record_number: '',
      patient_name: '',
      age: '',
      department: '',
      home_address: '',
    });
    setModalVisible(true);
  };

  if (loading && cases.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🏠 {t('homeCare.title')}</Text>
        <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {cases.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="home-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>لا توجد حالات</Text>
          </View>
        ) : (
          cases.map((caseItem) => (
            <View key={caseItem.id} style={styles.caseCard}>
              <View style={styles.caseHeader}>
                <Text style={styles.caseNumber}>#{caseItem.medical_record_number}</Text>
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => handleEdit(caseItem)}
                  >
                    <Ionicons name="create-outline" size={20} color="#0066cc" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(caseItem.id)}
                  >
                    <Ionicons name="trash-outline" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.caseInfo}>
                <View style={styles.infoRow}>
                  <Ionicons name="person" size={16} color="#666" />
                  <Text style={styles.infoLabel}>المريض:</Text>
                  <Text style={styles.infoValue}>{caseItem.patient_name}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="calendar" size={16} color="#666" />
                  <Text style={styles.infoLabel}>العمر:</Text>
                  <Text style={styles.infoValue}>{caseItem.age} سنة</Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="medical" size={16} color="#666" />
                  <Text style={styles.infoLabel}>القسم:</Text>
                  <Text style={styles.infoValue}>{caseItem.department}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="location" size={16} color="#666" />
                  <Text style={styles.infoLabel}>العنوان:</Text>
                  <Text style={styles.infoValue}>{caseItem.home_address}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="time" size={16} color="#666" />
                  <Text style={styles.infoLabel}>التاريخ:</Text>
                  <Text style={styles.infoValue}>{caseItem.created_at}</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingCase ? 'تعديل الحالة' : t('homeCare.addCase')}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.inputLabel}>{t('homeCare.medicalRecordNumber')} *</Text>
              <TextInput
                style={styles.input}
                value={formData.medical_record_number}
                onChangeText={(text) => setFormData({ ...formData, medical_record_number: text })}
                placeholder="مثال: 12345678"
                placeholderTextColor="#999"
              />

              <Text style={styles.inputLabel}>{t('homeCare.patientName')} *</Text>
              <TextInput
                style={styles.input}
                value={formData.patient_name}
                onChangeText={(text) => setFormData({ ...formData, patient_name: text })}
                placeholder="الاسم الكامل"
                placeholderTextColor="#999"
              />

              <Text style={styles.inputLabel}>{t('homeCare.age')} *</Text>
              <TextInput
                style={styles.input}
                value={formData.age}
                onChangeText={(text) => setFormData({ ...formData, age: text })}
                placeholder="العمر"
                keyboardType="numeric"
                placeholderTextColor="#999"
              />

              <Text style={styles.inputLabel}>{t('homeCare.department')} *</Text>
              <TextInput
                style={styles.input}
                value={formData.department}
                onChangeText={(text) => setFormData({ ...formData, department: text })}
                placeholder="مثال: قسم الباطنة"
                placeholderTextColor="#999"
              />

              <Text style={styles.inputLabel}>{t('homeCare.homeAddress')} *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.home_address}
                onChangeText={(text) => setFormData({ ...formData, home_address: text })}
                placeholder="العنوان الكامل"
                placeholderTextColor="#999"
                multiline
                numberOfLines={3}
              />

              <TouchableOpacity
                style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                onPress={handleCreate}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {editingCase ? t('common.save') : t('common.add')}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  addButton: {
    backgroundColor: '#0066cc',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 16,
  },
  caseCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  caseNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0066cc',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 8,
  },
  deleteButton: {
    padding: 8,
  },
  caseInfo: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    minWidth: 60,
  },
  infoValue: {
    fontSize: 14,
    color: '#1a1a1a',
    flex: 1,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    textAlign: 'right',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#0066cc',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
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
