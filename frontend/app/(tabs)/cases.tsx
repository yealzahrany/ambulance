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

export default function CasesScreen() {
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [formData, setFormData] = useState({
    patient_name: '',
    age: '',
    gender: 'male',
    case_description: '',
    transfer_from: '',
    transfer_to: '',
    priority: 'normal',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      setLoading(true);
      const response = await api.get('/cases');
      setCases(response.data);
    } catch (error) {
      console.error('Error loading cases:', error);
      Alert.alert('خطأ', 'فشل تحميل الحالات');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCases();
    setRefreshing(false);
  };

  const handleSubmit = async () => {
    if (
      !formData.patient_name ||
      !formData.age ||
      !formData.case_description ||
      !formData.transfer_from ||
      !formData.transfer_to
    ) {
      Alert.alert('خطأ', 'الرجاء إدخال جميع الحقول المطلوبة');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/cases', {
        ...formData,
        age: parseInt(formData.age),
      });
      Alert.alert('نجاح', 'تم إضافة الحالة بنجاح');
      setModalVisible(false);
      setFormData({
        patient_name: '',
        age: '',
        gender: 'male',
        case_description: '',
        transfer_from: '',
        transfer_to: '',
        priority: 'normal',
      });
      loadCases();
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل إضافة الحالة');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#ff9800';
      case 'in_progress':
        return '#0066cc';
      case 'completed':
        return '#4caf50';
      default:
        return '#666';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'معلق';
      case 'in_progress':
        return 'قيد التنفيذ';
      case 'completed':
        return 'مكتمل';
      default:
        return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    return priority === 'urgent' ? '#f44336' : '#666';
  };

  const getPriorityLabel = (priority: string) => {
    return priority === 'urgent' ? 'عاجل' : 'عادي';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
        {cases.map((caseItem) => (
          <View key={caseItem.id} style={styles.caseCard}>
            <View style={styles.caseHeader}>
              <View style={styles.caseHeaderLeft}>
                <Ionicons name="document-text" size={32} color="#0066cc" />
                <View style={styles.caseInfo}>
                  <Text style={styles.patientName}>{caseItem.patient_name}</Text>
                  <Text style={styles.caseDetails}>
                    {caseItem.age} سنة -{' '}
                    {caseItem.gender === 'male' ? 'ذكر' : 'أنثى'}
                  </Text>
                </View>
              </View>
              <View style={styles.badges}>
                <View
                  style={[
                    styles.priorityBadge,
                    { backgroundColor: getPriorityColor(caseItem.priority) },
                  ]}
                >
                  <Text style={styles.badgeText}>
                    {getPriorityLabel(caseItem.priority)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(caseItem.status) },
                  ]}
                >
                  <Text style={styles.badgeText}>
                    {getStatusLabel(caseItem.status)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.caseBody}>
              <Text style={styles.caseDescription}>
                {caseItem.case_description}
              </Text>

              <View style={styles.transferInfo}>
                <View style={styles.transferItem}>
                  <Ionicons name="location-outline" size={18} color="#666" />
                  <Text style={styles.transferLabel}>من:</Text>
                  <Text style={styles.transferValue}>{caseItem.transfer_from}</Text>
                </View>
                <View style={styles.transferItem}>
                  <Ionicons name="location" size={18} color="#666" />
                  <Text style={styles.transferLabel}>إلى:</Text>
                  <Text style={styles.transferValue}>{caseItem.transfer_to}</Text>
                </View>
              </View>

              <View style={styles.caseFooter}>
                <Text style={styles.createdBy}>
                  أضيفت بواسطة: {caseItem.created_by_name}
                </Text>
                <Text style={styles.createdDate}>
                  {formatDate(caseItem.created_at)}
                </Text>
              </View>
            </View>
          </View>
        ))}

        {cases.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="document-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>لا توجد حالات مسجلة</Text>
          </View>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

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
                <Text style={styles.modalTitle}>إضافة حالة جديدة</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={28} color="#666" />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.input}
                placeholder="اسم المريض"
                value={formData.patient_name}
                onChangeText={(text) =>
                  setFormData({ ...formData, patient_name: text })
                }
              />

              <TextInput
                style={styles.input}
                placeholder="العمر"
                value={formData.age}
                onChangeText={(text) => setFormData({ ...formData, age: text })}
                keyboardType="number-pad"
              />

              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.gender}
                  onValueChange={(itemValue) =>
                    setFormData({ ...formData, gender: itemValue })
                  }
                  style={styles.picker}
                >
                  <Picker.Item label="ذكر" value="male" />
                  <Picker.Item label="أنثى" value="female" />
                </Picker>
              </View>

              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="وصف الحالة"
                value={formData.case_description}
                onChangeText={(text) =>
                  setFormData({ ...formData, case_description: text })
                }
                multiline
                numberOfLines={3}
              />

              <TextInput
                style={styles.input}
                placeholder="من (الموقع)"
                value={formData.transfer_from}
                onChangeText={(text) =>
                  setFormData({ ...formData, transfer_from: text })
                }
              />

              <TextInput
                style={styles.input}
                placeholder="إلى (الوجهة)"
                value={formData.transfer_to}
                onChangeText={(text) =>
                  setFormData({ ...formData, transfer_to: text })
                }
              />

              <Text style={styles.formLabel}>الأولوية</Text>
              <View style={styles.radioGroup}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.priority === 'normal' && styles.radioButtonActive,
                  ]}
                  onPress={() => setFormData({ ...formData, priority: 'normal' })}
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.priority === 'normal' && styles.radioTextActive,
                    ]}
                  >
                    عادي
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.priority === 'urgent' && styles.radioButtonActiveRed,
                  ]}
                  onPress={() => setFormData({ ...formData, priority: 'urgent' })}
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.priority === 'urgent' && styles.radioTextActive,
                    ]}
                  >
                    عاجل
                  </Text>
                </TouchableOpacity>
              </View>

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
                  <Text style={styles.submitButtonText}>إضافة الحالة</Text>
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
  list: {
    flex: 1,
    padding: 16,
  },
  caseCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  caseHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  caseInfo: {
    marginLeft: 12,
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'right',
  },
  caseDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'right',
  },
  badges: {
    alignItems: 'flex-end',
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 6,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  caseBody: {
    padding: 16,
  },
  caseDescription: {
    fontSize: 15,
    color: '#1a1a1a',
    marginBottom: 16,
    lineHeight: 22,
    textAlign: 'right',
  },
  transferInfo: {
    marginBottom: 16,
  },
  transferItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  transferLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    marginLeft: 8,
  },
  transferValue: {
    fontSize: 14,
    color: '#1a1a1a',
    marginLeft: 4,
  },
  caseFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  createdBy: {
    fontSize: 13,
    color: '#666',
    textAlign: 'right',
  },
  createdDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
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
  pickerContainer: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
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
    marginBottom: 24,
  },
  radioButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  radioButtonActive: {
    backgroundColor: '#0066cc',
  },
  radioButtonActiveRed: {
    backgroundColor: '#f44336',
  },
  radioText: {
    fontSize: 16,
    color: '#666',
  },
  radioTextActive: {
    color: '#fff',
    fontWeight: 'bold',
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
