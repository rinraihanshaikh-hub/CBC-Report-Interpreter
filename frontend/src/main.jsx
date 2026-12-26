import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";


// 🔥 PAGES
import App from "./App";
import Dashboard from "./Dashboard";
import UploadPage from "./UploadPage";
import ResultPage from "./ResultPage";
import Compare from "./Compare";
import History from "./History";
import CompareResult from "./CompareResult";


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>

      <Routes>

        {/* 🔐 LOGIN */}
        <Route path="/" element={<App />} />

        {/* 📊 DASHBOARD */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* 📤 UPLOAD */}
        <Route path="/upload" element={<UploadPage />} />

        {/* 📈 RESULT */}
        <Route path="/result" element={<ResultPage />} />

        <Route path="/history" element={<History />} />

        <Route path="/compare" element={<Compare />} />

        <Route path="/compare-result" element={<CompareResult />} />

      </Routes>

    </BrowserRouter>
  </React.StrictMode>
);