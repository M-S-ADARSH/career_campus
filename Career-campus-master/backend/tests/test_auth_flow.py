import requests
import sys

BASE_URL = "http://localhost:8000/api"
EMAIL = "test_user_auto@example.com"
PASSWORD = "testpassword123"

def run_test():
    print("----------------------------------------------------------------")
    print("🚀 Starting Automated Auth Flow Test")
    print("----------------------------------------------------------------")

    # 1. Register
    print(f"\n1. Registering user {EMAIL}...")
    try:
        reg_response = requests.post(f"{BASE_URL}/auth/register", json={"email": EMAIL, "password": PASSWORD})
        if reg_response.status_code == 200:
            print("✅ Registration Successful")
            print(f"   Token: {reg_response.json()['access_token'][:20]}...")
        elif reg_response.status_code == 400 and "already exists" in reg_response.text:
            print("ℹ️  User already exists, proceeding to login.")
        else:
            print(f"❌ Registration Failed: {reg_response.status_code} - {reg_response.text}")
            sys.exit(1)
    except Exception as e:
        print(f"❌ Connection Error: {e}")
        print("   Make sure the backend server is running on port 8000")
        sys.exit(1)

    # 2. Login
    print(f"\n2. Logging in...")
    login_data = {"username": EMAIL, "password": PASSWORD}
    login_response = requests.post(f"{BASE_URL}/auth/login", data=login_data)
    
    if login_response.status_code != 200:
        print(f"❌ Login Failed: {login_response.status_code} - {login_response.text}")
        sys.exit(1)
    
    token = login_response.json()["access_token"]
    print(f"✅ Login Successful")
    
    # 3. Access Protected Route (History)
    print(f"\n3. Accessing Protected History Endpoint...")
    headers = {"Authorization": f"Bearer {token}"}
    history_response = requests.get(f"{BASE_URL}/history", headers=headers)

    if history_response.status_code == 200:
        print(f"✅ History Access Successful")
        history = history_response.json()
        print(f"   Items found: {len(history)}")
    else:
        print(f"❌ History Access Failed: {history_response.status_code} - {history_response.text}")
        sys.exit(1)

    print("\n----------------------------------------------------------------")
    print("🎉 ALL TESTS PASSED")
    print("----------------------------------------------------------------")

if __name__ == "__main__":
    run_test()
