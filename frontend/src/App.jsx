import React, { useState } from "react";
import "./login.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { auth, provider } from "./firebase";
import { signInWithPopup } from "firebase/auth";

function App() {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 🔥 LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please fill all fields ⚠️");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/login", {
        email,
        password,
      });

      if (res.data.status === "success") {
        localStorage.setItem("userEmail", email);
        const savedName = localStorage.getItem("userName");
        toast.success("Login Success 🚀", {
          style: {
            background: "#022c2c",
            color: "#00ffcc",
          },
        });

        setTimeout(() => {
          navigate("/dashboard");
        }, 500);
      } else {
        toast.error("Wrong credentials ❌", {
          style: {
            background: "#2a0f0f",
            color: "#ff6b6b",
            border: "1px solid #ff6b6b",
          },
        });
      }
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data.message) {
        toast.error(err.response.data.message, {
          style: {
            background: "#2a0f0f",
            color: "#ff6b6b",
            border: "1px solid #ff6b6b",
          },
        });
      } else {
        toast.error("Server error ⚠️", {
          style: {
            background: "#2a1f0f",
            color: "#ffb347",
            border: "1px solid #ffb347",
          },
        });
      }
    }
  };

  // 🔥 SIGNUP
  const handleSignup = async (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
      toast.error("Please fill all fields ⚠️");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/signup", {
        name,
        email,
        password,
      });

      if (res.data.status === "created") {
        toast.success("Account created 🎉", {
          style: {
            background: "#022c2c",
            color: "#00ffcc",
            border: "1px solid #00ffcc",
          },
        });

        localStorage.setItem("userName", name);
        localStorage.setItem("userEmail", email);

        setIsLogin(true);
      } else if (res.data.status === "exists") {
        toast.error("User already exists ❌", {
          style: {
            background: "#2a0f0f",
            color: "#ff6b6b",
            border: "1px solid #ff6b6b",
          },
        });
      }
    } catch (err) {
      console.error(err);

      if (err.response && err.response.data.message) {
        toast.error(err.response.data.message, {
          style: {
            background: "#2a0f0f",
            color: "#ff6b6b",
            border: "1px solid #ff6b6b",
          },
        });
      } else {
        toast.error("Signup error ❌");
      }
    }
  };

  // 🔥 GOOGLE LOGIN
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      localStorage.setItem("userEmail", user.email);
      localStorage.setItem("userName", user.displayName);

      toast.success("Google Login Successful 🚀");

      navigate("/dashboard");

    } catch (error) {
      console.log(error);
      toast.error("Google Login Failed ❌");
    }
  };

  return (
    <>
      <Toaster position="top-center" />

      <div className="app-container">
        <div className="login-card">

          <div className="logo-box">
            <i className="fa-solid fa-staff-snake"></i>
          </div>

          <div className="illustration-side">
            <div className="abstract-art">
              <div className="main-shape">
                <i className="fa-solid fa-heart-pulse"></i>
              </div>
              <div className="floating-pill pill-1"></div>
              <div className="floating-pill pill-2"></div>
              <div className="floating-pill pill-3"></div>
            </div>
          </div>

          <div className="form-side">

            {/* LOGIN */}
            <div className={`form-wrapper ${!isLogin ? "hidden-form" : ""}`}>
              <div className="form-inner-content">
                <div className="header">
                  <h1>Welcome!</h1>
                  <p>Login to your account</p>
                </div>

                <div className="form-content">
                  <div className="inputs-col">

                    <form onSubmit={handleLogin}>
                      <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />

                      <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />

                      <button className="action-btn" type="submit">
                        Login
                      </button>
                    </form>
                  </div>


                  <div className="social-col">
                    <p>Login with</p>
                    <div className="social-icons">
                      <div className="social-icon" onClick={handleGoogleLogin}>
                        <i className="fa-brands fa-google"></i>
                      </div>
                      <div className="social-icon">
                        <i className="fa-brands fa-apple"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="footer-link">
                Don't have an account?{" "}
                <span className="auth-link" onClick={() => setIsLogin(false)}>
                  Register
                </span>
              </div>
            </div>

            {/* REGISTER */}
            <div className={`form-wrapper ${isLogin ? "hidden-form" : ""}`}>
              <div className="form-inner-content">
                <div className="header">
                  <h1>Join Us!</h1>
                  <p>Create your new account</p>
                </div>

                <div className="form-content">
                  <div className="inputs-col">

                    <form onSubmit={handleSignup}>
                      <input
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />

                      <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />

                      <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />

                      <button className="action-btn" type="submit">
                        Sign Up
                      </button>
                    </form>
                  </div>


                  <div className="social-col">
                    <p>Sign up with</p>
                    <div className="social-icons">
                      <div className="social-icon" onClick={handleGoogleLogin}>
                        <i className="fa-brands fa-google"></i>
                      </div>
                      <div className="social-icon">
                        <i className="fa-brands fa-apple"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="footer-link">
                Already have an account?{" "}
                <span className="auth-link" onClick={() => setIsLogin(true)}>
                  Login
                </span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

export default App;