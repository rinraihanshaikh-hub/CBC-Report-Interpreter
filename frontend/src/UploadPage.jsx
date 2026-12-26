import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./upload.css";

function UploadPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // 🔥 FILE SELECT
  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    console.log("Selected file:", selected);
    setFile(selected);
  };

  // 🔥 UPLOAD FUNCTION
  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first 📄");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const userEmail = localStorage.getItem("userEmail");
    formData.append("email", userEmail);

    console.log("Bhejne wala Email:", userEmail);

    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:5000/analyze",
        formData
      );

      console.log("API Response:", res.data);

      if (res.data.status === "success") {
        // 🔥 REDIRECT TO RESULT PAGE
        navigate("/result", { state: res.data });
      } else {
        alert(res.data.message || "Something went wrong");
      }

    } catch (err) {
      console.log("ERROR:", err);

      if (err.response) {
        alert(err.response.data.message);
      } else {
        alert("Server error ⚠️");
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-page">

      {/* 🔥 HEADER */}
      <button className="back-btn" onClick={() => navigate("/dashboard")}>
        ← Back
      </button>

      <h1 className="upload-title">Upload CBC Report</h1>

      {/* 🔥 UPLOAD CARD */}
      <div className="upload-card">

        <p>Upload your blood report (PDF / Image)</p>

        {/* 🔥 BUTTON ROW */}
        <div className="upload-box">

          <label className="custom-file-upload center">
            Choose File
            <input type="file" onChange={handleFileChange} />
          </label>

          <p className="file-name">
            {file ? file.name : "No file chosen"}
          </p>

          <button className="upload-btn center-btn" onClick={handleUpload}>
            Upload & Analyze
          </button>

        </div>

        {/* LOADING */}
        {loading && (
          <div className="loader">
            <div className="spinner"></div>
            <p>Analyzing your report...</p>
          </div>
        )}

      </div>

    </div>
  );
}

export default UploadPage;