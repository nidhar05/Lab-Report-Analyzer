from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import jwt
import datetime

SECRET = "your_chatbase_secret"
app = Flask(__name__)
CORS(app, origins="http://localhost:3000", methods=["GET", "POST", "OPTIONS"])

DB = 'labinsight.db'

translations = {
    "en": {"risk_low": "Low Risk", "risk_medium": "Medium Risk", "risk_high": "High Risk"},
    "fr": {"risk_low": "Risque faible", "risk_medium": "Risque moyen", "risk_high": "Risque élevé"},
    "ta": {"risk_low": "குறைந்த அபாயம்", "risk_medium": "மத்திய அபாயம்", "risk_high": "உயர் அபாயம்"},
    "hi": {"risk_low": "कम जोखिम", "risk_medium": "मध्यम जोखिम", "risk_high": "उच्च जोखिम"},
    "ja": {"risk_low": "低リスク", "risk_medium": "中リスク", "risk_high": "高リスク"},
    "zh": {"risk_low": "低风险", "risk_medium": "中等风险", "risk_high": "高风险"},
}

def init_db():
    with sqlite3.connect(DB) as conn:
        conn.execute('''
            CREATE TABLE IF NOT EXISTS patients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                age INTEGER,
                gender TEXT
            )
        ''')
        conn.execute('''
            CREATE TABLE IF NOT EXISTS lab_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER,
                glucose REAL,
                cholesterol REAL,
                hemoglobin REAL,
                analysis TEXT,
                risk_score TEXT,
                FOREIGN KEY(patient_id) REFERENCES patients(id)
            )
        ''')

def analyze_lab_data(glucose, cholesterol, hemoglobin):
    if glucose > 180 or cholesterol > 240 or hemoglobin < 10:
        return "high"
    elif glucose > 140 or cholesterol > 200 or hemoglobin < 12:
        return "medium"
    return "low"

@app.route('/api/upload_lab', methods=['POST'])
def upload_lab():
    data = request.json
    name = data.get('name')
    age = data.get('age')
    gender = data.get('gender')
    glucose = data.get('glucose')
    cholesterol = data.get('cholesterol')
    hemoglobin = data.get('hemoglobin')
    lang = data.get('lang', 'en')

    if not (name and age and gender and glucose and cholesterol and hemoglobin):
        return jsonify({"error": "Missing fields"}), 400

    with sqlite3.connect(DB) as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM patients WHERE name=? AND age=? AND gender=?", (name, age, gender))
        row = cursor.fetchone()
        if row:
            patient_id = row[0]
        else:
            cursor.execute("INSERT INTO patients (name, age, gender) VALUES (?, ?, ?)", (name, age, gender))
            patient_id = cursor.lastrowid

        risk = analyze_lab_data(glucose, cholesterol, hemoglobin).lower()
        analysis_text = f"Glucose: {glucose}, Cholesterol: {cholesterol}, Hemoglobin: {hemoglobin}"

        cursor.execute('''
            INSERT INTO lab_reports (patient_id, glucose, cholesterol, hemoglobin, analysis, risk_score)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (patient_id, glucose, cholesterol, hemoglobin, analysis_text, risk))
        conn.commit()

    risk_translated = translations.get(lang, translations["en"]).get(f"risk_{risk}", risk)

    print(f"Calculated risk: {risk} | Translated: {risk_translated}")

    return jsonify({
        "patient": {"name": name, "age": age, "gender": gender},
        "analysis": analysis_text,
        "risk_score": risk_translated
    })

@app.route('/api/upload_lab_batch', methods=['POST'])
def upload_lab_batch():
    data = request.json
    results = []
    with sqlite3.connect(DB) as conn:
        cursor = conn.cursor()
        for entry in data:
            name = entry.get('name')
            age = entry.get('age')
            gender = entry.get('gender')
            glucose = entry.get('glucose')
            cholesterol = entry.get('cholesterol')
            hemoglobin = entry.get('hemoglobin')
            lang = entry.get('lang', 'en')

            if not (name and age and gender and glucose and cholesterol and hemoglobin):
                results.append({"error": "Missing fields", "patient": name})
                continue

            cursor.execute("SELECT id FROM patients WHERE name=? AND age=? AND gender=?", (name, age, gender))
            row = cursor.fetchone()
            if row:
                patient_id = row[0]
            else:
                cursor.execute("INSERT INTO patients (name, age, gender) VALUES (?, ?, ?)", (name, age, gender))
                patient_id = cursor.lastrowid

            risk = analyze_lab_data(glucose, cholesterol, hemoglobin).lower()
            analysis_text = f"Glucose: {glucose}, Cholesterol: {cholesterol}, Hemoglobin: {hemoglobin}"

            cursor.execute('''
                INSERT INTO lab_reports (patient_id, glucose, cholesterol, hemoglobin, analysis, risk_score)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (patient_id, glucose, cholesterol, hemoglobin, analysis_text, risk))
            conn.commit()

            risk_translated = translations.get(lang, translations["en"]).get(f"risk_{risk}", risk)

            results.append({
                "patient": {"name": name, "age": age, "gender": gender},
                "analysis": analysis_text,
                "risk_score": risk_translated
            })
    return jsonify(results)

@app.route('/api/patients', methods=['GET'])
def list_patients():
    lang = request.args.get('lang', 'en')
    with sqlite3.connect(DB) as conn:
        cursor = conn.cursor()
        cursor.execute('''
            SELECT p.id, p.name, p.age, p.gender, lr.id, lr.glucose, lr.cholesterol, lr.hemoglobin, lr.risk_score
            FROM patients p
            LEFT JOIN lab_reports lr ON lr.patient_id = p.id
            ORDER BY p.id DESC, lr.id DESC
        ''')
        rows = cursor.fetchall()
        patients = {}
        for r in rows:
            patient_id = r[0]
            if patient_id not in patients:
                patients[patient_id] = {
                    "id": patient_id,
                    "name": r[1],
                    "age": r[2],
                    "gender": r[3],
                    "lab_reports": []
                }
            if r[4] is not None:
                risk = r[8].lower() if r[8] else None
                risk_translated = translations.get(lang, translations["en"]).get(f"risk_{risk}", risk) if risk else None
                patients[patient_id]["lab_reports"].append({
                    "report_id": r[4],
                    "glucose": r[5],
                    "cholesterol": r[6],
                    "hemoglobin": r[7],
                    "risk_score": risk_translated
                })
    return jsonify(list(patients.values()))

if __name__ == "__main__":
    init_db()
    app.run(debug=True)


@app.route("/chatbase-token")
def get_chatbase_token():
    user = {
        "user_id": 1,
        "email": "test@example.com"
    }

    token = jwt.encode(
        {
            "user_id": user["user_id"],
            "email": user["email"],
            "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=1)
        },
        SECRET,
        algorithm="HS256"
    )

    return {"token": token}
