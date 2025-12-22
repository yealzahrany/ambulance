import { I18n } from 'i18n-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const i18n = new I18n({
  en: {
    // Auth & Login
    login: {
      title: 'Medical Transport Management System',
      subtitle: 'Ministry of Health - Makkah',
      email: 'Email or Employee Number',
      password: 'Password',
      loginButton: 'Login',
      loggingIn: 'Logging in...',
      error: 'Login failed',
      selectLanguage: 'Select Language',
    },
    
    // Common
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      close: 'Close',
      confirm: 'Confirm',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      optional: 'Optional',
      required: 'Required',
      search: 'Search',
      filter: 'Filter',
      refresh: 'Refresh',
      back: 'Back',
      next: 'Next',
      submit: 'Submit',
      select: 'Select',
      download: 'Download',
      view: 'View',
      notes: 'Notes',
    },
    
    // Dashboard
    dashboard: {
      welcome: 'Welcome',
      totalAmbulances: 'Total Ambulances',
      activeAmbulances: 'Active Ambulances',
      drivers: 'Drivers',
      activeTrips: 'Active Trips',
      pendingCases: 'Pending Cases',
      pendingMaintenance: 'Pending Maintenance',
    },
    
    // Users
    users: {
      title: 'Users',
      addUser: 'Add New User',
      editUser: 'Edit User',
      email: 'Email',
      employeeNumber: 'Employee Number',
      name: 'Full Name',
      phone: 'Phone Number',
      password: 'Password',
      role: 'Role',
      admin: 'System Manager',
      manager: 'System Manager',
      driver: 'Paramedic / Driver',
      caseEntry: 'Referral Department',
      nursing: 'Nursing Department',
      maintenance: 'Maintenance Department',
      viewer: 'Viewer Account',
      homeCare: 'Home Care',
      deleteConfirm: 'Are you sure you want to delete this user?',
      userDeleted: 'User deleted successfully',
      userCreated: 'User added successfully',
      userUpdated: 'User updated successfully',
    },
    
    // Ambulances
    ambulances: {
      title: 'Ambulances',
      addAmbulance: 'Add New Ambulance',
      editAmbulance: 'Edit Ambulance',
      vehicleNumber: 'Vehicle Number',
      model: 'Model',
      year: 'Year',
      status: 'Status',
      active: 'Active',
      maintenance: 'Under Maintenance',
      outOfService: 'Out of Service',
      assignedDriver: 'Assigned Driver',
      noDriver: 'No Driver',
      deleteConfirm: 'Are you sure you want to delete this ambulance?',
    },
    
    // Cases
    cases: {
      title: 'Cases',
      addCase: 'Add New Case',
      editCase: 'Edit Case',
      referralNumber: 'Referral Number',
      patientName: 'Patient Name',
      age: 'Age',
      gender: 'Gender',
      male: 'Male',
      female: 'Female',
      caseDescription: 'Case Description',
      pickupLocation: 'Pickup Location',
      destination: 'Destination',
      status: 'Status',
      pending: 'Pending',
      approved: 'Approved',
      inProgress: 'In Progress',
      completed: 'Completed',
      cancelled: 'Cancelled',
      medicalCondition: 'Medical Condition',
    },
    
    // Trips
    trips: {
      title: 'Trips',
      startTrip: 'Start New Trip',
      endTrip: 'End Trip',
      activeTrip: 'Active Trip',
      selectAmbulance: 'Select Ambulance',
      selectCase: 'Select Associated Case',
      destination: 'Destination',
      notes: 'Notes',
      departureTime: 'Departure Time',
      arrivalTime: 'Arrival Time',
      inProgress: 'In Progress',
      completed: 'Completed',
      tripStarted: 'Trip started successfully',
      tripEnded: 'Trip ended successfully',
    },
    
    // Daily Check
    dailyCheck: {
      title: 'Daily Check',
      driverCheck: 'Driver Check',
      nursingCheck: 'Nursing Check',
      selectAmbulance: 'Select Ambulance',
      fuelLevel: 'Fuel Level',
      exteriorCondition: 'Exterior Condition',
      tireCondition: 'Tire Condition',
      cabinCleanliness: 'Cabin Cleanliness',
      lightsAndSirens: 'Lights & Sirens',
      medicalEquipment: 'Medical Equipment',
      oxygenLevel: 'Oxygen Level',
      full: 'Full',
      half: 'Half',
      quarter: 'Quarter',
      low: 'Low',
      excellent: 'Excellent',
      good: 'Good',
      needsAttention: 'Needs Attention',
      complete: 'Complete',
      incomplete: 'Incomplete',
      checkSubmitted: 'Check submitted successfully',
      alreadyChecked: 'Already checked today',
    },
    
    // Maintenance
    maintenance: {
      title: 'Maintenance',
      reportIssue: 'Report Issue',
      issueDescription: 'Issue Description',
      selectAmbulance: 'Select Ambulance',
      reportedBy: 'Reported By',
      reportedDate: 'Reported Date',
      status: 'Status',
      pending: 'Pending',
      completed: 'Completed',
      closeReport: 'Close Report',
      issueReported: 'Issue reported successfully',
      reportClosed: 'Report closed successfully',
    },
    
    // Reports
    reports: {
      title: 'Reports',
      dailyChecks: 'Daily Checks Report',
      trips: 'Trips Report',
      maintenance: 'Maintenance Report',
      dateFrom: 'From',
      dateTo: 'To',
      selectDate: 'Select Date',
      selectAmbulance: 'Select Ambulance',
      viewData: 'View Data',
      downloadPDF: 'Download PDF',
      noData: 'No data available',
    },
    
    // Profile
    profile: {
      title: 'Profile',
      myProfile: 'My Profile',
      logout: 'Logout',
      logoutConfirm: 'Are you sure you want to logout?',
      sessionExpired: 'Session expired. Please login again',
    },
    
    // Home Care
    homeCare: {
      title: 'Home Care',
      addCase: 'Add New Case',
      medicalRecordNumber: 'Medical Record Number',
      patientName: 'Patient Name',
      age: 'Age',
      department: 'Department',
      homeAddress: 'Home Address',
      caseCreated: 'Case created successfully',
    },
  },
  
  ar: {
    // Auth & Login
    login: {
      title: 'نظام إدارة النقل الطبي',
      subtitle: 'وزارة الصحة - مكة المكرمة',
      email: 'البريد الإلكتروني أو رقم الموظف',
      password: 'كلمة المرور',
      loginButton: 'تسجيل الدخول',
      loggingIn: 'جاري تسجيل الدخول...',
      error: 'فشل تسجيل الدخول',
      selectLanguage: 'اختر اللغة',
    },
    
    // Common
    common: {
      save: 'حفظ',
      cancel: 'إلغاء',
      delete: 'حذف',
      edit: 'تعديل',
      add: 'إضافة',
      close: 'إغلاق',
      confirm: 'تأكيد',
      loading: 'جاري التحميل...',
      error: 'خطأ',
      success: 'نجاح',
      optional: 'اختياري',
      required: 'مطلوب',
      search: 'بحث',
      filter: 'تصفية',
      refresh: 'تحديث',
      back: 'رجوع',
      next: 'التالي',
      submit: 'إرسال',
      select: 'اختر',
      download: 'تحميل',
      view: 'عرض',
      notes: 'ملاحظات',
    },
    
    // Dashboard
    dashboard: {
      welcome: 'مرحباً',
      totalAmbulances: 'إجمالي الإسعافات',
      activeAmbulances: 'الإسعافات النشطة',
      drivers: 'السائقين',
      activeTrips: 'الرحلات النشطة',
      pendingCases: 'الإحالات المعلقة',
      pendingMaintenance: 'الصيانة المعلقة',
    },
    
    // Users
    users: {
      title: 'المستخدمين',
      addUser: 'إضافة موظف جديد',
      editUser: 'تعديل الموظف',
      email: 'البريد الإلكتروني',
      employeeNumber: 'رقم الموظف',
      name: 'الاسم الكامل',
      phone: 'رقم الهاتف',
      password: 'كلمة المرور',
      role: 'الدور الوظيفي',
      admin: 'مدير النظام',
      manager: 'مدير النظام',
      driver: 'مسعف / سائق',
      caseEntry: 'قسم الإحالة',
      nursing: 'قسم التمريض',
      maintenance: 'قسم الصيانة',
      viewer: 'حساب متابعة',
      homeCare: 'الطب المنزلي',
      deleteConfirm: 'هل أنت متأكد من حذف هذا المستخدم؟',
      userDeleted: 'تم حذف المستخدم بنجاح',
      userCreated: 'تم إضافة المستخدم بنجاح',
      userUpdated: 'تم تحديث المستخدم بنجاح',
    },
    
    // Ambulances
    ambulances: {
      title: 'الإسعافات',
      addAmbulance: 'إضافة إسعاف جديد',
      editAmbulance: 'تعديل الإسعاف',
      vehicleNumber: 'رقم المركبة',
      model: 'الموديل',
      year: 'السنة',
      status: 'الحالة',
      active: 'نشط',
      maintenance: 'تحت الصيانة',
      outOfService: 'خارج الخدمة',
      assignedDriver: 'السائق المخصص',
      noDriver: 'لا يوجد سائق',
      deleteConfirm: 'هل أنت متأكد من حذف هذا الإسعاف؟',
    },
    
    // Cases
    cases: {
      title: 'الحالات',
      addCase: 'إضافة حالة جديدة',
      editCase: 'تعديل الحالة',
      referralNumber: 'رقم الإحالة',
      patientName: 'اسم المريض',
      age: 'العمر',
      gender: 'الجنس',
      male: 'ذكر',
      female: 'أنثى',
      caseDescription: 'وصف الحالة',
      pickupLocation: 'موقع الاستلام',
      destination: 'الوجهة',
      status: 'الحالة',
      pending: 'معلق',
      approved: 'مقبول',
      inProgress: 'جاري',
      completed: 'مكتمل',
      cancelled: 'ملغي',
      medicalCondition: 'الحالة الصحية',
    },
    
    // Trips
    trips: {
      title: 'الرحلات',
      startTrip: 'بدء رحلة جديدة',
      endTrip: 'إنهاء الرحلة',
      activeTrip: 'رحلة نشطة',
      selectAmbulance: 'اختر الإسعاف',
      selectCase: 'اختر الحالة المرتبطة',
      destination: 'الوجهة',
      notes: 'ملاحظات',
      departureTime: 'وقت المغادرة',
      arrivalTime: 'وقت الوصول',
      inProgress: 'جارية',
      completed: 'مكتملة',
      tripStarted: 'تم بدء الرحلة بنجاح',
      tripEnded: 'تم إنهاء الرحلة بنجاح',
    },
    
    // Daily Check
    dailyCheck: {
      title: 'التشييك اليومي',
      driverCheck: 'تشييك السائق',
      nursingCheck: 'تشييك التمريض',
      selectAmbulance: 'اختر الإسعاف',
      fuelLevel: 'مستوى الوقود',
      exteriorCondition: 'الحالة الخارجية',
      tireCondition: 'حالة الإطارات',
      cabinCleanliness: 'نظافة المقصورة',
      lightsAndSirens: 'الأنوار والصفارات',
      medicalEquipment: 'المعدات الطبية',
      oxygenLevel: 'مستوى الأكسجين',
      full: 'ممتلئ',
      half: 'نصف',
      quarter: 'ربع',
      low: 'منخفض',
      excellent: 'ممتاز',
      good: 'جيد',
      needsAttention: 'يحتاج عناية',
      complete: 'مكتمل',
      incomplete: 'غير مكتمل',
      checkSubmitted: 'تم تقديم التشييك بنجاح',
      alreadyChecked: 'تم التشييك بالفعل اليوم',
    },
    
    // Maintenance
    maintenance: {
      title: 'الصيانة',
      reportIssue: 'الإبلاغ عن مشكلة',
      issueDescription: 'وصف المشكلة',
      selectAmbulance: 'اختر الإسعاف',
      reportedBy: 'أبلغ عنه',
      reportedDate: 'تاريخ البلاغ',
      status: 'الحالة',
      pending: 'معلق',
      completed: 'مكتمل',
      closeReport: 'إغلاق البلاغ',
      issueReported: 'تم الإبلاغ عن المشكلة بنجاح',
      reportClosed: 'تم إغلاق البلاغ بنجاح',
    },
    
    // Reports
    reports: {
      title: 'التقارير',
      dailyChecks: 'تقرير التشييك اليومي',
      trips: 'تقرير الرحلات',
      maintenance: 'تقرير الصيانة',
      dateFrom: 'من',
      dateTo: 'إلى',
      selectDate: 'اختر التاريخ',
      selectAmbulance: 'اختر الإسعاف',
      viewData: 'عرض البيانات',
      downloadPDF: 'تحميل PDF',
      noData: 'لا توجد بيانات متاحة',
    },
    
    // Profile
    profile: {
      title: 'الملف الشخصي',
      myProfile: 'ملفي الشخصي',
      logout: 'تسجيل الخروج',
      logoutConfirm: 'هل أنت متأكد من تسجيل الخروج؟',
      sessionExpired: 'انتهت صلاحية الجلسة. الرجاء تسجيل الدخول مرة أخرى',
    },
    
    // Home Care
    homeCare: {
      title: 'الطب المنزلي',
      addCase: 'إضافة حالة جديدة',
      medicalRecordNumber: 'رقم السجل الطبي',
      patientName: 'اسم المريض',
      age: 'العمر',
      department: 'القسم',
      homeAddress: 'موقع السكن',
      caseCreated: 'تم إضافة الحالة بنجاح',
    },
  },
});

// Set default locale
i18n.defaultLocale = 'ar';
i18n.locale = 'ar';

export const changeLanguage = async (locale: 'en' | 'ar') => {
  i18n.locale = locale;
  await AsyncStorage.setItem('app_language', locale);
};

export const loadLanguage = async () => {
  const savedLanguage = await AsyncStorage.getItem('app_language');
  if (savedLanguage) {
    i18n.locale = savedLanguage as 'en' | 'ar';
  }
  return i18n.locale;
};

export const getCurrentLanguage = () => i18n.locale;

export default i18n;
