import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./dashboard.css";

function Dashboard() {
  const userName = localStorage.getItem("userName") || "User";
  const userEmail = localStorage.getItem("userEmail");
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {
    const handleClickOutside = () => {
      setShowMenu(false);
    };

    window.addEventListener("click", handleClickOutside);

    return () => {
      window.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // 🔥 NAVIGATION FUNCTIONS
  const goToUpload = () => {
    navigate("/upload");
  };

  const goToHistory = () => {
    navigate("/history");
  };

  const logout = () => {
    localStorage.removeItem("userEmail");
    navigate("/");
  };

  const switchAccount = () => {
    localStorage.removeItem("userEmail");
    navigate("/");
  };

  return (
    <div className="dashboard-container">

      {/* 🔥 SIDEBAR */}
      <div className="sidebar">

        <h2 className="logo">🧬 CBC Report</h2>

        <div className="menu">

          <button
            className={activeTab === "dashboard" ? "menu-item active" : "menu-item"}
            onClick={() => setActiveTab("dashboard")}
          >
            🏠 Dashboard
          </button>

          <button
            className={activeTab === "profile" ? "menu-item active" : "menu-item"}
            onClick={(e) => {
              e.stopPropagation();   // 🔥 IMPORTANT
              setActiveTab("profile");
              setShowMenu(true);
            }}
          >
            👤 Profile
          </button>

        </div>



        <div className="logout" onClick={logout}>
          ⏻ Logout
        </div>

      </div>

      {/* 🔥 MAIN CONTENT */}
      <div className="dashboard-main">

        <div className="top-bar">

          {/* 🔥 LEFT SIDE */}
          <div className="left">
            <h1>Welcome to CBC Dashboard</h1>
            <p>Your health report insights in one place</p>
          </div>

          {/* 🔥 RIGHT SIDE */}
          <div className="profile-container">

            <div
              className="avatar"
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
            >
              {userName ? userName.charAt(0).toUpperCase() : "U"}
            </div>

            {showMenu && (
              <div className="profile-dropdown">

                <div className="profile-header">
                  <div className="avatar big">
                    {userName ? userName.charAt(0).toUpperCase() : "U"}
                  </div>

                  <h4>{userName || "User"}</h4>
                  <p>{userEmail}</p>
                </div>

                <div className="profile-options">
                  <button onClick={switchAccount}>Switch Account</button>
                  <button onClick={logout}>Logout</button>
                </div>

              </div>
            )}

          </div>

        </div>

        <div className="dashboard-cards">

          <div className="card">
            <div className="icon">⬆️</div>
            <h3>Upload Report</h3>
            <p>Upload your blood report</p>
            <button onClick={goToUpload}>Upload Report</button>
          </div>

          <div className="card">
            <div className="icon">⚖️</div>
            <h3>Compare Reports</h3>
            <p>Compare your reports</p>
            <button onClick={() => navigate("/compare")}>
              Compare Reports
            </button>
          </div>

          <div className="card">
            <div className="icon">📄</div>
            <h3>View History</h3>
            <p>See your report result</p>
            <button onClick={goToHistory}>View Result</button>
          </div>

        </div>
      </div>
    </div >
  );
}

export default Dashboard;