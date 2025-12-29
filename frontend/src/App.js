import React, { useState, useEffect } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const LANGS = {
  en: "English",
  fr: "Français",
  ta: "தமிழ்",
  hi: "हिन्दी",
  ja: "日本語",
  zh: "中文",
};

const translations = {
  en: {
    title: "LabInsight - AI-Based Lab Report Analyzer & Risk Scorer",
    name: "Patient Name",
    age: "Age",
    gender: "Gender",
    glucose: "Glucose",
    cholesterol: "Cholesterol",
    hemoglobin: "Hemoglobin",
    male: "Male",
    female: "Female",
    submit: "Analyze",
    selectLang: "Select Language",
    riskScore: "Risk Score",
    analysis: "Analysis",
    patientsList: "All Patients",
    addPatient: "Add Patient",
    removePatient: "Remove Patient",
  },
  fr: {
    title: "LabInsight - Analyseur de rapport de laboratoire basé sur l'IA & Score de risque",
    name: "Nom du patient",
    age: "Âge",
    gender: "Sexe",
    glucose: "Glucose",
    cholesterol: "Cholestérol",
    hemoglobin: "Hémoglobine",
    male: "Masculin",
    female: "Féminin",
    submit: "Analyser",
    selectLang: "Choisir la langue",
    riskScore: "Score de risque",
    analysis: "Analyse",
    patientsList: "Tous les patients",
    addPatient: "Ajouter un patient",
    removePatient: "Supprimer le patient",
  },
  ta: {
    title: "LabInsight - செயற்கை நுண்ணறிவுத் தொழில்நுட்பத்துடன் ஆய்வறிக்கை பகுப்பாய்வு மற்றும் அபாய மதிப்பீடு",
    name: "நோயாளியின் பெயர்",
    age: "வயது",
    gender: "பாலினம்",
    glucose: "குளுக்கோஸ்",
    cholesterol: "கொலஸ்ட்ரால்",
    hemoglobin: "ஹீமோகுளோபின்",
    male: "ஆண்",
    female: "பெண்",
    submit: "பகுப்பாய்வு",
    selectLang: "மொழியை தேர்ந்தெடுக்கவும்",
    riskScore: "அபாய மதிப்பெண்",
    analysis: "பகுப்பாய்வு",
    patientsList: "அனைத்து நோயாளிகள்",
    addPatient: "நோயாளரைச் சேர்க்கவும்",
    removePatient: "நோயாளரை நீக்கவும்",
  },
  hi: {
    title: "LabInsight - एआई-आधारित लैब रिपोर्ट विश्लेषक और जोखिम स्कोरर",
    name: "मरीज का नाम",
    age: "आयु",
    gender: "लिंग",
    glucose: "ग्लूकोज",
    cholesterol: "कोलेस्ट्रॉल",
    hemoglobin: "हीमोग्लोबिन",
    male: "पुरुष",
    female: "महिला",
    submit: "विश्लेषण करें",
    selectLang: "भाषा चुनें",
    riskScore: "जोखिम स्कोर",
    analysis: "विश्लेषण",
    patientsList: "सभी मरीज",
    addPatient: "मरीज जोड़ें",
    removePatient: "मरीज हटाएं",
  },
  ja: {
    title: "LabInsight - AIベースの検査レポート分析とリスク評価",
    name: "患者名",
    age: "年齢",
    gender: "性別",
    glucose: "グルコース",
    cholesterol: "コレステロール",
    hemoglobin: "ヘモグロビン",
    male: "男性",
    female: "女性",
    submit: "分析する",
    selectLang: "言語を選択",
    riskScore: "リスクスコア",
    analysis: "分析",
    patientsList: "すべての患者",
    addPatient: "患者を追加",
    removePatient: "患者を削除",
  },
  zh: {
    title: "LabInsight - 基于AI的实验报告分析和风险评分",
    name: "患者姓名",
    age: "年龄",
    gender: "性别",
    glucose: "血糖",
    cholesterol: "胆固醇",
    hemoglobin: "血红蛋白",
    male: "男",
    female: "女",
    submit: "分析",
    selectLang: "选择语言",
    riskScore: "风险评分",
    analysis: "分析",
    patientsList: "所有患者",
    addPatient: "添加患者",
    removePatient: "删除患者",
  },
};

const API_URL = "http://localhost:5000";

