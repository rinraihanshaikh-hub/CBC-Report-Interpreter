import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./result.css";
import jsPDF from "jspdf";

// ==========================================
// 🔥 VISUAL GAUGE COMPONENT
// ==========================================
const VisualGauge = ({ value, range, status }) => {
  if (value === null || value === undefined) {
    return (
      <div className="gauge-container">
        <div className="gauge-bar" style={{ width: "0%" }}></div>
      </div>
    );
  }

  const [min, max] = range;
  const lowerBound = min * 0.6; 
  const upperBound = max * 1.4;
  let percentage = ((value - lowerBound) / (upperBound - lowerBound)) * 100;
  
  percentage = Math.min(Math.max(percentage, 5), 95);

  const color = status === "normal" ? "#34d399" : status === "low" ? "#60a5fa" : "#f87171";

  return (
    <div className="gauge-container">
      <div 
        className="gauge-bar" 
        style={{ 
          width: `${percentage}%`, 
          background: color, 
          boxShadow: `0 0 10px ${color}80` 
        }}
      ></div>
    </div>
  );
};

// ==========================================
// 🔥 MAIN RESULT PAGE
// ==========================================
function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const data = location.state;

  if (!data || !data.values) {
    return (
      <div style={{ color: "white", padding: "100px", textAlign: "center", minHeight: "100vh", background: "#01161a" }}>
        <h2>No Medical Data Found</h2>
        <p style={{ color: "#8faec2", marginBottom: "20px" }}>Please upload a report from the dashboard first.</p>
        <button 
          onClick={() => navigate("/dashboard")} 
          style={{ padding: "12px 30px", borderRadius: "20px", border: "none", background: "#14b8a6", color: "white", cursor: "pointer", fontWeight: "bold" }}
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  const { values } = data;

  const safeNumber = (val) => {
    if (val === null || val === undefined || val === "") return null;
    if (typeof val === "number") return val;
    const str = val.toString().replace(/,/g, "");
    const match = str.match(/-?\d+(\.\d+)?/);
    return match ? parseFloat(match[0]) : null;
  };

  const medicalInfo = {
    hgb: { full: "Hemoglobin", range: [13, 17], unit: "g/dL", def: "Carries oxygen in blood", high: "May indicate dehydration or lung disease.", low: "Suggests possible Anemia." },
    wbc: { full: "White Blood Cells", range: [4000, 11000], unit: "cells/mcL", def: "Fights infection and disease", high: "Indicates infection, stress, or inflammation.", low: "Weak immune system, bone marrow issues." },
    rbc: { full: "Red Blood Cells", range: [4.5, 5.9], unit: "mil/mcL", def: "Transports oxygen to tissues", high: "Risk of blood thickening, dehydration.", low: "Low oxygen supply to body." },
    plt: { full: "Platelets", range: [150000, 450000], unit: "cells/mcL", def: "Helps in blood clotting", high: "High clotting risk, possible inflammation.", low: "High bleeding risk, easy bruising." },
    hct: { full: "Hematocrit", range: [38, 50], unit: "%", def: "Percentage of volume of RBC in blood", high: "Indicates dehydration or polycythemia.", low: "Indicates Anemia or vitamin deficiency." },
    mcv: { full: "MCV", range: [80, 100], unit: "fL", def: "Average size of your Red Blood Cells", high: "Macrocytic Anemia (Vitamin B12 deficiency).", low: "Microcytic Anemia (Iron deficiency)." },
    mch: { full: "MCH", range: [27, 33], unit: "pg", def: "Amount of Hemoglobin per RBC", high: "Macrocytic Anemia.", low: "Iron deficiency Anemia." },
    mchc: { full: "MCHC", range: [32, 36], unit: "g/dL", def: "Concentration of Hemoglobin in RBC", high: "Spherocytosis risk or severe burns.", low: "Iron deficiency Anemia." },
    rdwsd: { full: "RDW-SD", range: [39, 46], unit: "fL", def: "Variation in Red Blood Cell size", high: "Mixed Anemia risk or recent hemorrhage.", low: "Usually normal, no clinical concern." },
    rdwcv: { full: "RDW-CV", range: [11, 15], unit: "%", def: "Variation in RBC size (Percentage)", high: "Iron deficiency, Folate, or B12 deficiency.", low: "Usually normal, no clinical concern." }
  };

  const getStatus = (key, value) => {
    const num = safeNumber(value);
    const info = medicalInfo[key];
    if (!info || num === null) return "normal";
    
    if (num < info.range[0]) return "low";
    if (num > info.range[1]) return "high";
    return "normal";
  };

  // ================= 🔥 ENHANCED AI ENGINE =================
  const analyzeReport = (vals) => {
    let abnormalCount = 0;
    
    let possibleConditions = new Set();
    let symptoms = new Set();
    let management = new Set();
    let precautions = new Set();

    Object.keys(medicalInfo).forEach(key => {
      const valKeys = Object.keys(vals);
      const actualKey = valKeys.find(k => k.toLowerCase() === key) || key;
      const rawVal = vals[actualKey];
      
      const status = getStatus(key, rawVal);
      if (status !== "normal") {
        abnormalCount++;

        if (['hgb', 'rbc', 'hct'].includes(key)) {
          if (status === 'low') {
            possibleConditions.add("Anemia (Iron or Vitamin deficiency)");
            symptoms.add("Fatigue, weakness, pale skin, shortness of breath");
            management.add("Increase iron-rich foods (spinach, lentils, meat) and Vitamin C");
            precautions.add("Avoid tea/coffee with meals as it blocks iron absorption");
          } else {
            possibleConditions.add("Polycythemia or Dehydration");
            symptoms.add("Headaches, dizziness, blurred vision");
            management.add("Increase daily water intake significantly");
            precautions.add("Avoid smoking and limit alcohol consumption");
          }
        }

        if (key === 'wbc') {
          if (status === 'high') {
            possibleConditions.add("Bacterial/Viral Infection or Inflammation");
            symptoms.add("Fever, chills, body ache, or swollen lymph nodes");
            management.add("Prioritize deep rest, fluids, and consult for antibiotics if bacterial");
            precautions.add("Monitor body temperature closely");
          } else {
            possibleConditions.add("Leukopenia (Weakened Immune System)");
            symptoms.add("Frequent infections, slow healing, mouth ulcers");
            management.add("Consume immunity-boosting foods (citrus fruits, zinc-rich foods)");
            precautions.add("Practice strict hand hygiene and avoid crowded places");
          }
        }

        if (key === 'plt') {
          if (status === 'low') {
            possibleConditions.add("Thrombocytopenia (Low Clotting Ability)");
            symptoms.add("Easy bruising, prolonged bleeding from cuts, bleeding gums");
            management.add("Include Vitamin K rich foods (leafy greens) to support blood health");
            precautions.add("Use a soft toothbrush and avoid activities risking injury");
          } else {
            possibleConditions.add("Thrombocytosis (High Clotting Risk)");
            symptoms.add("Unexplained headaches, numbness in hands/feet");
            management.add("Stay physically active to maintain good blood circulation");
            precautions.add("Stay well-hydrated to prevent blood thickening");
          }
        }

        if (['mcv', 'mch'].includes(key)) {
          if (status === 'low') {
             possibleConditions.add("Microcytic Anemia (Iron Deficiency suspected)");
          } else {
             possibleConditions.add("Macrocytic Anemia (B12 or Folate Deficiency suspected)");
             management.add("Add B12 sources (eggs, dairy, fortified cereals) to your diet");
          }
        }
      }
    });

    let urgency = "Normal";
    let summary = "";

    if (abnormalCount === 0) {
      urgency = "Normal";
      summary = "Excellent news! All your CBC parameters are perfectly within the healthy optimal range. Your vitals are highly stable.";
      management.add("Continue your current balanced diet.");
      management.add("Maintain regular physical exercise.");
      precautions.add("Ensure 7-8 hours of sleep and stay hydrated.");
    } else if (abnormalCount <= 2) {
      urgency = "Medium";
      summary = `We detected ${abnormalCount} parameter(s) slightly outside the standard range. This is usually manageable with lifestyle adjustments, but requires monitoring.`;
      precautions.add("Consider discussing this report in your next routine checkup.");
    } else {
      urgency = "High";
      summary = `Attention: ${abnormalCount} parameters are significantly outside the healthy range. This pattern requires proper medical evaluation to rule out underlying conditions.`;
      precautions.add("Consult a physician or hematologist promptly.");
      precautions.add("Do not start heavy supplements without medical advice.");
    }

    return { 
      urgency, 
      summary, 
      abnormalCount,
      conditions: Array.from(possibleConditions),
      symptoms: Array.from(symptoms),
      management: Array.from(management),
      precautions: Array.from(precautions)
    };
  };

  const ai = analyzeReport(values);

  // ================= 📄 ULTRA-PREMIUM PDF DOWNLOAD LOGIC =================
  const downloadPDF = () => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    let y = 0;

    // 1. 🟦 DARK PREMIUM HEADER
    pdf.setFillColor(15, 23, 42); 
    pdf.rect(0, 0, 210, 40, 'F');
    
    pdf.setTextColor(20, 184, 166); 
    pdf.setFontSize(24);
    pdf.setFont("helvetica", "bold");
    pdf.text("AI Based CBC Analysis", 20, 22);
    
    pdf.setTextColor(148, 163, 184); 
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "normal");
    pdf.text("AI-POWERED DIAGNOSTIC INSIGHTS", 20, 29);
    
    const today = new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    pdf.text(`Report Date: ${today}`, 145, 22);

    y = 50;

    // 2. 🛡️ PREMIUM RISK STATUS BADGE
    const isNormal = ai.urgency === "Normal";
    const isMedium = ai.urgency === "Medium";
    
    let themeColor = [220, 38, 38]; // High (Red)
    let bgColor = [254, 242, 242];
    let statusLabel = "HIGH RISK DETECTED";
    let iconChar = "!";

    if (isNormal) {
      themeColor = [16, 185, 129]; // Safe (Green)
      bgColor = [240, 253, 244];
      statusLabel = "SAFE & HEALTHY";
      iconChar = "L"; // Tick mark equivalent in font
    } else if (isMedium) {
      themeColor = [245, 158, 11]; // Medium (Amber)
      bgColor = [255, 251, 235];
      statusLabel = "MODERATE RISK STATUS";
      iconChar = "!";
    }

    // Badge Background & Border
    pdf.setFillColor(...bgColor);
    pdf.setDrawColor(...themeColor);
    pdf.setLineWidth(0.8);
    pdf.roundedRect(20, y, 170, 32, 4, 4, 'FD');

    // Left Icon Circle
    pdf.setFillColor(...themeColor);
    pdf.circle(35, y + 16, 9, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(14);
    pdf.text(iconChar, 33.5, y + 18.5);

    // Label Text
    pdf.setTextColor(100, 116, 139);
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "bold");
    pdf.text("OVERALL HEALTH ASSESSMENT", 48, y + 11);

    // Primary Status Text
    pdf.setTextColor(...themeColor);
    pdf.setFontSize(18);
    pdf.setFont("helvetica", "bold");
    pdf.text(statusLabel, 48, y + 21);
    
    y += 45;

    // 3. 🧠 AI CLINICAL SUMMARY
    pdf.setTextColor(15, 23, 42); 
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text("AI Summary", 20, y);
    y += 8;

    pdf.setFontSize(10.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(51, 65, 85);
    const splitSummary = pdf.splitTextToSize(ai.summary, 170);
    pdf.text(splitSummary, 20, y);
    y += (splitSummary.length * 5.5) + 12;

    // 4. 📊 DATA TABLE HEADER
    pdf.setFillColor(20, 184, 166); 
    pdf.rect(20, y, 170, 10, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "bold");
    pdf.text("PARAMETER", 25, y + 6.5);
    pdf.text("RESULT", 85, y + 6.5);
    pdf.text("NORMAL RANGE", 125, y + 6.5);
    pdf.text("STATUS", 170, y + 6.5);
    y += 16;

    // 5. 📉 DATA ROWS
    Object.keys(medicalInfo).forEach((key, index) => {
      if (y > 270) { pdf.addPage(); y = 20; }

      const valKeys = Object.keys(values);
      const actualKey = valKeys.find(k => k.toLowerCase() === key) || key;
      const rawVal = values[actualKey];
      const info = medicalInfo[key];
      const displayValue = rawVal || "N/A";
      const status = getStatus(key, rawVal);

      if (index % 2 === 0) {
        pdf.setFillColor(248, 250, 252);
        pdf.rect(20, y - 5, 170, 10, 'F');
      }

      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(9.5);
      pdf.setFont("helvetica", "bold");
      pdf.text(`${info.full}`, 25, y + 2);
      
      pdf.setFont("helvetica", "normal");
      pdf.text(`${displayValue} ${info.unit}`, 85, y + 2);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`[${info.range[0]} - ${info.range[1]}]`, 125, y + 2);
      
      if(status !== "normal") {
        pdf.setTextColor(220, 38, 38);
        pdf.setFont("helvetica", "bold");
      } else {
        pdf.setTextColor(16, 185, 129);
        pdf.setFont("helvetica", "bold");
      }
      pdf.text(status.toUpperCase(), 170, y + 2);
      
      y += 10;
    });

    // 6. 🛡️ RECOMMENDATIONS
    y += 10;
    if (y > 240) { pdf.addPage(); y = 20; }
    
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(13);
    pdf.setFont("helvetica", "bold");
    pdf.text("Personalized Health Guidance", 20, y);
    y += 8;

    pdf.setFontSize(9.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(71, 85, 105);

    const allTips = [...ai.management, ...ai.precautions];
    allTips.slice(0, 6).forEach((tip) => {
      if (y > 280) { pdf.addPage(); y = 20; }
      const splitTip = pdf.splitTextToSize(`• ${tip}`, 170);
      pdf.text(splitTip, 22, y);
      y += (splitTip.length * 5);
    });

    // 7. ⚠ FOOTER
    pdf.setFontSize(8);
    pdf.setTextColor(148, 163, 184);
    pdf.text("This is an AI-generated analysis. Please consult a certified Doctor for clinical decisions.", 105, 288, { align: "center" });

    pdf.save(`CBC_Analysis_${today.replace(/[/, :]/g, "_")}.pdf`);
  };

  return (
    <div className="result-page">
      
      {/* HEADER */}
      <div className="result-header">
        <h1>Clinical Analysis</h1>
        <button onClick={() => navigate("/dashboard")}>← Dashboard</button>
      </div>

      {/* TOP BANNERS */}
      <div className="banners-wrapper">
        
        <div className={`risk-banner ${ai.urgency.toLowerCase()}`}>
          <div className="risk-icon">{ai.urgency === "Normal" ? "✔" : "⚠"}</div>
          <div className="risk-text">
            <h2>{ai.urgency === "Normal" ? "Safe & Healthy" : `${ai.urgency} Risk Status`}</h2>
            <p>{ai.urgency === "Normal" ? "All your vitals are perfectly stable." : "Please review the flagged findings below."}</p>
          </div>
        </div>

        {/* 🔥 NEW ULTRA-PREMIUM AI INSIGHT SECTION */}
        <div className="ai-clean-section">
          <div className="ai-title">✨ AI Clinical Insights</div>
          <p className="ai-summary">{ai.summary}</p>
          
          <div className="ai-detailed-insights">
            {ai.abnormalCount > 0 ? (
              <>
                {ai.conditions.length > 0 && (
                  <div className="insight-group">
                    <h4><span className="icon-wrapper">🩸</span> Possible Conditions</h4>
                    <ul className="insight-list">
                      {ai.conditions.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  </div>
                )}
                {ai.symptoms.length > 0 && (
                  <div className="insight-group">
                    <h4><span className="icon-wrapper">🤒</span> Symptoms to Monitor</h4>
                    <ul className="insight-list">
                      {ai.symptoms.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  </div>
                )}
                {ai.management.length > 0 && (
                  <div className="insight-group">
                    <h4><span className="icon-wrapper">🥗</span> Diet & Management</h4>
                    <ul className="insight-list">
                      {ai.management.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  </div>
                )}
                {ai.precautions.length > 0 && (
                  <div className="insight-group">
                    <h4><span className="icon-wrapper">🛡️</span> Precautions</h4>
                    <ul className="insight-list">
                      {ai.precautions.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              // Healthy State Layout
              <div className="insight-group" style={{ gridColumn: '1 / -1' }}>
                <h4><span className="icon-wrapper">🌟</span> General Wellness Recommendations</h4>
                <ul className="insight-list">
                  {ai.management.map((item, i) => <li key={i}>{item}</li>)}
                  {ai.precautions.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* FULL 10-COMPONENT GRID */}
      <div className="result-grid">
        {Object.entries(medicalInfo).map(([key, info]) => {
          const valKeys = Object.keys(values);
          const actualKey = valKeys.find(k => k.toLowerCase() === key) || key;
          const val = values[actualKey];
          
          const status = getStatus(key, val);

          return (
            <div className={`result-card ${status}`} key={key}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '600', letterSpacing: '0.5px' }}>
                  {info.full.toUpperCase()}
                </span>
                <span className="status-pill">{status}</span>
              </div>
              
              <div className="value-row">
                <span className="value">{val === null || val === undefined || val === "" ? "N/A" : val}</span>
                <span style={{ fontSize: '15px', color: '#64748b', fontWeight: '500' }}>{info.unit}</span>
              </div>
              
              <VisualGauge value={safeNumber(val)} range={info.range} status={status} />
              
              <div style={{ marginTop: '15px', fontSize: '12px', color: '#cbd5e1' }}>
                <strong>Normal Range:</strong> {info.range[0]} - {info.range[1]} {info.unit}
              </div>

              {/* 🔥 NEW MEDICAL INFO BOX */}
              <div className="medical-info-box">
                <div className="info-def">
                  <strong>🧬 Role:</strong> {info.def}
                </div>
                <div className="info-high-low">
                  <div className={`info-line ${status === 'high' ? 'active-high' : ''}`}>
                    <span className="icon">⬆️ High:</span> {info.high}
                  </div>
                  <div className={`info-line ${status === 'low' ? 'active-low' : ''}`}>
                    <span className="icon">⬇️ Low:</span> {info.low}
                  </div>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* PDF DOWNLOAD BUTTON */}
      <div className="pdf-btn-wrapper">
        <button onClick={downloadPDF} className="pdf-btn">
          Download Full Report (PDF)
        </button>
      </div>

      {/* WARNING DISCLAIMER */}
      <div className="bottom-disclaimer">
        <strong>⚠ Important Disclaimer:</strong> This report is generated by an Artificial Intelligence system analyzing your CBC inputs. It is strictly for informational purposes and does not constitute a formal medical diagnosis. Always consult a certified healthcare professional before making any health or dietary decisions.
      </div>

    </div>
  );
}

export default ResultPage;