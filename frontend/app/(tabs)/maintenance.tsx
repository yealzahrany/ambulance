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
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../utils/api';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';

export default function MaintenanceScreen() {
  const [reports, setReports] = useState<any[]>([]);
  const [ambulances, setAmbulances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [formData, setFormData] = useState({
    ambulance_id: '',
    issue_description: '',
    maintenance_type: 'routine',
    priority: 'medium',
    images: [] as string[],
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
    requestPermissions();
    
    // Auto-refresh every 1 minute (60000ms)
    const intervalId = setInterval(() => {
      loadData();
    }, 60000);
    
    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
  }, []);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('تنبيه', 'يجب السماح بالوصول إلى الصور لإضافة صور الصيانة');
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [reportsRes, ambulancesRes] = await Promise.all([
        api.get('/maintenance'),
        api.get('/ambulances'),
      ]);
      setReports(reportsRes.data);
      setAmbulances(ambulancesRes.data);
    } catch (error) {
      console.error('Error loading maintenance:', error);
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

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setFormData({
        ...formData,
        images: [...formData.images, base64Image],
      });
    }
  };

  const removeImage = (index: number) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

  const handleSubmit = async () => {
    if (!formData.ambulance_id || !formData.issue_description) {
      Alert.alert('خطأ', 'الرجاء إدخال جميع الحقول المطلوبة');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/maintenance', formData);
      Alert.alert('نجاح', 'تم إضافة تقرير الصيانة بنجاح');
      setModalVisible(false);
      setFormData({
        ambulance_id: '',
        issue_description: '',
        maintenance_type: 'routine',
        priority: 'medium',
        images: [],
      });
      loadData();
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل إضافة تقرير الصيانة');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseMaintenance = (maintenanceId: string, ambulanceNumber: string) => {
    Alert.alert(
      'إغلاق بلاغ الصيانة',
      `هل أنت متأكد من إغلاق بلاغ الصيانة للإسعاف ${ambulanceNumber} وإعادته للخدمة؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'إغلاق وإعادة للخدمة',
          style: 'default',
          onPress: async () => {
            try {
              await api.put(`/maintenance/${maintenanceId}/close`);
              Alert.alert('نجاح', 'تم إغلاق البلاغ وإعادة الإسعاف للخدمة');
              loadData();
            } catch (error) {
              console.error('Error closing maintenance:', error);
              Alert.alert('خطأ', 'فشل إغلاق بلاغ الصيانة');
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
    switch (priority) {
      case 'high':
        return '#f44336';
      case 'medium':
        return '#ff9800';
      case 'low':
        return '#4caf50';
      default:
        return '#666';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'عالية';
      case 'medium':
        return 'متوسطة';
      case 'low':
        return 'منخفضة';
      default:
        return priority;
    }
  };

  const getMaintenanceTypeLabel = (type: string) => {
    switch (type) {
      case 'routine':
        return 'صيانة دورية';
      case 'repair':
        return 'إصلاح';
      case 'emergency':
        return 'طارئ';
      default:
        return type;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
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
        {reports.map((report) => (
          <View key={report.id} style={styles.reportCard}>
            <View style={styles.reportHeader}>
              <View style={styles.reportHeaderLeft}>
                <Ionicons name="build" size={32} color="#ff9800" />
                <View style={styles.reportInfo}>
                  <Text style={styles.ambulanceNumber}>
                    {report.ambulance_number}
                  </Text>
                  <Text style={styles.maintenanceType}>
                    {getMaintenanceTypeLabel(report.maintenance_type)}
                  </Text>
                </View>
              </View>
              <View style={styles.badges}>
                <View
                  style={[
                    styles.priorityBadge,
                    { backgroundColor: getPriorityColor(report.priority) },
                  ]}
                >
                  <Text style={styles.badgeText}>
                    {getPriorityLabel(report.priority)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(report.status) },
                  ]}
                >
                  <Text style={styles.badgeText}>
                    {getStatusLabel(report.status)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.reportBody}>
              <Text style={styles.issueDescription}>
                {report.issue_description}
              </Text>

              {report.images && report.images.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.imagesContainer}
                >
                  {report.images.map((image: string, index: number) => (
                    <Image
                      key={index}
                      source={{ uri: image }}
                      style={styles.reportImage}
                    />
                  ))}
                </ScrollView>
              )}

              <View style={styles.reportFooter}>
                <Text style={styles.reportedBy}>
                  أبلغ عنه: {report.reported_by_name}
                </Text>
                <Text style={styles.reportedDate}>
                  {formatDate(report.reported_date)}
                </Text>
              </View>

              {report.status === 'pending' && (
                <View style={styles.closeButtonContainer}>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => handleCloseMaintenance(report.id, report.ambulance_number)}
                  >
                    <Ionicons name="checkmark-done" size={20} color="#fff" />
                    <Text style={styles.closeButtonText}>إغلاق البلاغ وإعادة للخدمة</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.closeIconButton}
                    onPress={() => handleCloseMaintenance(report.id, report.ambulance_number)}
                  >
                    <Ionicons name="close-circle" size={32} color="#4caf50" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        ))}

        {reports.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="build-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>لا توجد تقارير صيانة</Text>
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
                <Text style={styles.modalTitle}>تقرير صيانة جديد</Text>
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
                  {ambulances.map((ambulance) => (
                    <Picker.Item
                      key={ambulance.id}
                      label={`${ambulance.vehicle_number} - ${ambulance.model}`}
                      value={ambulance.id}
                    />
                  ))}
                </Picker>
              </View>

              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="وصف المشكلة"
                value={formData.issue_description}
                onChangeText={(text) =>
                  setFormData({ ...formData, issue_description: text })
                }
                multiline
                numberOfLines={4}
              />

              <Text style={styles.formLabel}>نوع الصيانة</Text>
              <View style={styles.radioGroup}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.maintenance_type === 'routine' &&
                      styles.radioButtonActive,
                  ]}
                  onPress={() =>
                    setFormData({ ...formData, maintenance_type: 'routine' })
                  }
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.maintenance_type === 'routine' &&
                        styles.radioTextActive,
                    ]}
                  >
                    دورية
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.maintenance_type === 'repair' &&
                      styles.radioButtonActive,
                  ]}
                  onPress={() =>
                    setFormData({ ...formData, maintenance_type: 'repair' })
                  }
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.maintenance_type === 'repair' &&
                        styles.radioTextActive,
                    ]}
                  >
                    إصلاح
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.maintenance_type === 'emergency' &&
                      styles.radioButtonActive,
                  ]}
                  onPress={() =>
                    setFormData({ ...formData, maintenance_type: 'emergency' })
                  }
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.maintenance_type === 'emergency' &&
                        styles.radioTextActive,
                    ]}
                  >
                    طارئ
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.formLabel}>الأولوية</Text>
              <View style={styles.radioGroup}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.priority === 'low' && styles.radioButtonActive,
                  ]}
                  onPress={() =>
                    setFormData({ ...formData, priority: 'low' })
                  }
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.priority === 'low' && styles.radioTextActive,
                    ]}
                  >
                    منخفضة
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.priority === 'medium' && styles.radioButtonActive,
                  ]}
                  onPress={() =>
                    setFormData({ ...formData, priority: 'medium' })
                  }
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.priority === 'medium' && styles.radioTextActive,
                    ]}
                  >
                    متوسطة
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.priority === 'high' && styles.radioButtonActive,
                  ]}
                  onPress={() =>
                    setFormData({ ...formData, priority: 'high' })
                  }
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.priority === 'high' && styles.radioTextActive,
                    ]}
                  >
                    عالية
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.formLabel}>الصور (اختياري)</Text>
              <TouchableOpacity style={styles.addImageButton} onPress={pickImage}>
                <Ionicons name="camera" size={24} color="#0066cc" />
                <Text style={styles.addImageText}>إضافة صورة</Text>
              </TouchableOpacity>

              {formData.images.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.selectedImagesContainer}
                >
                  {formData.images.map((image, index) => (
                    <View key={index} style={styles.selectedImageWrapper}>
                      <Image source={{ uri: image }} style={styles.selectedImage} />
                      <TouchableOpacity
                        style={styles.removeImageButton}
                        onPress={() => removeImage(index)}
                      >
                        <Ionicons name="close-circle" size={24} color="#f44336" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              )}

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
                  <Text style={styles.submitButtonText}>إضافة التقرير</Text>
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
  reportCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  reportHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  reportInfo: {
    marginLeft: 12,
    flex: 1,
  },
  ambulanceNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'right',
  },
  maintenanceType: {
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
  reportBody: {
    padding: 16,
  },
  issueDescription: {
    fontSize: 15,
    color: '#1a1a1a',
    marginBottom: 12,
    lineHeight: 22,
    textAlign: 'right',
  },
  imagesContainer: {
    marginVertical: 12,
  },
  reportImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    marginRight: 8,
  },
  reportFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  reportedBy: {
    fontSize: 13,
    color: '#666',
    textAlign: 'right',
  },
  reportedDate: {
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
  addImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  addImageText: {
    fontSize: 16,
    color: '#0066cc',
    marginLeft: 8,
    fontWeight: '500',
  },
  selectedImagesContainer: {
    marginBottom: 16,
  },
  selectedImageWrapper: {
    marginRight: 12,
    position: 'relative',
  },
  selectedImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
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
  closeButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  closeButton: {
    flex: 1,
    backgroundColor: '#4caf50',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  closeIconButton: {
    padding: 4,
  },
});
