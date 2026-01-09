#!/usr/bin/env python3
"""
EASY MONEY Casino Platform Backend API Testing
Tests all game APIs, authentication, admin functions, and integrations
"""

import requests
import sys
import json
from datetime import datetime
import time

class EasyMoneyAPITester:
    def __init__(self, base_url="https://playhive-3.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.admin_token = None
        self.user_data = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
            self.failed_tests.append(f"{name}: {details}")

    def make_request(self, method, endpoint, data=None, use_admin=False):
        """Make API request with proper headers"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        token = self.admin_token if use_admin else self.token
        if token:
            headers['Authorization'] = f'Bearer {token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            
            return response
        except Exception as e:
            return None

    def test_demo_auth(self):
        """Test demo authentication"""
        print("\n🔐 Testing Demo Authentication...")
        
        response = self.make_request('POST', 'auth/demo', {
            'username': f'test_user_{int(time.time())}',
            'ref_code': None
        })
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get('success') and data.get('token'):
                self.token = data['token']
                self.user_data = data['user']
                self.log_test("Demo Authentication", True)
                self.log_test("Demo User Balance (1000₽)", self.user_data.get('balance') == 1000.0)
                return True
            else:
                self.log_test("Demo Authentication", False, "Invalid response format")
        else:
            self.log_test("Demo Authentication", False, f"HTTP {response.status_code if response else 'No response'}")
        return False

    def test_user_profile(self):
        """Test user profile endpoint"""
        print("\n👤 Testing User Profile...")
        
        response = self.make_request('GET', 'auth/me')
        if response and response.status_code == 200:
            data = response.json()
            if data.get('success') and data.get('user'):
                self.log_test("Get User Profile", True)
                return True
            else:
                self.log_test("Get User Profile", False, "Invalid response")
        else:
            self.log_test("Get User Profile", False, f"HTTP {response.status_code if response else 'No response'}")
        return False

    def test_mines_game(self):
        """Test Mines game functionality"""
        print("\n💣 Testing Mines Game...")
        
        # Start game
        response = self.make_request('POST', 'games/mines/play', {'bet': 10, 'bombs': 5})
        if response and response.status_code == 200:
            data = response.json()
            if data.get('success'):
                self.log_test("Mines - Start Game", True)
                game_id = data.get('game_id')
                
                # Check current game
                response = self.make_request('GET', 'games/mines/current')
                if response and response.status_code == 200:
                    current_data = response.json()
                    if current_data.get('success') and current_data.get('active'):
                        self.log_test("Mines - Get Current Game", True)
                        
                        # Press a cell
                        response = self.make_request('POST', 'games/mines/press', {'cell': 1})
                        if response and response.status_code == 200:
                            press_data = response.json()
                            if press_data.get('success'):
                                self.log_test("Mines - Press Cell", True)
                                
                                # Try to take winnings if possible
                                if press_data.get('status') == 'continue':
                                    response = self.make_request('POST', 'games/mines/take')
                                    if response and response.status_code == 200:
                                        take_data = response.json()
                                        self.log_test("Mines - Take Winnings", take_data.get('success', False))
                            else:
                                self.log_test("Mines - Press Cell", False, "Invalid response")
                        else:
                            self.log_test("Mines - Press Cell", False, f"HTTP {response.status_code if response else 'No response'}")
                    else:
                        self.log_test("Mines - Get Current Game", False, "No active game found")
                else:
                    self.log_test("Mines - Get Current Game", False, f"HTTP {response.status_code if response else 'No response'}")
            else:
                self.log_test("Mines - Start Game", False, "Game start failed")
        else:
            self.log_test("Mines - Start Game", False, f"HTTP {response.status_code if response else 'No response'}")

    def test_dice_game(self):
        """Test Dice game functionality"""
        print("\n🎲 Testing Dice Game...")
        
        response = self.make_request('POST', 'games/dice/play', {
            'bet': 10,
            'chance': 50,
            'direction': 'down'
        })
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get('success'):
                self.log_test("Dice - Play Game", True)
                self.log_test("Dice - Has Result", 'result' in data)
                self.log_test("Dice - Has Status", 'status' in data)
            else:
                self.log_test("Dice - Play Game", False, "Game failed")
        else:
            self.log_test("Dice - Play Game", False, f"HTTP {response.status_code if response else 'No response'}")

    def test_wheel_game(self):
        """Test Wheel game functionality"""
        print("\n🎡 Testing Wheel Game...")
        
        # Test all 3 levels
        for level in [1, 2, 3]:
            response = self.make_request('POST', 'games/wheel/play', {
                'bet': 10,
                'level': level
            })
            
            if response and response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_test(f"Wheel - Level {level}", True)
                    self.log_test(f"Wheel - Level {level} Has Color", 'color' in data)
                    self.log_test(f"Wheel - Level {level} Has Coefficient", 'coef' in data)
                else:
                    self.log_test(f"Wheel - Level {level}", False, "Game failed")
            else:
                self.log_test(f"Wheel - Level {level}", False, f"HTTP {response.status_code if response else 'No response'}")

    def test_crash_game(self):
        """Test Crash game functionality"""
        print("\n🚀 Testing Crash Game...")
        
        response = self.make_request('POST', 'games/crash/bet', {
            'bet': 10,
            'auto_cashout': 2.0
        })
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get('success'):
                self.log_test("Crash - Place Bet", True)
                self.log_test("Crash - Has Crash Point", 'crash_point' in data)
                self.log_test("Crash - Has Status", 'status' in data)
            else:
                self.log_test("Crash - Place Bet", False, "Bet failed")
        else:
            self.log_test("Crash - Place Bet", False, f"HTTP {response.status_code if response else 'No response'}")

    def test_x100_game(self):
        """Test X100 game functionality"""
        print("\n🎯 Testing X100 Game...")
        
        # Test different coefficients
        for coef in [2, 3, 10, 15, 20, 100]:
            response = self.make_request('POST', 'games/x100/play', {
                'bet': 10,
                'coef': coef
            })
            
            if response and response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_test(f"X100 - Coefficient x{coef}", True)
                    self.log_test(f"X100 - x{coef} Has Result", 'result_coef' in data)
                    break  # Test one coefficient to avoid depleting balance
                else:
                    self.log_test(f"X100 - Coefficient x{coef}", False, "Game failed")
                    break
            else:
                self.log_test(f"X100 - Coefficient x{coef}", False, f"HTTP {response.status_code if response else 'No response'}")
                break

    def test_slots_endpoints(self):
        """Test Slots functionality"""
        print("\n🎰 Testing Slots...")
        
        # Get slots list
        response = self.make_request('GET', 'slots')
        if response and response.status_code == 200:
            data = response.json()
            if data.get('success') and data.get('slots'):
                self.log_test("Slots - Get Slots List", True)
                self.log_test("Slots - Has Slots Data", len(data['slots']) > 0)
                
                # Get providers
                response = self.make_request('GET', 'slots/providers')
                if response and response.status_code == 200:
                    providers_data = response.json()
                    if providers_data.get('success'):
                        self.log_test("Slots - Get Providers", True)
                        self.log_test("Slots - Has Providers Data", len(providers_data.get('providers', [])) > 0)
                    else:
                        self.log_test("Slots - Get Providers", False, "No providers data")
                else:
                    self.log_test("Slots - Get Providers", False, f"HTTP {response.status_code if response else 'No response'}")
                
                # Test slot game URL (if slots available)
                if data['slots']:
                    slot_id = data['slots'][0]['id']
                    response = self.make_request('GET', f'slots/game/{slot_id}')
                    if response and response.status_code == 200:
                        game_data = response.json()
                        self.log_test("Slots - Get Game URL", game_data.get('success', False))
                    else:
                        self.log_test("Slots - Get Game URL", False, f"HTTP {response.status_code if response else 'No response'}")
            else:
                self.log_test("Slots - Get Slots List", False, "No slots data")
        else:
            self.log_test("Slots - Get Slots List", False, f"HTTP {response.status_code if response else 'No response'}")

    def test_admin_login(self):
        """Test admin authentication"""
        print("\n🔑 Testing Admin Authentication...")
        
        response = self.make_request('POST', 'admin/login', {
            'password': 'easymoney2025admin'
        })
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get('success') and data.get('token'):
                self.admin_token = data['token']
                self.log_test("Admin Login", True)
                return True
            else:
                self.log_test("Admin Login", False, "Invalid response")
        else:
            self.log_test("Admin Login", False, f"HTTP {response.status_code if response else 'No response'}")
        return False

    def test_admin_functions(self):
        """Test admin panel functions"""
        if not self.admin_token:
            self.log_test("Admin Functions", False, "No admin token")
            return
            
        print("\n⚙️ Testing Admin Functions...")
        
        # Get admin stats
        response = self.make_request('GET', 'admin/stats', use_admin=True)
        if response and response.status_code == 200:
            data = response.json()
            if data.get('success'):
                self.log_test("Admin - Get Stats", True)
            else:
                self.log_test("Admin - Get Stats", False, "Invalid response")
        else:
            self.log_test("Admin - Get Stats", False, f"HTTP {response.status_code if response else 'No response'}")
        
        # Get settings (RTP settings)
        response = self.make_request('GET', 'admin/settings', use_admin=True)
        if response and response.status_code == 200:
            data = response.json()
            if data.get('success') and data.get('settings'):
                self.log_test("Admin - Get Settings", True)
                settings = data['settings']
                
                # Test RTP update
                rtp_data = {
                    'wheel_rtp': settings.get('wheel_rtp', 97),
                    'crash_rtp': settings.get('crash_rtp', 97),
                    'x100_rtp': settings.get('x100_rtp', 97),
                    'mines_rtp': settings.get('mines_rtp', 97),
                    'dice_rtp': settings.get('dice_rtp', 97),
                    'slots_rtp': settings.get('slots_rtp', 97)
                }
                
                response = self.make_request('PUT', 'admin/rtp', rtp_data, use_admin=True)
                if response and response.status_code == 200:
                    update_data = response.json()
                    self.log_test("Admin - Update RTP", update_data.get('success', False))
                else:
                    self.log_test("Admin - Update RTP", False, f"HTTP {response.status_code if response else 'No response'}")
            else:
                self.log_test("Admin - Get Settings", False, "No settings data")
        else:
            self.log_test("Admin - Get Settings", False, f"HTTP {response.status_code if response else 'No response'}")

    def test_bonus_systems(self):
        """Test bonus and referral systems"""
        print("\n🎁 Testing Bonus Systems...")
        
        # Test raceback
        response = self.make_request('GET', 'bonus/raceback')
        if response and response.status_code == 200:
            data = response.json()
            self.log_test("Bonus - Get Raceback", data.get('success', False))
        else:
            self.log_test("Bonus - Get Raceback", False, f"HTTP {response.status_code if response else 'No response'}")
        
        # Test referral stats
        response = self.make_request('GET', 'ref/stats')
        if response and response.status_code == 200:
            data = response.json()
            self.log_test("Referral - Get Stats", data.get('success', False))
        else:
            self.log_test("Referral - Get Stats", False, f"HTTP {response.status_code if response else 'No response'}")

    def test_payment_system(self):
        """Test payment system"""
        print("\n💳 Testing Payment System...")
        
        # Create mock payment
        response = self.make_request('POST', 'payment/create', {
            'amount': 100,
            'system': 'mock'
        })
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get('success') and data.get('payment_id'):
                self.log_test("Payment - Create Payment", True)
                payment_id = data['payment_id']
                
                # Complete mock payment
                response = self.make_request('POST', f'payment/mock/complete/{payment_id}')
                if response and response.status_code == 200:
                    complete_data = response.json()
                    self.log_test("Payment - Complete Payment", complete_data.get('success', False))
                else:
                    self.log_test("Payment - Complete Payment", False, f"HTTP {response.status_code if response else 'No response'}")
            else:
                self.log_test("Payment - Create Payment", False, "Invalid response")
        else:
            self.log_test("Payment - Create Payment", False, f"HTTP {response.status_code if response else 'No response'}")

    def test_game_history(self):
        """Test game history"""
        print("\n📊 Testing Game History...")
        
        response = self.make_request('GET', 'history/recent?limit=10')
        if response and response.status_code == 200:
            data = response.json()
            self.log_test("History - Get Recent Games", data.get('success', False))
        else:
            self.log_test("History - Get Recent Games", False, f"HTTP {response.status_code if response else 'No response'}")

    def run_all_tests(self):
        """Run all backend tests"""
        print("🎰 EASY MONEY Casino Platform - Backend API Testing")
        print("=" * 60)
        
        # Authentication tests
        if not self.test_demo_auth():
            print("❌ Cannot proceed without authentication")
            return False
        
        self.test_user_profile()
        
        # Game tests
        self.test_mines_game()
        self.test_dice_game() 
        self.test_wheel_game()
        self.test_crash_game()
        self.test_x100_game()
        self.test_slots_endpoints()
        
        # Admin tests
        if self.test_admin_login():
            self.test_admin_functions()
        
        # Other systems
        self.test_bonus_systems()
        self.test_payment_system()
        self.test_game_history()
        
        # Print results
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for failure in self.failed_tests:
                print(f"  • {failure}")
        
        return len(self.failed_tests) == 0

def main():
    tester = EasyMoneyAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())