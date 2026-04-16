from flask import Flask, request, jsonify
from flask_cors import CORS  # <-- NEW: Import CORS
import csv
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)  # <-- NEW: Allow Next.js to talk to Flask

CSV_FILE = 'sensor_data.csv'
CSV_HEADER = ['timestamp', 'temperature_celsius', 'humidity_percent']

@app.route('/', methods=['GET'])
def home():
    return jsonify({"message": "AQI API is running smoothly! Go to /api/data for the readings."}), 200

# --- ROUTE 1: FOR THE ESP32 TO SEND DATA (POST) ---
@app.route('/collect', methods=['POST'])
def collect_data():
    try:
        data = request.get_json()
        if not data or 'temperature' not in data or 'humidity' not in data:
            return jsonify({"status": "error", "message": "Invalid data format"}), 400

        temp = data['temperature']
        humidity = data['humidity']
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

        file_exists = os.path.isfile(CSV_FILE)

        with open(CSV_FILE, 'a', newline='') as csvfile:
            writer = csv.writer(csvfile)
            if not file_exists:
                writer.writerow(CSV_HEADER)
            writer.writerow([timestamp, temp, humidity])

        print(f"Data received: Timestamp={timestamp}, Temp={temp}°C, Humidity={humidity}%")
        return jsonify({"status": "success", "message": "Data saved"}), 200

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500

# --- NEW ROUTE 2: FOR NEXT.JS TO GET DATA (GET) ---
@app.route('/api/data', methods=['GET'])
def get_data():
    try:
        data_list = []
        if os.path.exists(CSV_FILE):
            with open(CSV_FILE, 'r') as csvfile:
                # DictReader automatically uses the first row as dictionary keys
                reader = csv.DictReader(csvfile)
                for row in reader:
                    data_list.append(row)
        
        return jsonify(data_list), 200
    except Exception as e:
        print(f"Error reading CSV: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)