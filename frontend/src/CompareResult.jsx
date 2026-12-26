import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

function CompareResult() {
    const location = useLocation();
    const navigate = useNavigate();

    // 🔥 CORRECT DATA EXTRACTION: Aapka Compare.jsx isko 'result' key me bhejta hai
    const result = location.state?.result;

    if (!result) {
        return (
            <div className="compare-page result-error">
                <div className="upload-top header-premium">
                    <h1>Comparison Analysis</h1>
                    <button className="back-btn-premium" onClick={() => navigate("/compare")}>
                        ← Back
                    </button>
                </div>
                <div className="error-card-premium">
                    <p>Something went wrong. Please make sure you selected two reports to compare.</p>
                </div>
            </div>
        );
    }

    // Metric names and units mapping
    const getMetricDetails = (metricKey) => {
        const lowerMetric = metricKey.toLowerCase();
        const metricMap = {
            hgb: { name: "Hemoglobin", unit: "g/dL" },
            wbc: { name: "White Blood Cells", unit: "cells/mcL" },
            rbc: { name: "Red Blood Cells", unit: "mil/mcL" },
            plt: { name: "Platelets", unit: "cells/mcL" },
            hct: { name: "Hematocrit", unit: "%" },
            mcv: { name: "MCV", unit: "fL" },
            mch: { name: "MCH", unit: "pg" },
            mchc: { name: "MCHC", unit: "g/dL" },
            rdwsd: { name: "RDW-SD", unit: "fL" },
            rdwcv: { name: "RDW-CV", unit: "%" },
        };
        return metricMap[lowerMetric] || { name: metricKey, unit: "" };
    };

    // Safe number conversion
    const safeNumber = (val) => {
        if (val === null || val === undefined || val === "" || val === "N/A") return null;
        const match = val.toString().replace(/,/g, "").match(/-?\d+(\.\d+)?/);
        return match ? parseFloat(match[0]) : null;
    };

    // Dynamic class calculation based on range
    const getStatusClass = (value, range) => {
        const numValue = safeNumber(value);
        if (!range || numValue === null) return "normal-premium";
        if (numValue < range[0]) return "low-premium";
        if (numValue > range[1]) return "high-premium";
        return "normal-premium";
    };

    return (
        <div className="compare-page premium-theme">
            <div className="upload-top header-premium">
                <div className="header-title-section">
                    <h1>Detailed Report Comparison</h1>
                    <p className="subtitle-premium">Analyzing your health metrics side-by-side</p>
                </div>
                <button className="back-btn-premium" onClick={() => navigate("/dashboard")}>
                    ← Dashboard
                </button>
            </div>

            <div className="comparison-content-premium">
                <div className="comparison-header-labels-premium">
                    <div className="metric-col">Metric</div>
                    <div className="report-col">Report 1 Value</div>
                    <div className="comparison-col">Visual Comparison</div>
                    <div className="report-col">Report 2 Value</div>
                </div>

                <div className="comparison-results-list-premium">
                    {/* 🔥 USING CORRECT MAPPING LOGIC OVER 'result' OBJECT */}
                    {Object.entries(result).map(([metric, data]) => {
                        const details = getMetricDetails(metric);
                        const val1 = data.report1;
                        const val2 = data.report2;
                        const range = data.normal_range || null;

                        const status1 = getStatusClass(val1, range);
                        const status2 = getStatusClass(val2, range);

                        return (
                            <div key={metric} className="comparison-row-premium">
                                <div className="metric-info-premium metric-col">
                                    <div className="metric-icon-wrapper-premium">✦</div>
                                    <div className="metric-text-wrapper-premium">
                                        <span className="metric-name-premium">{details.name}</span>
                                        <span className="metric-unit-premium">{details.unit}</span>
                                    </div>
                                </div>
                                
                                <div className={`value-panel-premium report-col ${status1}`}>
                                    <span className="value-premium">{val1}</span>
                                    <span className="status-label-premium">
                                        {status1 === 'normal-premium' ? 'Safe & Healthy' : status1.replace('-premium', '').toUpperCase()}
                                    </span>
                                </div>

                                <div className="comparison-visual-premium comparison-col">
                                    {range ? (
                                        <div className="range-visual-wrapper-premium">
                                            <div className="range-bar-premium">
                                                <div className="range-indicator-premium low-end"></div>
                                                <div className="range-indicator-premium high-end"></div>
                                                <span className={`value-indicator-premium v1 ${status1}`}></span>
                                                <span className={`value-indicator-premium v2 ${status2}`}></span>
                                            </div>
                                            <div className="range-labels-premium">
                                                <span>{range[0]}</span>
                                                <span>-Normal-</span>
                                                <span>{range[1]}</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="no-range-premium">N/A Range</span>
                                    )}
                                </div>

                                <div className={`value-panel-premium report-col ${status2}`}>
                                    <span className="value-premium">{val2}</span>
                                    <span className="status-label-premium">
                                        {status2 === 'normal-premium' ? 'Safe & Healthy' : status2.replace('-premium', '').toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default CompareResult;