import { useNavigate } from "react-router-dom";
import React, { useState } from "react";
import axios from "axios";
import "./compare.css";

function Compare() {
  const navigate = useNavigate();
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);

const handleCompare = async () => {
    if (!file1 || !file2) {
      alert("Select both reports");
      return;
    }

    const formData = new FormData();
    formData.append("file1", file1);
    formData.append("file2", file2);
    
    // 🔥 YEH 2 NAYI LINES ADD KI HAIN (Email bhejne ke liye)
    const userEmail = localStorage.getItem("userEmail");
    if (userEmail) formData.append("email", userEmail);

    try {
      const res = await axios.post("http://localhost:5000/compare", formData);
      navigate("/compare-result", {
        state: { result: res.data.comparison }
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="compare-container">

      {/* 🔙 Back */}
      <button className="back-btn" onClick={() => window.history.back()}>
        ← Back
      </button>

      <h1>Compare CBC Reports</h1>

      <div className="compare-card">

        <div className="compare-grid">

          {/* Report 1 */}
          <div className="file-section">
            <p>Report 1</p>

            <label className="file-upload">
              Choose File
              <input type="file" onChange={(e) => setFile1(e.target.files[0])} />
            </label>

            <span className="file-name">
              {file1 ? file1.name : "No file selected"}
            </span>
          </div>

          {/* 🔥 Divider Glow */}
          <div className="divider"></div>

          {/* Report 2 */}
          <div className="file-section">
            <p>Report 2</p>

            <label className="file-upload">
              Choose File
              <input type="file" onChange={(e) => setFile2(e.target.files[0])} />
            </label>

            <span className="file-name">
              {file2 ? file2.name : "No file selected"}
            </span>
          </div>

        </div>

        <button className="compare-btn" onClick={handleCompare}>
          Compare Reports
        </button>

      </div>

    </div>
  );
}

export default Compare;