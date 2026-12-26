import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./history.css"; 

function History() {
    const [historyData, setHistoryData] = useState([]);
    const [compareHistoryData, setCompareHistoryData] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("single");
    const navigate = useNavigate();

    const userEmail = localStorage.getItem("userEmail");

    useEffect(() => {
        const fetchHistory = async () => {
            setLoading(true);
            try {
                const resSingle = await axios.get(`http://localhost:5000/history/${userEmail}`);
                if (resSingle.data.status === "success") {
                    setHistoryData(resSingle.data.history);
                }

                const resCompare = await axios.get(`http://localhost:5000/history/compare/${userEmail}`);
                if (resCompare.data.status === "success") {
                    setCompareHistoryData(resCompare.data.history);
                }
            } catch (error) {
                console.error("History fetch error:", error);
            } finally {
                setLoading(false);
            }
        };

        if (userEmail) fetchHistory();
    }, [userEmail]);

    const formatDateTime = (dateStr) => {
        if(!dateStr) return "";
        const utcDateStr = dateStr.replace(" ", "T") + "Z";
        const date = new Date(utcDateStr);
        return date.toLocaleString('en-IN', {
            day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true
        });
    };

    const capitalizeFilename = (filename) => {
        if (!filename) return "Report";
        return filename.charAt(0).toUpperCase() + filename.slice(1);
    };

    const calculateUrgency = (valuesStr) => {
        if (!valuesStr) return "Normal";
        let values = {};
        try { values = typeof valuesStr === 'string' ? JSON.parse(valuesStr) : valuesStr; } 
        catch (e) { return "Normal"; }

        const ranges = {
            hgb: [13, 17], wbc: [4000, 11000], rbc: [4.5, 5.9], plt: [150000, 450000],
            hct: [38, 50], mcv: [80, 100], mch: [27, 33], mchc: [32, 36],
            rdwsd: [39, 46], rdwcv: [11, 15]
        };

        const safeNumber = (val) => {
            if (!val) return null;
            const match = val.toString().replace(/,/g, "").match(/-?\d+(\.\d+)?/);
            return match ? parseFloat(match[0]) : null;
        };

        let abnormalCount = 0;
        Object.keys(ranges).forEach(key => {
            const valKeys = Object.keys(values);
            const actualKey = valKeys.find(k => k.toLowerCase() === key) || key;
            const num = safeNumber(values[actualKey]);
            if (num !== null && (num < ranges[key][0] || num > ranges[key][1])) {
                abnormalCount++;
            }
        });

        if (abnormalCount === 0) return "Normal";
        if (abnormalCount <= 2) return "Medium";
        return "High";
    };

    return (
        <div className="history-page">
            
            {/* HEADER */}
            <div className="history-header">
                <h1>Patient History Database</h1>
                <button className="back-btn-premium" onClick={() => navigate("/dashboard")}>
                    ← Dashboard
                </button>
            </div>

            {/* TABS SECTION */}
            <div className="history-tabs-container">
                <div className="tabs-wrapper">
                    <button 
                        className={`tab-btn ${activeTab === "single" ? "active" : ""}`}
                        onClick={() => setActiveTab("single")}
                    >
                        📄 Single Reports
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === "compare" ? "active" : ""}`}
                        onClick={() => setActiveTab("compare")}
                    >
                        ⚖️ Comparisons
                    </button>
                </div>
            </div>

            {/* CONTENT AREA */}
            <div style={{ width: '100%' }}>
                {loading ? (
                    <div className="empty-state">Loading your medical records... ⏳</div>
                ) : (
                    <>
                        {/* 🔥 SINGLE REPORTS TAB */}
                        {activeTab === "single" && (
                            historyData.length === 0 ? (
                                <div className="empty-state">
                                    No single report history found. Upload a report to see it here! 📄
                                </div>
                            ) : (
                                <div className="history-grid">
                                    {historyData.map((report, index) => {
                                        const dynamicUrgency = calculateUrgency(report.values);
                                        let parsedValues = {};
                                        try { parsedValues = typeof report.values === 'string' ? JSON.parse(report.values) : report.values; } 
                                        catch (e) { parsedValues = {}; }

                                        return (
                                            <div key={index} className={`history-card ${dynamicUrgency}`}>
                                                <div className="card-top-row">
                                                    <h3 className="card-title">{capitalizeFilename(report.filename)}</h3>
                                                    <div className="card-date">🕒 {formatDateTime(report.date)}</div>
                                                </div>
                                                
                                                <div className={`status-badge ${dynamicUrgency}`}>
                                                    {dynamicUrgency === 'Normal' ? '✔ Safe & Healthy' : `⚠ ${dynamicUrgency} Risk Level`}
                                                </div>

                                                <button 
                                                    className="view-btn single"
                                                    onClick={() => navigate("/result", { state: { urgency: dynamicUrgency, values: parsedValues } })}
                                                >
                                                    View Full Report
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )
                        )}

                        {/* 🔥 COMPARE REPORTS TAB */}
                        {activeTab === "compare" && (
                            compareHistoryData.length === 0 ? (
                                <div className="empty-state">
                                    No comparison history found. Compare two reports to see them here! ⚖️
                                </div>
                            ) : (
                                <div className="history-grid">
                                    {compareHistoryData.map((comp, index) => {
                                        let parsedResult = {};
                                        try { parsedResult = typeof comp.result_data === 'string' ? JSON.parse(comp.result_data) : comp.result_data; } 
                                        catch (e) { parsedResult = {}; }

                                        return (
                                            <div key={index} className="history-card Compare">
                                                <div className="card-top-row">
                                                    <span className="compare-tag">Comparison Match</span>
                                                    <div className="card-date">🕒 {formatDateTime(comp.date)}</div>
                                                </div>
                                                
                                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                                    <h3 className="card-title" style={{ color: '#93c5fd' }}>{capitalizeFilename(comp.filename1)}</h3>
                                                    <div className="vs-badge">VS</div>
                                                    <h3 className="card-title" style={{ color: '#93c5fd' }}>{capitalizeFilename(comp.filename2)}</h3>
                                                </div>

                                                <button 
                                                    className="view-btn compare"
                                                    style={{ marginTop: '25px' }}
                                                    onClick={() => navigate("/compare-result", { state: { result: parsedResult } })}
                                                >
                                                    View Comparison Results
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default History;