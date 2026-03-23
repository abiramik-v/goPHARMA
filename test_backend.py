import requests
import sys

try:
    response = requests.get('http://localhost:8000/location/', timeout=5)
    print(f"Status Code: {response.status_code}")
    print(f"Response Length: {len(response.text)}")
    print(f"First 500 chars:\n{response.text[:500]}")
except requests.exceptions.ConnectionError as e:
    print(f"Connection Error: {e}")
except Exception as e:
    print(f"Error: {e}")
