import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const [loginType, setLoginType] = useState("phone"); // 'phone' or 'email'
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [identifier, setIdentifier] = useState("");

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = {
        type: loginType,
        storeId: "retail-store-1", // TODO: Get from env or context
        domainId: "retail-domain-1", // TODO: Get from env or context
      };

      if (loginType === "phone") {
        if (!phone || !countryCode) {
          setError("Please enter phone number and country code");
          setLoading(false);
          return;
        }
        data.phone = phone.trim();
        data.countryCode = countryCode.trim();
        setIdentifier(phone.trim());
      } else {
        if (!email) {
          setError("Please enter email");
          setLoading(false);
          return;
        }
        data.email = email.trim();
        setIdentifier(email.trim());
      }

      const response = await authAPI.login(data);

      if (response.code === 200) {
        setOtpSent(true);
        setError("");
      } else {
        setError(response.message || "Failed to send OTP");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = {
        type: loginType,
        identifier: identifier,
        token: otp,
        storeId: "retail-store-1", // TODO: Get from env or context
        domainId: "retail-domain-1", // TODO: Get from env or context
      };

      const response = await authAPI.verify(data);

      if (response.code === 200 && response.results?.token) {
        // Store token if needed (though it's in cookie)
        localStorage.setItem("user", JSON.stringify(response.results.user));
        navigate("/dashboard");
      } else {
        setError(response.message || "Invalid OTP");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = () => {
    setOtpSent(false);
    setOtp("");
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>OOW Retail Template</h1>
        <h2>Login</h2>

        {!otpSent ? (
          <form onSubmit={handleSendOtp}>
            <div className="form-group">
              <label>Login Type</label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    value="phone"
                    checked={loginType === "phone"}
                    onChange={(e) => setLoginType(e.target.value)}
                  />
                  Phone
                </label>
                <label>
                  <input
                    type="radio"
                    value="email"
                    checked={loginType === "email"}
                    onChange={(e) => setLoginType(e.target.value)}
                  />
                  Email
                </label>
              </div>
            </div>

            {loginType === "phone" ? (
              <>
                <div className="form-group">
                  <label>Country Code</label>
                  <input
                    type="text"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    placeholder="+91"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="1234567890"
                    required
                  />
                </div>
              </>
            ) : (
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  required
                />
              </div>
            )}

            {error && <div className="error">{error}</div>}

            <button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <div className="form-group">
              <label>Enter OTP</label>
              <input
                type="text"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                maxLength="6"
                required
              />
              <small>
                OTP sent to{" "}
                {loginType === "phone"
                  ? `${countryCode} ${identifier}`
                  : identifier}
              </small>
            </div>

            {error && <div className="error">{error}</div>}

            <button type="submit" disabled={loading || otp.length !== 6}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <button
              type="button"
              onClick={handleResendOtp}
              className="resend-btn"
            >
              Resend OTP
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;
