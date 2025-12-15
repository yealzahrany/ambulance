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
import { useAuth } from '../../contexts/AuthContext';

export default function CasesScreen() {
  const { user } = useAuth();
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCase, setEditingCase] = useState<any>(null);
  const [formData, setFormData] = useState({
    referral_number: '',
    patient_name: '',
    age: '',
    gender: 'male',
    department: '',
    case_description: '',
    transfer_from: '',
    transfer_to: 'مستشفى المخواه العام',
    referral_type: 'emergency',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadCases();
    
    // Auto-refresh every 1 minute (60000ms)
    const intervalId = setInterval(() => {
      loadCases();
    }, 60000);
    
    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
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
      !formData.referral_number ||
      !formData.patient_name ||
      !formData.age ||
      !formData.department ||
      !formData.case_description ||
      !formData.transfer_from ||
      !formData.transfer_to
    ) {
      Alert.alert('خطأ', 'الرجاء إدخال جميع الحقول المطلوبة');
      return;
    }

    try {
      setSubmitting(true);
      
      if (editingCase) {
        // Update existing case
        await api.put(`/cases/${editingCase.id}`, {
          referral_number: formData.referral_number,
          patient_name: formData.patient_name,
          age: parseInt(formData.age),
          gender: formData.gender,
          department: formData.department,
          case_description: formData.case_description,
          transfer_from: formData.transfer_from,
          transfer_to: formData.transfer_to,
          referral_type: formData.referral_type,
          priority: formData.referral_type === 'life_saving' ? 'urgent' : 'normal',
        });
        Alert.alert('نجاح', 'تم تحديث الحالة بنجاح');
      } else {
        // Create new case
        await api.post('/cases', {
          ...formData,
          age: parseInt(formData.age),
          priority: formData.referral_type === 'life_saving' ? 'urgent' : 'normal',
        });
        Alert.alert('نجاح', 'تم إضافة الحالة بنجاح');
      }
      
      setModalVisible(false);
      setEditingCase(null);
      setFormData({
        referral_number: '',
        patient_name: '',
        age: '',
        gender: 'male',
        department: '',
        case_description: '',
        transfer_from: '',
        transfer_to: 'مستشفى المخواه العام',
        referral_type: 'emergency',
      });
      loadCases();
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل حفظ الحالة');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (caseItem: any) => {
    setEditingCase(caseItem);
    setFormData({
      referral_number: caseItem.referral_number,
      patient_name: caseItem.patient_name,
      age: caseItem.age.toString(),
      gender: caseItem.gender,
      department: caseItem.department,
      case_description: caseItem.case_description,
      transfer_from: caseItem.transfer_from,
      transfer_to: caseItem.transfer_to,
      referral_type: caseItem.referral_type,
    });
    setModalVisible(true);
  };

  const handleDelete = (caseId: string, referralNumber: string) => {
    Alert.alert(
      'حذف الحالة',
      `هل أنت متأكد من حذف الحالة رقم ${referralNumber}؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/cases/${caseId}`);
              Alert.alert('نجاح', 'تم حذف الحالة بنجاح');
              loadCases();
            } catch (error) {
              Alert.alert('خطأ', 'فشل حذف الحالة');
            }
          },
        },
      ]
    );
  };

  const handleApprove = async (caseId: string) => {
    try {
      await api.put(`/cases/${caseId}/approve`);
      Alert.alert('نجاح', 'تم قبول الحالة');
      loadCases();
    } catch (error) {
      Alert.alert('خطأ', 'فشل قبول الحالة');
    }
  };

  const handleReject = async (caseId: string) => {
    Alert.alert(
      'رفض الحالة',
      'هل أنت متأكد من رفض هذه الحالة؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'رفض',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.put(`/cases/${caseId}/reject`);
              Alert.alert('تم', 'تم رفض الحالة');
              loadCases();
            } catch (error) {
              Alert.alert('خطأ', 'فشل رفض الحالة');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#ff9800';
      case 'approved':
        return '#4caf50';
      case 'rejected':
        return '#f44336';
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
      case 'approved':
        return 'مقبول';
      case 'rejected':
        return 'مرفوض';
      case 'in_progress':
        return 'قيد التنفيذ';
      case 'completed':
        return 'مكتمل';
      default:
        return status;
    }
  };

  const getReferralTypeLabel = (type: string) => {
    return type === 'life_saving' ? 'إنقاذ حياة' : 'طارئة';
  };

  const getReferralTypeColor = (type: string) => {
    return type === 'life_saving' ? '#f44336' : '#ff9800';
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

  const canApproveReject = user?.role === 'admin' || user?.role === 'case_entry' || user?.role === 'nursing';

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
                  <Text style={styles.referralNumber}>#{caseItem.referral_number}</Text>
                  <Text style={styles.patientName}>{caseItem.patient_name}</Text>
                  <Text style={styles.caseDetails}>
                    {caseItem.age} سنة - {caseItem.gender === 'male' ? 'ذكر' : 'أنثى'}
                  </Text>
                  <Text style={styles.department}>القسم: {caseItem.department}</Text>
                </View>
              </View>
              <View style={styles.badges}>
                <View
                  style={[
                    styles.typeBadge,
                    { backgroundColor: getReferralTypeColor(caseItem.referral_type) },
                  ]}
                >
                  <Text style={styles.badgeText}>
                    {getReferralTypeLabel(caseItem.referral_type)}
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
                  <Ionicons name="location" size={18} color="#0066cc" />
                  <Text style={styles.transferLabel}>إلى:</Text>
                  <Text style={styles.transferValue}>{caseItem.transfer_to}</Text>
                </View>
              </View>

              {caseItem.status === 'pending' && canApproveReject && (
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={styles.approveButton}
                    onPress={() => handleApprove(caseItem.id)}
                  >
                    <Ionicons name="checkmark-circle" size={20} color="#fff" />
                    <Text style={styles.actionButtonText}>قبول</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.rejectButton}
                    onPress={() => handleReject(caseItem.id)}
                  >
                    <Ionicons name="close-circle" size={20} color="#fff" />
                    <Text style={styles.actionButtonText}>رفض</Text>
                  </TouchableOpacity>
                </View>
              )}

              {(user?.role === 'admin' || caseItem.created_by === user?.id) && (
                <View style={styles.editDeleteButtons}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => handleEdit(caseItem)}
                  >
                    <Ionicons name="create-outline" size={20} color="#0066cc" />
                    <Text style={styles.editButtonText}>تعديل</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteIconButton}
                    onPress={() => handleDelete(caseItem.id, caseItem.referral_number)}
                  >
                    <Ionicons name="trash-outline" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              )}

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
                <Text style={styles.modalTitle}>
                  {editingCase ? 'تعديل الحالة' : 'إضافة حالة جديدة'}
                </Text>
                <TouchableOpacity onPress={() => {
                  setModalVisible(false);
                  setEditingCase(null);
                  setFormData({
                    referral_number: '',
                    patient_name: '',
                    age: '',
                    gender: 'male',
                    department: '',
                    case_description: '',
                    transfer_from: '',
                    transfer_to: 'مستشفى المخواه العام',
                    referral_type: 'emergency',
                  });
                }}>
                  <Ionicons name="close" size={28} color="#666" />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.input}
                placeholder="رقم الإحالة *"
                value={formData.referral_number}
                onChangeText={(text) =>
                  setFormData({ ...formData, referral_number: text })
                }
              />

              <TextInput
                style={styles.input}
                placeholder="اسم المريض *"
                value={formData.patient_name}
                onChangeText={(text) =>
                  setFormData({ ...formData, patient_name: text })
                }
              />

              <TextInput
                style={styles.input}
                placeholder="العمر *"
                value={formData.age}
                onChangeText={(text) => setFormData({ ...formData, age: text })}
                keyboardType="number-pad"
              />

              <TextInput
                style={styles.input}
                placeholder="القسم *"
                value={formData.department}
                onChangeText={(text) =>
                  setFormData({ ...formData, department: text })
                }
              />

              <Text style={styles.formLabel}>الجنس *</Text>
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
                placeholder="وصف الحالة *"
                value={formData.case_description}
                onChangeText={(text) =>
                  setFormData({ ...formData, case_description: text })
                }
                multiline
                numberOfLines={3}
              />

              <TextInput
                style={styles.input}
                placeholder="من (الموقع) *"
                value={formData.transfer_from}
                onChangeText={(text) =>
                  setFormData({ ...formData, transfer_from: text })
                }
              />

              <Text style={styles.formLabel}>إلى (المستشفى المستقبِل) *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.transfer_to}
                  onValueChange={(itemValue) =>
                    setFormData({ ...formData, transfer_to: itemValue })
                  }
                  style={styles.picker}
                >
                  <Picker.Item label="مستشفى المخواه العام" value="مستشفى المخواه العام" />
                  <Picker.Item label="مستشفى الملك فهد بالباحة" value="مستشفى الملك فهد بالباحة" />
                  <Picker.Item label="مستشفى الأمير مشاري بن سعود ببلجرشي" value="مستشفى الأمير مشاري بن سعود ببلجرشي" />
                </Picker>
              </View>

              <Text style={styles.formLabel}>نوع الإحالة *</Text>
              <View style={styles.radioGroup}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.referral_type === 'life_saving' && styles.radioButtonActiveRed,
                  ]}
                  onPress={() => setFormData({ ...formData, referral_type: 'life_saving' })}
                >
                  <Ionicons
                    name="heart"
                    size={20}
                    color={formData.referral_type === 'life_saving' ? '#fff' : '#666'}
                  />
                  <Text
                    style={[
                      styles.radioText,
                      formData.referral_type === 'life_saving' && styles.radioTextActive,
                    ]}
                  >
                    إنقاذ حياة
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.referral_type === 'emergency' && styles.radioButtonActive,
                  ]}
                  onPress={() => setFormData({ ...formData, referral_type: 'emergency' })}
                >
                  <Ionicons
                    name="warning"
                    size={20}
                    color={formData.referral_type === 'emergency' ? '#fff' : '#666'}
                  />
                  <Text
                    style={[
                      styles.radioText,
                      formData.referral_type === 'emergency' && styles.radioTextActive,
                    ]}
                  >
                    طارئة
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
    alignItems: 'flex-start',
    flex: 1,
  },
  caseInfo: {
    marginLeft: 12,
    flex: 1,
  },
  referralNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0066cc',
    textAlign: 'right',
    marginBottom: 4,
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
  department: {
    fontSize: 13,
    color: '#0066cc',
    marginTop: 4,
    textAlign: 'right',
  },
  badges: {
    alignItems: 'flex-end',
  },
  typeBadge: {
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
    justifyContent: 'flex-end',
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
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  approveButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#4caf50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#f44336',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 6,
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
    maxHeight: '95%',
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
    marginBottom: 24,
  },
  radioButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonActive: {
    backgroundColor: '#ff9800',
  },
  radioButtonActiveRed: {
    backgroundColor: '#f44336',
  },
  radioText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 8,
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
  editDeleteButtons: {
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
  editButtonText: {
    color: '#0066cc',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  deleteIconButton: {
    padding: 8,
  },
});
