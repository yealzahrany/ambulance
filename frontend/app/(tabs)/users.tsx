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

export default function UsersScreen() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    email: '',
    employee_number: '',
    password: '',
    name: '',
    phone: '',
    role: 'driver',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadUsers();
    
    // Auto-refresh every 1 minute (60000ms)
    const intervalId = setInterval(() => {
      loadUsers();
    }, 60000);
    
    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      Alert.alert('خطأ', 'فشل تحميل المستخدمين');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.email || !formData.employee_number || !formData.name) {
      Alert.alert('خطأ', 'الرجاء إدخال جميع الحقول المطلوبة');
      return;
    }

    if (!editingUser && !formData.password) {
      Alert.alert('خطأ', 'الرجاء إدخال كلمة المرور');
      return;
    }

    try {
      setSubmitting(true);
      
      if (editingUser) {
        // Update existing user
        const updateData: any = {
          email: formData.email,
          employee_number: formData.employee_number,
          name: formData.name,
          phone: formData.phone || null,
        };
        
        // Only include password if it's provided
        if (formData.password) {
          updateData.password = formData.password;
        }
        
        await api.put(`/users/${editingUser.id}`, updateData);
        Alert.alert('نجاح', 'تم تحديث المستخدم بنجاح');
      } else {
        // Create new user
        await api.post('/users/create', formData);
        Alert.alert('نجاح', 'تم إضافة المستخدم بنجاح');
      }
      
      setModalVisible(false);
      setEditingUser(null);
      setFormData({
        email: '',
        employee_number: '',
        password: '',
        name: '',
        phone: '',
        role: 'driver',
      });
      loadUsers();
    } catch (error: any) {
      console.error('Error saving user:', error);
      if (error.response?.status === 401) {
        Alert.alert('خطأ', 'انتهت صلاحية الجلسة. الرجاء تسجيل الدخول مرة أخرى');
      } else {
        Alert.alert('خطأ', error.response?.data?.detail || 'فشل حفظ المستخدم');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (user: any) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      employee_number: user.employee_number,
      password: '',
      name: user.name,
      phone: user.phone || '',
      role: user.role,
    });
    setModalVisible(true);
  };

  const handleDelete = (userId: string, name: string) => {
    Alert.alert(
      'حذف مستخدم',
      `هل أنت متأكد من حذف ${name}؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/users/${userId}`);
              Alert.alert('نجاح', 'تم حذف المستخدم');
              loadUsers();
            } catch (error) {
              Alert.alert('خطأ', 'فشل حذف المستخدم');
            }
          },
        },
      ]
    );
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin':
        return 'مدير النظام';
      case 'driver':
        return 'مسعف / سائق';
      case 'case_entry':
        return 'قسم الإحالة';
      case 'nursing':
        return 'قسم التمريض';
      case 'maintenance':
        return 'قسم الصيانة';
      case 'home_care':
        return 'الطب المنزلي';
      case 'viewer':
        return 'حساب متابعة';
      default:
        return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return '#f44336';
      case 'driver':
        return '#0066cc';
      case 'case_entry':
        return '#4caf50';
      case 'nursing':
        return '#9c27b0';
      case 'maintenance':
        return '#ff9800';
      case 'home_care':
        return '#00bcd4';
      case 'viewer':
        return '#607d8b';
      default:
        return '#666';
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
        {users.map((user) => (
          <View key={user.id} style={styles.userCard}>
            <View style={styles.userInfo}>
              <Ionicons name="person-circle" size={50} color={getRoleColor(user.role)} />
              <View style={styles.userDetails}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
                <Text style={styles.employeeNumber}>رقم الموظف: {user.employee_number}</Text>
                <View style={[styles.roleBadge, { backgroundColor: getRoleColor(user.role) }]}>
                  <Text style={styles.roleText}>{getRoleLabel(user.role)}</Text>
                </View>
              </View>
            </View>
            {user.role !== 'admin' && (
              <View style={styles.userActions}>
                <TouchableOpacity
                  style={styles.editIconButton}
                  onPress={() => handleEdit(user)}
                >
                  <Ionicons name="create-outline" size={22} color="#0066cc" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(user.id, user.name)}
                >
                  <Ionicons name="trash-outline" size={22} color="#f44336" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}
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
                  {editingUser ? 'تعديل الموظف' : 'إضافة موظف جديد'}
                </Text>
                <TouchableOpacity onPress={() => {
                  setModalVisible(false);
                  setEditingUser(null);
                  setFormData({
                    email: '',
                    employee_number: '',
                    password: '',
                    name: '',
                    phone: '',
                    role: 'driver',
                  });
                }}>
                  <Ionicons name="close" size={28} color="#666" />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.input}
                placeholder="البريد الإلكتروني *"
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <TextInput
                style={styles.input}
                placeholder="رقم الموظف *"
                value={formData.employee_number}
                onChangeText={(text) => setFormData({ ...formData, employee_number: text })}
              />

              <TextInput
                style={styles.input}
                placeholder={editingUser ? 'كلمة المرور (اختياري للتحديث)' : 'كلمة المرور *'}
                value={formData.password}
                onChangeText={(text) => setFormData({ ...formData, password: text })}
                secureTextEntry
              />

              <TextInput
                style={styles.input}
                placeholder="الاسم الكامل"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
              />

              <TextInput
                style={styles.input}
                placeholder="رقم الهاتف (اختياري)"
                value={formData.phone}
                onChangeText={(text) => setFormData({ ...formData, phone: text })}
                keyboardType="phone-pad"
              />

              <Text style={styles.label}>الدور الوظيفي</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.roleScroll}>
                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    formData.role === 'driver' && { backgroundColor: '#0066cc' },
                  ]}
                  onPress={() => setFormData({ ...formData, role: 'driver' })}
                >
                  <Ionicons
                    name="car-sport"
                    size={24}
                    color={formData.role === 'driver' ? '#fff' : '#666'}
                  />
                  <Text
                    style={[
                      styles.roleButtonText,
                      formData.role === 'driver' && styles.roleButtonTextActive,
                    ]}
                  >
                    مسعف / سائق
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    formData.role === 'case_entry' && { backgroundColor: '#4caf50' },
                  ]}
                  onPress={() => setFormData({ ...formData, role: 'case_entry' })}
                >
                  <Ionicons
                    name="document-text"
                    size={24}
                    color={formData.role === 'case_entry' ? '#fff' : '#666'}
                  />
                  <Text
                    style={[
                      styles.roleButtonText,
                      formData.role === 'case_entry' && styles.roleButtonTextActive,
                    ]}
                  >
                    قسم الإحالة
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    formData.role === 'nursing' && { backgroundColor: '#9c27b0' },
                  ]}
                  onPress={() => setFormData({ ...formData, role: 'nursing' })}
                >
                  <Ionicons
                    name="medkit"
                    size={24}
                    color={formData.role === 'nursing' ? '#fff' : '#666'}
                  />
                  <Text
                    style={[
                      styles.roleButtonText,
                      formData.role === 'nursing' && styles.roleButtonTextActive,
                    ]}
                  >
                    قسم التمريض
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    formData.role === 'maintenance' && { backgroundColor: '#ff9800' },
                  ]}
                  onPress={() => setFormData({ ...formData, role: 'maintenance' })}
                >
                  <Ionicons
                    name="build"
                    size={24}
                    color={formData.role === 'maintenance' ? '#fff' : '#666'}
                  />
                  <Text
                    style={[
                      styles.roleButtonText,
                      formData.role === 'maintenance' && styles.roleButtonTextActive,
                    ]}
                  >
                    قسم الصيانة
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    formData.role === 'home_care' && { backgroundColor: '#00bcd4' },
                  ]}
                  onPress={() => setFormData({ ...formData, role: 'home_care' })}
                >
                  <Ionicons
                    name="home"
                    size={24}
                    color={formData.role === 'home_care' ? '#fff' : '#666'}
                  />
                  <Text
                    style={[
                      styles.roleButtonText,
                      formData.role === 'home_care' && styles.roleButtonTextActive,
                    ]}
                  >
                    الطب المنزلي
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    formData.role === 'viewer' && { backgroundColor: '#607d8b' },
                  ]}
                  onPress={() => setFormData({ ...formData, role: 'viewer' })}
                >
                  <Ionicons
                    name="eye"
                    size={24}
                    color={formData.role === 'viewer' ? '#fff' : '#666'}
                  />
                  <Text
                    style={[
                      styles.roleButtonText,
                      formData.role === 'viewer' && styles.roleButtonTextActive,
                    ]}
                  >
                    حساب متابعة
                  </Text>
                </TouchableOpacity>
              </ScrollView>

              <TouchableOpacity
                style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                onPress={handleCreate}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>إضافة الموظف</Text>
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
  userCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userDetails: {
    marginLeft: 12,
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'right',
  },
  userEmail: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
    textAlign: 'right',
  },
  employeeNumber: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
    textAlign: 'right',
  },
  roleBadge: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  roleText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editIconButton: {
    padding: 8,
    marginLeft: 8,
  },
  deleteButton: {
    padding: 8,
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
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 12,
    textAlign: 'right',
  },
  roleScroll: {
    marginBottom: 24,
  },
  roleButton: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 120,
  },
  roleButtonText: {
    fontSize: 13,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  roleButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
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
