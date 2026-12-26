from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import traceback
import sqlite3
import json

# 🔥 YOUR MODULES
import extractor
from file_predict import normalize_units, compute_rule_severity, friendly_explanations

app = Flask(__name__)

# 🔥 CORS FIX (IMPORTANT)
CORS(app, resources={r"/*": {"origins": "*"}})
users = []

# 📁 TEMP FOLDER
UPLOAD_FOLDER = "temp_uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# ===========================
# 🔥 SQLITE SETUP FUNCTION (NAYA CODE)
# ===========================
def init_db():
    conn = sqlite3.connect('history.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL,
            filename TEXT NOT NULL,
            urgency TEXT NOT NULL,
            upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            report_values TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()


# ===========================
# 🔥 ROOT CHECK
# ===========================
@app.route("/")
def home():
    return jsonify({"message": "API running 🚀"})


# ===========================
# 🔐 LOGIN API (TEMP)
# ===========================
@app.route("/login", methods=["POST"])
def login():
    try:
        data = request.json

        email = data.get("email")
        password = data.get("password")

        print("Login request:", email, password)

        # 🔥 find user
        user = next((u for u in users if u["email"] == email), None)

        # ❌ user nahi mila
        if not user:
            return jsonify({"status": "error", "message": "User not found"}), 404

        # ❌ password galat
        if user["password"] != password:
            return jsonify({"status": "error", "message": "Wrong password"}), 401

        # ✅ success
        return jsonify({"status": "success", "message": "Login successful"})

    except Exception as e:
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500


# ===========================
# 📝 SIGNUP API
# ===========================
@app.route("/signup", methods=["POST"])
def signup():
    try:
        data = request.json

        name = data.get("name")
        email = data.get("email")
        password = data.get("password")

        print("Signup request:", name, email, password)

        # 🔥 check if user already exists
        if any(user["email"] == email for user in users):
            return jsonify({"status": "exists", "message": "User already exists"})

        # 🔥 save user
        users.append({"email": email, "password": password})

        return jsonify({"status": "created", "message": "Account created"})

    except Exception as e:
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500


# ===========================
# 📤 ANALYZE CBC REPORT
# ===========================
@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        print("\n===== NEW REQUEST =====")

        # ❌ no file
        if "file" not in request.files:
            return jsonify({"status": "error", "message": "No file uploaded"}), 400

        file = request.files["file"]

        if file.filename == "":
            return jsonify({"status": "error", "message": "Empty file"}), 400

        print("File received:", file.filename)

        # 📁 SAVE FILE
        file_path = os.path.join(UPLOAD_FOLDER, file.filename)
        file.save(file_path)

        print("Saved at:", file_path)

        # ======================
        # 🔥 EXTRACT DATA
        # ======================
        extracted = extractor.extract_from_image_or_pdf(file_path)
        print("Extracted:", extracted)

        if not extracted:
            return (
                jsonify({"status": "error", "message": "Could not extract data"}),
                500,
            )

        # ======================
        # 🔥 NORMALIZE
        # ======================
        normalized = normalize_units(extracted)
        print("Normalized:", normalized)

        # ======================
        # 🔥 PREDICT
        # ======================
        urgency, severity_map, notes = compute_rule_severity(normalized)

        print("Urgency:", urgency)

        # ======================
        # 🔥 SAVE TO SQLITE DATABASE
        # ======================
        try:
            # Frontend se email nikalna
            user_email = request.form.get("email", "unknown_user")
            
            # Database se connect karna
            conn = sqlite3.connect('history.db')
            cursor = conn.cursor()
            
            # Dictionary ko JSON text mein badalna
            values_json = json.dumps(normalized)
            
            # Data table mein save karna
            cursor.execute("INSERT INTO reports (email, filename, urgency, report_values) VALUES (?, ?, ?, ?)", 
                           (user_email, file.filename, urgency, values_json))
            conn.commit()
            conn.close()
            print("Report saved to SQLite Database!")
        except Exception as db_err:
            print("Database Error:", db_err)

        # ======================
        # 🔥 SUCCESS RESPONSE
        # ======================
        return jsonify(
            {
                "status": "success",
                "urgency": urgency,
                "values": normalized,
                "severity": severity_map,
                "notes": notes,
            }
        )

    except Exception as e:
        print("\n ERROR OCCURRED ")
        traceback.print_exc()

        return jsonify({"status": "error", "message": str(e)}), 500

# ===========================
# 🔥 COMPARE TWO REPORTS
# ===========================

NORMAL_RANGES = {
    "HGB": (13, 17),
    "WBC": (4, 11),
    "RBC": (4.5, 5.9),
    "PLT": (150, 450),
    "HCT": (38, 50),
    "MCV": (80, 100),
    "MCH": (27, 33),
    "MCHC": (32, 36),
    "RDWCV": (11, 15),
    "RDWSD": (39, 46),
}

def get_status(value, key):
    if value is None:
        return "unknown"

    low, high = NORMAL_RANGES.get(key, (None, None))

    if low is None:
        return "normal"

    if value < low:
        return "low"
    elif value > high:
        return "high"
    else:
        return "normal"


@app.route("/compare", methods=["POST"])
def compare_reports():
    try:
        file1 = request.files.get("file1")
        file2 = request.files.get("file2")

        if not file1 or not file2:
            return jsonify({"error": "Both files required"}), 400

        # SAVE FILES
        path1 = os.path.join(UPLOAD_FOLDER, "cmp1_" + file1.filename)
        path2 = os.path.join(UPLOAD_FOLDER, "cmp2_" + file2.filename)

        file1.save(path1)
        file2.save(path2)

        # EXTRACT
        data1 = extractor.extract_from_image_or_pdf(path1)
        data2 = extractor.extract_from_image_or_pdf(path2)

        if not data1 or not data2:
            return jsonify({"error": "Extraction failed"}), 500

        # NORMALIZE
        data1 = normalize_units(data1)
        data2 = normalize_units(data2)

        # COMPARE LOGIC
        result = {}

        for key in data1:
            v1 = data1.get(key)
            v2 = data2.get(key)

            # CHANGE
            if v1 is None or v2 is None:
                change = "N/A"
            elif v2 > v1:
                change = "Increased"
            elif v2 < v1:
                change = "Decreased"
            else:
                change = "Same"

            # STATUS
            status1 = get_status(v1, key)
            status2 = get_status(v2, key)

            # EXPLANATION
            explanation = friendly_explanations({key: v2})[0]

            result[key] = {
                "report1": v1,
                "report2": v2,
                "change": change,
                "status1": status1,
                "status2": status2,
                "normal_range": NORMAL_RANGES.get(key),
                "explanation": explanation
            }

        # 🔥 YEH NAYA CODE HAI: Compare result ko database me save karne ke liye
        email = request.form.get("email")
        if email:
            try:
                conn = sqlite3.connect('history.db')
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO compare_history (email, filename1, filename2, result_data)
                    VALUES (?, ?, ?, ?)
                ''', (email, file1.filename, file2.filename, json.dumps(result)))
                conn.commit()
                conn.close()
            except Exception as e:
                print("Compare History DB Error:", e)

        return jsonify({"comparison": result})

    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    
# ===========================
# 📊 GET HISTORY API
# ===========================
@app.route("/history/<email>", methods=["GET"])
def get_history(email):
    try:
        conn = sqlite3.connect('history.db')
        conn.row_factory = sqlite3.Row 
        cursor = conn.cursor()
        
        cursor.execute("SELECT * FROM reports WHERE email = ? ORDER BY upload_date DESC", (email,))
        records = cursor.fetchall()
        
        history_data = []
        for row in records:
            history_data.append({
                "id": row["id"],
                "filename": row["filename"],
                "urgency": row["urgency"],
                "date": row["upload_date"],
                "values": json.loads(row["report_values"]) 
            })
            
        conn.close()
        return jsonify({"status": "success", "history": history_data})

    except Exception as e:
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500


# ===========================
# 🔥 GET COMPARE HISTORY API (NAYA ROUTE)
# ===========================
@app.route("/history/compare/<email>", methods=["GET"])
def get_compare_history(email):
    try:
        conn = sqlite3.connect('history.db')
        cursor = conn.cursor()
        cursor.execute("SELECT filename1, filename2, result_data, date FROM compare_history WHERE email = ? ORDER BY date DESC", (email,))
        rows = cursor.fetchall()
        conn.close()

        history_list = []
        for row in rows:
            history_list.append({
                "filename1": row[0],
                "filename2": row[1],
                "result_data": row[2],
                "date": row[3]
            })

        return jsonify({"status": "success", "history": history_list}), 200
    except Exception as e:
        print("Fetch Compare History Error:", e)
        return jsonify({"status": "error", "message": str(e)}), 500


# ===========================
# 🚀 RUN SERVER
# ===========================
if __name__ == "__main__":
    app.run(debug=True)