export default function App() {
  const [lang, setLang] = useState("en");
  const [patients, setPatients] = useState([
    { name: "", age: "", gender: "male", glucose: "", cholesterol: "", hemoglobin: "" },
  ]);
  const [allPatients, setAllPatients] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/patients?lang=${lang}`)
      .then((res) => res.json())
      .then(setAllPatients)
      .catch(console.error);
  }, [lang]);

  function handleAddPatient() {
    setPatients([...patients, { name: "", age: "", gender: "male", glucose: "", cholesterol: "", hemoglobin: "" }]);
  }

  function handleRemovePatient(index) {
    setPatients(patients.filter((_, i) => i !== index));
  }

  function handleChange(index, field, value) {
    const newPatients = [...patients];
    newPatients[index][field] = value;
    setPatients(newPatients);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    for (const p of patients) {
      if (!p.name || !p.age || !p.gender || !p.glucose || !p.cholesterol || !p.hemoglobin) {
        alert("Please fill all fields for all patients.");
        return;
      }
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/upload_lab_batch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          patients.map((p) => ({
            ...p,
            age: Number(p.age),
            glucose: Number(p.glucose),
            cholesterol: Number(p.cholesterol),
            hemoglobin: Number(p.hemoglobin),
            lang,
          }))
        ),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${errorText}`);
      }

      await response.json();

      setPatients([{ name: "", age: "", gender: "male", glucose: "", cholesterol: "", hemoglobin: "" }]);

      fetch(`${API_URL}/api/patients?lang=${lang}`)
        .then((res) => res.json())
        .then(setAllPatients)
        .catch(console.error);
    } catch (err) {
      alert("Error submitting data: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const t = translations[lang];

  const getRiskColor = (risk) => {
    if (!risk) return "black";
    if (risk.toLowerCase().includes("high")) return "red";
    if (risk.toLowerCase().includes("medium")) return "green";
    if (risk.toLowerCase().includes("low")) return "orange";
    return "black";
  };


  return (
    <div style={{ maxWidth: 900, margin: "auto", padding: 20 }}>
      <h1>{t.title}</h1>

      <label>
        {t.selectLang}:{" "}
        <select value={lang} onChange={(e) => setLang(e.target.value)}>
          {Object.entries(LANGS).map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <form onSubmit={handleSubmit} style={{ marginTop: 20, marginBottom: 40 }}>
        {patients.map((patient, i) => (
          <fieldset key={i} style={{ border: "1px solid #ccc", padding: 10, marginBottom: 10 }}>
            <legend>
              {t.name} - {i + 1}
            </legend>

            <label>
              {t.name}:{" "}
              <input
                type="text"
                value={patient.name}
                onChange={(e) => handleChange(i, "name", e.target.value)}
                required
              />
            </label>{" "}
            <label>
              {t.age}:{" "}
              <input
                type="number"
                min="0"
                value={patient.age}
                onChange={(e) => handleChange(i, "age", e.target.value)}
                required
              />
            </label>{" "}
            <label>
              {t.gender}:{" "}
              <select
                value={patient.gender}
                onChange={(e) => handleChange(i, "gender", e.target.value)}
              >
                <option value="male">{t.male}</option>
                <option value="female">{t.female}</option>
              </select>
            </label>
            <br />
            <label>
              {t.glucose}:{" "}
              <input
                type="number"
                step="any"
                value={patient.glucose}
                onChange={(e) => handleChange(i, "glucose", e.target.value)}
                required
              />
            </label>{" "}
            <label>
              {t.cholesterol}:{" "}
              <input
                type="number"
                step="any"
                value={patient.cholesterol}
                onChange={(e) => handleChange(i, "cholesterol", e.target.value)}
                required
              />
            </label>{" "}
            <label>
              {t.hemoglobin}:{" "}
              <input
                type="number"
                step="any"
                value={patient.hemoglobin}
                onChange={(e) => handleChange(i, "hemoglobin", e.target.value)}
                required
              />
            </label>
            <br />
            {patients.length > 1 && (
              <button type="button" onClick={() => handleRemovePatient(i)} style={{ marginTop: 10 }}>
                {t.removePatient}
              </button>
            )}
          </fieldset>
        ))}

        <button type="button" onClick={handleAddPatient}>
          {t.addPatient}
        </button>{" "}
        <button type="submit">{t.submit}</button>
      </form>

      {loading && <p>Analyzing reports...</p>}

      <h2>{t.patientsList}</h2>
      {allPatients.length === 0 && <p>No patient data available.</p>}
      {allPatients.map((patient, i) => (
            <div key={i} style={{ border: "1px solid #eee", marginBottom: 20, padding: 10 }}>
            <strong>{patient.name}</strong> ({patient.age} years, {patient.gender})<br />
            {t.glucose}: {patient.lab_reports?.[0]?.glucose}, {t.cholesterol}: {patient.lab_reports?.[0]?.cholesterol}, {t.hemoglobin}: {patient.lab_reports?.[0]?.hemoglobin}
            <br />
            {t.riskScore}:{" "}
            <span style={{ color: getRiskColor(patient.lab_reports?.[0]?.risk_score), fontWeight: "bold" }}>
              {patient.lab_reports?.[0]?.risk_score || "N/A"}
            </span>
            <br />
            {t.analysis}:{" "}
            {patient.lab_reports?.[0]?.risk_score?.toLowerCase().includes("high") ? (
              <span style={{ color: "red", fontWeight: "bold" }}>Danger</span>
            ) : patient.lab_reports?.[0]?.risk_score?.toLowerCase().includes("medium") ? (
              <span style={{ color: "green", fontWeight: "bold" }}>Safe</span>
            ) : patient.lab_reports?.[0]?.risk_score?.toLowerCase().includes("low") ? (
              <span style={{ color: "orange", fontWeight: "bold" }}>Moderate Risk</span>
            ) : (
              patient.lab_reports?.[0]?.analysis || "No analysis available."
            )}


            <div style={{ marginTop: 10 }}>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={patient.lab_reports || []}>
                  <XAxis dataKey="report_id" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="glucose" fill="#8884d8" />
                  <Bar dataKey="cholesterol" fill="#82ca9d" />
                  <Bar dataKey="hemoglobin" fill="#ffc658" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
      ))}
    </div>
  );
}