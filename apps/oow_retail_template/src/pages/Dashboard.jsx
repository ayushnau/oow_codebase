import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await authAPI.me();
        if (response.code === 200) {
          setUser(response.results);
        } else {
          navigate("/login");
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return <div className="dashboard-container">Loading...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>OOW Retail Template Dashboard</h1>
        <button onClick={handleLogout}>Logout</button>
      </div>

      {user && (
        <div className="user-info">
          <h2>Welcome, {user.name || user.email || user.phone}!</h2>
          <div className="user-details">
            <p>
              <strong>User Type:</strong> {user.userType || "customer"}
            </p>
            {user.email && (
              <p>
                <strong>Email:</strong> {user.email}
              </p>
            )}
            {user.phone && (
              <p>
                <strong>Phone:</strong> {user.countryCode} {user.phone}
              </p>
            )}
            {user.storeId && (
              <p>
                <strong>Store ID:</strong> {user.storeId}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="dashboard-content">
        <p>Retail POS features coming soon...</p>
      </div>
    </div>
  );
}

export default Dashboard;
