#!/usr/bin/env python3
"""
Backend API Testing Script for Ambulance Management System
Tests Cases, Users, and Ambulances CRUD operations
"""

import requests
import json
import os
from datetime import datetime
import uuid

# Load backend URL from frontend .env
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('EXPO_PUBLIC_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except:
        pass
    return "https://parawatch.preview.emergentagent.com"

BASE_URL = get_backend_url()
API_URL = f"{BASE_URL}/api"

print(f"Testing Backend API at: {API_URL}")

class APITester:
    def __init__(self):
        self.admin_token = None
        self.case_entry_token = None
        self.driver_token = None
        self.test_case_id = None
        self.test_user_id = None
        self.test_ambulance_id = None
        
    def login(self, email, password):
        """Login and return token"""
        try:
            response = requests.post(f"{API_URL}/auth/login", json={
                "login": email,
                "password": password
            })
            if response.status_code == 200:
                data = response.json()
                return data["access_token"], data["user"]
            else:
                print(f"Login failed for {email}: {response.status_code} - {response.text}")
                return None, None
        except Exception as e:
            print(f"Login error for {email}: {str(e)}")
            return None, None
    
    def make_request(self, method, endpoint, token=None, json_data=None):
        """Make authenticated API request"""
        headers = {"Content-Type": "application/json"}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        
        try:
            timeout = 30  # 30 seconds timeout
            if method == "GET":
                response = requests.get(f"{API_URL}{endpoint}", headers=headers, timeout=timeout)
            elif method == "POST":
                response = requests.post(f"{API_URL}{endpoint}", headers=headers, json=json_data, timeout=timeout)
            elif method == "PUT":
                response = requests.put(f"{API_URL}{endpoint}", headers=headers, json=json_data, timeout=timeout)
            elif method == "DELETE":
                response = requests.delete(f"{API_URL}{endpoint}", headers=headers, timeout=timeout)
            
            return response
        except requests.exceptions.Timeout:
            print(f"Request timeout for {method} {endpoint}")
            return None
        except requests.exceptions.ConnectionError:
            print(f"Connection error for {method} {endpoint}")
            return None
        except Exception as e:
            print(f"Request error for {method} {endpoint}: {str(e)}")
            return None
    
    def setup_test_data(self):
        """Create test users and data for testing"""
        print("\n=== Setting up test data ===")
        
        # Login as admin
        self.admin_token, admin_user = self.login("Yealzahrani@moh.gov.sa", "Yasser1407@")
        if not self.admin_token:
            print("❌ Failed to login as admin")
            return False
        print("✅ Admin login successful")
        
        # Create a case_entry user for testing
        case_entry_data = {
            "email": f"case_entry_{uuid.uuid4().hex[:8]}@test.com",
            "employee_number": f"CE{uuid.uuid4().hex[:6].upper()}",
            "password": "TestPass123!",
            "role": "case_entry",
            "name": "Test Case Entry User",
            "phone": "0501234567"
        }
        
        response = self.make_request("POST", "/users/create", self.admin_token, case_entry_data)
        if response and response.status_code == 200:
            print("✅ Case entry user created")
            # Login as case entry user
            self.case_entry_token, case_entry_user = self.login(case_entry_data["email"], case_entry_data["password"])
            if self.case_entry_token:
                print("✅ Case entry user login successful")
                self.case_entry_user_id = case_entry_user["id"]
            else:
                print("❌ Case entry user login failed")
        else:
            print(f"❌ Failed to create case entry user: {response.status_code if response else 'No response'}")
        
        # Create a driver user for testing
        driver_data = {
            "email": f"driver_{uuid.uuid4().hex[:8]}@test.com",
            "employee_number": f"DR{uuid.uuid4().hex[:6].upper()}",
            "password": "TestPass123!",
            "role": "driver",
            "name": "Test Driver User",
            "phone": "0507654321"
        }
        
        response = self.make_request("POST", "/users/create", self.admin_token, driver_data)
        if response and response.status_code == 200:
            print("✅ Driver user created")
            # Login as driver
            self.driver_token, driver_user = self.login(driver_data["email"], driver_data["password"])
            if self.driver_token:
                print("✅ Driver user login successful")
                self.driver_user_id = driver_user["id"]
            else:
                print("❌ Driver user login failed")
        else:
            print(f"❌ Failed to create driver user: {response.status_code if response else 'No response'}")
        
        # Create a test case
        case_data = {
            "referral_number": f"REF{uuid.uuid4().hex[:8].upper()}",
            "patient_name": "أحمد محمد السعودي",
            "age": 45,
            "gender": "male",
            "case_description": "حالة طوارئ - ألم في الصدر",
            "referral_type": "emergency",
            "department": "قسم الطوارئ",
            "transfer_from": "مستشفى الملك فهد",
            "transfer_to": "المخواه",
            "priority": "urgent"
        }
        
        response = self.make_request("POST", "/cases", self.case_entry_token, case_data)
        if response and response.status_code == 200:
            self.test_case_id = response.json()["id"]
            print(f"✅ Test case created with ID: {self.test_case_id}")
        else:
            print(f"❌ Failed to create test case: {response.status_code if response else 'No response'}")
        
        # Create a test ambulance
        ambulance_data = {
            "vehicle_number": f"AMB{uuid.uuid4().hex[:6].upper()}",
            "model": "Mercedes Sprinter",
            "year": 2023,
            "status": "active"
        }
        
        response = self.make_request("POST", "/ambulances", self.admin_token, ambulance_data)
        if response and response.status_code == 200:
            self.test_ambulance_id = response.json()["id"]
            print(f"✅ Test ambulance created with ID: {self.test_ambulance_id}")
        else:
            print(f"❌ Failed to create test ambulance: {response.status_code if response else 'No response'}")
        
        return True
    
    def test_cases_api(self):
        """Test Cases CRUD operations"""
        print("\n=== Testing Cases API ===")
        
        if not self.test_case_id:
            print("❌ No test case available for testing")
            return False
        
        test_results = []
        
        # Test 1: Update case by creator (should succeed)
        print("\n1. Testing case update by creator...")
        update_data = {
            "referral_number": f"UPD{uuid.uuid4().hex[:8].upper()}",
            "patient_name": "أحمد محمد السعودي المحدث",
            "age": 46,
            "gender": "male",
            "case_description": "حالة طوارئ محدثة - ألم في الصدر",
            "referral_type": "emergency",
            "department": "قسم الطوارئ المحدث",
            "transfer_from": "مستشفى الملك فهد",
            "transfer_to": "الأمير مشاري",
            "priority": "normal"
        }
        
        response = self.make_request("PUT", f"/cases/{self.test_case_id}", self.case_entry_token, update_data)
        if response and response.status_code == 200:
            print("✅ Case update by creator successful")
            test_results.append(True)
        else:
            print(f"❌ Case update by creator failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"   Response: {response.text}")
            test_results.append(False)
        
        # Test 2: Update case by admin (should succeed)
        print("\n2. Testing case update by admin...")
        update_data["patient_name"] = "أحمد محمد السعودي - تحديث المشرف"
        
        response = self.make_request("PUT", f"/cases/{self.test_case_id}", self.admin_token, update_data)
        if response and response.status_code == 200:
            print("✅ Case update by admin successful")
            test_results.append(True)
        else:
            print(f"❌ Case update by admin failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"   Response: {response.text}")
            test_results.append(False)
        
        # Test 3: Update case by unauthorized user (should fail)
        print("\n3. Testing case update by unauthorized user...")
        response = self.make_request("PUT", f"/cases/{self.test_case_id}", self.driver_token, update_data)
        if response and response.status_code == 403:
            print("✅ Case update by unauthorized user correctly denied")
            test_results.append(True)
        elif response:
            print(f"❌ Case update by unauthorized user should have failed with 403, got: {response.status_code}")
            print(f"   Response: {response.text}")
            test_results.append(False)
        else:
            print("❌ No response received for case update by unauthorized user")
            test_results.append(False)
        
        # Test 4: Delete case by unauthorized user (should fail)
        print("\n4. Testing case delete by unauthorized user...")
        response = self.make_request("DELETE", f"/cases/{self.test_case_id}", self.driver_token)
        if response and response.status_code == 403:
            print("✅ Case delete by unauthorized user correctly denied")
            test_results.append(True)
        elif response:
            print(f"❌ Case delete by unauthorized user should have failed with 403, got: {response.status_code}")
            print(f"   Response: {response.text}")
            test_results.append(False)
        else:
            print("❌ No response received for case delete by unauthorized user")
            test_results.append(False)
        
        # Test 5: Delete case by admin (should succeed)
        print("\n5. Testing case delete by admin...")
        response = self.make_request("DELETE", f"/cases/{self.test_case_id}", self.admin_token)
        if response and response.status_code == 200:
            print("✅ Case delete by admin successful")
            test_results.append(True)
        else:
            print(f"❌ Case delete by admin failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"   Response: {response.text}")
            test_results.append(False)
        
        return all(test_results)
    
    def test_users_api(self):
        """Test Users update operations"""
        print("\n=== Testing Users API ===")
        
        if not hasattr(self, 'case_entry_user_id'):
            print("❌ No test user available for testing")
            return False
        
        test_results = []
        
        # Test 1: Update user with all fields including password
        print("\n1. Testing user update with all fields including password...")
        update_data = {
            "email": f"updated_{uuid.uuid4().hex[:8]}@test.com",
            "name": "Updated Test User Name",
            "phone": "0509876543",
            "password": "NewPassword123!"
        }
        
        response = self.make_request("PUT", f"/users/{self.case_entry_user_id}", self.admin_token, update_data)
        if response and response.status_code == 200:
            print("✅ User update with password successful")
            test_results.append(True)
        else:
            print(f"❌ User update with password failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"   Response: {response.text}")
            test_results.append(False)
        
        # Test 2: Update user without password
        print("\n2. Testing user update without password...")
        update_data_no_pass = {
            "name": "Updated Test User Name Again",
            "phone": "0501111111"
        }
        
        response = self.make_request("PUT", f"/users/{self.case_entry_user_id}", self.admin_token, update_data_no_pass)
        if response and response.status_code == 200:
            print("✅ User update without password successful")
            test_results.append(True)
        else:
            print(f"❌ User update without password failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"   Response: {response.text}")
            test_results.append(False)
        
        # Test 3: Update user by non-admin (should fail)
        print("\n3. Testing user update by non-admin...")
        response = self.make_request("PUT", f"/users/{self.case_entry_user_id}", self.driver_token, update_data_no_pass)
        if response and response.status_code == 403:
            print("✅ User update by non-admin correctly denied")
            test_results.append(True)
        elif response:
            print(f"❌ User update by non-admin should have failed with 403, got: {response.status_code}")
            print(f"   Response: {response.text}")
            test_results.append(False)
        else:
            print("❌ No response received for user update by non-admin")
            test_results.append(False)
        
        return all(test_results)
    
    def test_ambulances_api(self):
        """Test Ambulances update operations"""
        print("\n=== Testing Ambulances API ===")
        
        if not self.test_ambulance_id:
            print("❌ No test ambulance available for testing")
            return False
        
        test_results = []
        
        # Test 1: Update ambulance with all fields including status
        print("\n1. Testing ambulance update with all fields...")
        update_data = {
            "vehicle_number": f"UPD{uuid.uuid4().hex[:6].upper()}",
            "model": "Updated Mercedes Sprinter 2024",
            "year": 2024,
            "status": "maintenance"
        }
        
        response = self.make_request("PUT", f"/ambulances/{self.test_ambulance_id}", self.admin_token, update_data)
        if response and response.status_code == 200:
            print("✅ Ambulance update successful")
            test_results.append(True)
        else:
            print(f"❌ Ambulance update failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"   Response: {response.text}")
            test_results.append(False)
        
        # Test 2: Update ambulance status to active
        print("\n2. Testing ambulance status update to active...")
        update_data["status"] = "active"
        
        response = self.make_request("PUT", f"/ambulances/{self.test_ambulance_id}", self.admin_token, update_data)
        if response and response.status_code == 200:
            print("✅ Ambulance status update successful")
            test_results.append(True)
        else:
            print(f"❌ Ambulance status update failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"   Response: {response.text}")
            test_results.append(False)
        
        # Test 3: Update ambulance by non-admin (should fail)
        print("\n3. Testing ambulance update by non-admin...")
        response = self.make_request("PUT", f"/ambulances/{self.test_ambulance_id}", self.driver_token, update_data)
        if response and response.status_code == 403:
            print("✅ Ambulance update by non-admin correctly denied")
            test_results.append(True)
        elif response:
            print(f"❌ Ambulance update by non-admin should have failed with 403, got: {response.status_code}")
            print(f"   Response: {response.text}")
            test_results.append(False)
        else:
            print("❌ No response received for ambulance update by non-admin")
            test_results.append(False)
        
        return all(test_results)
    
    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Backend API Tests")
        print(f"Backend URL: {API_URL}")
        
        # Setup test data
        if not self.setup_test_data():
            print("❌ Failed to setup test data")
            return False
        
        # Run tests
        cases_result = self.test_cases_api()
        users_result = self.test_users_api()
        ambulances_result = self.test_ambulances_api()
        
        # Summary
        print("\n" + "="*50)
        print("📊 TEST SUMMARY")
        print("="*50)
        print(f"Cases API Tests: {'✅ PASSED' if cases_result else '❌ FAILED'}")
        print(f"Users API Tests: {'✅ PASSED' if users_result else '❌ FAILED'}")
        print(f"Ambulances API Tests: {'✅ PASSED' if ambulances_result else '❌ FAILED'}")
        
        overall_result = cases_result and users_result and ambulances_result
        print(f"\nOverall Result: {'✅ ALL TESTS PASSED' if overall_result else '❌ SOME TESTS FAILED'}")
        
        return overall_result

if __name__ == "__main__":
    tester = APITester()
    success = tester.run_all_tests()
    exit(0 if success else 1)