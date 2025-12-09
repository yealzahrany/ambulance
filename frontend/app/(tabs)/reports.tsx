import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import api from '../../utils/api';

export default function ReportsScreen() {
  const [ambulances, setAmbulances] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAmbulance, setSelectedAmbulance] = useState('');
  
  // Date states
  const [dateFrom, setDateFrom] = useState(new Date());
  const [dateTo, setDateTo] = useState(new Date());
  const [showDateFromPicker, setShowDateFromPicker] = useState(false);
  const [showDateToPicker, setShowDateToPicker] = useState(false);
  
  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalData, setModalData] = useState<any[]>([]);
  const [modalType, setModalType] = useState('');

  useEffect(() => {
    loadAmbulances();
  }, []);

  const loadAmbulances = async () => {
    try {
      const response = await api.get('/ambulances');
      setAmbulances(response.data);
    } catch (error) {
      console.error('Error loading ambulances:', error);
    }
  };

  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  const onDateFromChange = (event: any, selectedDate?: Date) => {
    setShowDateFromPicker(false);
    if (selectedDate) {
      setDateFrom(selectedDate);
    }
  };

  const onDateToChange = (event: any, selectedDate?: Date) => {
    setShowDateToPicker(false);
    if (selectedDate) {
      setDateTo(selectedDate);
    }
  };

  const viewReport = async (reportType: string) => {
    try {
      setLoading(true);
      let data: any[] = [];
      let title = '';

      switch (reportType) {
        case 'daily-checks':
          if (!selectedAmbulance) {
            Alert.alert('خطأ', 'الرجاء اختيار الإسعاف');
            setLoading(false);
            return;
          }
          // For now, fetch all daily checks (we can add filtering later on backend)
          const checksResponse = await api.get('/daily-checks/today');
          data = checksResponse.data || [];
          title = 'تقرير التشييك اليومي';
          setModalType('daily-checks');
          break;
        case 'trips':
          const tripsResponse = await api.get('/trips/all');
          data = tripsResponse.data || [];
          title = 'تقرير الرحلات';
          setModalType('trips');
          break;
        case 'maintenance':
          const maintenanceResponse = await api.get('/maintenance');
          data = maintenanceResponse.data || [];
          title = 'تقرير الصيانة';
          setModalType('maintenance');
          break;
      }

      setModalData(data);
      setModalTitle(title);
      setModalVisible(true);
    } catch (error: any) {
      console.error('Error loading report data:', error);
      Alert.alert('خطأ', 'فشل تحميل بيانات التقرير');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async (reportType: string) => {
    try {
      setLoading(true);
      let url = '';
      let filename = '';
      const dateFromStr = formatDate(dateFrom);
      const dateToStr = formatDate(dateTo);

      switch (reportType) {
        case 'daily-checks':
          if (!selectedAmbulance) {
            Alert.alert('خطأ', 'الرجاء اختيار الإسعاف');
            setLoading(false);
            return;
          }
          url = `/reports/daily-checks?ambulance_id=${selectedAmbulance}&date_from=${dateFromStr}&date_to=${dateToStr}`;
          filename = `daily_checks_${dateFromStr}_to_${dateToStr}.pdf`;
          break;
        case 'trips':
          url = `/reports/trips?date_from=${dateFromStr}&date_to=${dateToStr}`;
          filename = `trips_${dateFromStr}_to_${dateToStr}.pdf`;
          break;
        case 'maintenance':
          url = `/reports/maintenance?date_from=${dateFromStr}&date_to=${dateToStr}`;
          filename = `maintenance_${dateFromStr}_to_${dateToStr}.pdf`;
          break;
      }

      // Open in new window/tab for preview and print
      if (Platform.OS === 'web') {
        const fullUrl = `${api.defaults.baseURL}${url}`;
        const token = await api.defaults.headers.common['Authorization'];
        
        // Create a link to open PDF in new tab
        const link = document.createElement('a');
        link.href = fullUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.click();
        
        Alert.alert('نجاح', 'تم فتح التقرير في نافذة جديدة. يمكنك طباعته من هناك.');
      } else {
        // For mobile - use WebView or external browser
        const fullUrl = `${api.defaults.baseURL}${url}`;
        Alert.alert(
          'فتح التقرير',
          'سيتم فتح التقرير في المتصفح',
          [
            { text: 'إلغاء', style: 'cancel' },
            {
              text: 'فتح',
              onPress: () => {
                // Use Linking to open in browser
                const { Linking } = require('react-native');
                Linking.openURL(fullUrl);
              },
            },
          ]
        );
      }
    } catch (error: any) {
      console.error('Error downloading report:', error);
      Alert.alert('خطأ', 'فشل تحميل التقرير');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="document-text" size={40} color="#0066cc" />
        <Text style={styles.title}>التقارير</Text>
        <Text style={styles.subtitle}>طباعة وتصدير التقارير</Text>
      </View>

      {/* Date Range Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الفترة الزمنية</Text>
        
        <View style={styles.dateRow}>
          <View style={styles.dateContainer}>
            <Text style={styles.dateLabel}>من</Text>
            <TouchableOpacity 
              style={styles.dateInput}
              onPress={() => setShowDateFromPicker(true)}
            >
              <Ionicons name="calendar-outline" size={20} color="#0066cc" style={{marginLeft: 8}} />
              <Text style={styles.dateText}>{formatDate(dateFrom)}</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.dateContainer}>
            <Text style={styles.dateLabel}>إلى</Text>
            <TouchableOpacity 
              style={styles.dateInput}
              onPress={() => setShowDateToPicker(true)}
            >
              <Ionicons name="calendar-outline" size={20} color="#0066cc" style={{marginLeft: 8}} />
              <Text style={styles.dateText}>{formatDate(dateTo)}</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {showDateFromPicker && (
          <DateTimePicker
            value={dateFrom}
            mode="date"
            display="default"
            onChange={onDateFromChange}
            maximumDate={new Date()}
          />
        )}
        
        {showDateToPicker && (
          <DateTimePicker
            value={dateTo}
            mode="date"
            display="default"
            onChange={onDateToChange}
            maximumDate={new Date()}
          />
        )}
        
        <Text style={styles.hint}>* اضغط على التاريخ لتغييره</Text>
      </View>

      {/* Daily Check Report */}
      <View style={styles.reportCard}>
        <View style={styles.reportHeader}>
          <Ionicons name="checkmark-circle" size={32} color="#4caf50" />
          <View style={styles.reportInfo}>
            <Text style={styles.reportTitle}>تقرير التشييك اليومي</Text>
            <Text style={styles.reportDescription}>
              تشييك السائق والتمريض لكل إسعاف
            </Text>
          </View>
        </View>

        <View style={styles.ambulancePicker}>
          <Text style={styles.pickerLabel}>اختر الإسعاف *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedAmbulance}
              onValueChange={(itemValue) => setSelectedAmbulance(itemValue)}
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
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.viewButton, loading && styles.buttonDisabled]}
            onPress={() => viewReport('daily-checks')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="eye" size={20} color="#fff" />
                <Text style={styles.buttonText}>عرض البيانات</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.downloadButton, loading && styles.buttonDisabled]}
            onPress={() => downloadReport('daily-checks')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="download" size={20} color="#fff" />
                <Text style={styles.buttonText}>تحميل PDF</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Trips Report */}
      <View style={styles.reportCard}>
        <View style={styles.reportHeader}>
          <Ionicons name="navigate" size={32} color="#9c27b0" />
          <View style={styles.reportInfo}>
            <Text style={styles.reportTitle}>تقرير الرحلات</Text>
            <Text style={styles.reportDescription}>
              جميع الرحلات مع السائق والوجهة والبيانات
            </Text>
          </View>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.viewButton, loading && styles.buttonDisabled]}
            onPress={() => viewReport('trips')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="eye" size={20} color="#fff" />
                <Text style={styles.buttonText}>عرض البيانات</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.downloadButton, loading && styles.buttonDisabled]}
            onPress={() => downloadReport('trips')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="download" size={20} color="#fff" />
                <Text style={styles.buttonText}>تحميل PDF</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Maintenance Report */}
      <View style={styles.reportCard}>
        <View style={styles.reportHeader}>
          <Ionicons name="build" size={32} color="#ff9800" />
          <View style={styles.reportInfo}>
            <Text style={styles.reportTitle}>تقرير الصيانة</Text>
            <Text style={styles.reportDescription}>
              جميع بلاغات الصيانة والحالة
            </Text>
          </View>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.viewButton, loading && styles.buttonDisabled]}
            onPress={() => viewReport('maintenance')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="eye" size={20} color="#fff" />
                <Text style={styles.buttonText}>عرض البيانات</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.downloadButton, loading && styles.buttonDisabled]}
            onPress={() => downloadReport('maintenance')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="download" size={20} color="#fff" />
                <Text style={styles.buttonText}>تحميل PDF</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Data Preview Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{modalTitle}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {modalData.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="document-text-outline" size={64} color="#ccc" />
                  <Text style={styles.emptyStateText}>لا توجد بيانات متاحة</Text>
                </View>
              ) : (
                <FlatList
                  data={modalData}
                  keyExtractor={(item, index) => index.toString()}
                  renderItem={({ item }) => {
                    if (modalType === 'daily-checks') {
                      return (
                        <View style={styles.dataCard}>
                          <Text style={styles.dataTitle}>
                            {item.check_type === 'driver' ? 'تشييك السائق' : 'تشييك التمريض'}
                          </Text>
                          <Text style={styles.dataText}>التاريخ: {item.check_date || 'غير محدد'}</Text>
                          <Text style={styles.dataText}>الإسعاف: {item.ambulance_id || 'غير محدد'}</Text>
                        </View>
                      );
                    } else if (modalType === 'trips') {
                      return (
                        <View style={styles.dataCard}>
                          <Text style={styles.dataTitle}>رحلة #{item.id}</Text>
                          <Text style={styles.dataText}>الحالة: {item.status || 'غير محدد'}</Text>
                          <Text style={styles.dataText}>الوجهة: {item.destination || 'غير محدد'}</Text>
                          <Text style={styles.dataText}>الإسعاف: {item.ambulance_id || 'غير محدد'}</Text>
                        </View>
                      );
                    } else if (modalType === 'maintenance') {
                      return (
                        <View style={styles.dataCard}>
                          <Text style={styles.dataTitle}>بلاغ صيانة</Text>
                          <Text style={styles.dataText}>المشكلة: {item.issue || 'غير محدد'}</Text>
                          <Text style={styles.dataText}>الحالة: {item.status || 'غير محدد'}</Text>
                          <Text style={styles.dataText}>الإسعاف: {item.ambulance_id || 'غير محدد'}</Text>
                        </View>
                      );
                    }
                    return null;
                  }}
                />
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalCloseButtonText}>إغلاق</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16,
    textAlign: 'right',
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  dateContainer: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
    textAlign: 'right',
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  dateText: {
    fontSize: 14,
    color: '#1a1a1a',
    textAlign: 'right',
    flex: 1,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    textAlign: 'right',
  },
  reportCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  reportInfo: {
    flex: 1,
    marginLeft: 12,
    alignItems: 'flex-end',
  },
  reportTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'right',
  },
  reportDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'right',
  },
  ambulancePicker: {
    marginBottom: 16,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
    textAlign: 'right',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    backgroundColor: '#fff',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  viewButton: {
    flex: 1,
    backgroundColor: '#4caf50',
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadButton: {
    flex: 1,
    backgroundColor: '#0066cc',
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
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
    padding: 16,
    maxHeight: 400,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
  },
  dataCard: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#0066cc',
  },
  dataTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
    textAlign: 'right',
  },
  dataText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    textAlign: 'right',
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  modalCloseButton: {
    backgroundColor: '#666',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
