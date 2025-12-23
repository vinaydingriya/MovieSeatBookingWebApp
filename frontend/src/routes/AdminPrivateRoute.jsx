import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { refreshAdminToken } from "../auth/api-admin-auth";

const AdminPrivateRoute = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    const checkAndRefreshToken = async () => {
      const admin_token = localStorage.getItem("admin_token");
      const admin_refresh_token = localStorage.getItem("admin_refresh_token");

      if (!admin_token && !admin_refresh_token) {
        // No tokens available
        setIsValid(false);
        setIsLoading(false);
        return;
      }

      // Check if token exists and try to validate it
      if (admin_token) {
        try {
          // Decode token to check expiry
          const parts = admin_token.split('.');
          if (parts.length === 3) {
            const decoded = JSON.parse(atob(parts[1]));
            const currentTime = Date.now() / 1000;

            if (decoded.exp && decoded.exp > currentTime) {
              // Token is still valid
              setIsValid(true);
              setIsLoading(false);
              return;
            }
          }
        } catch (err) {
          console.log('Token decode error:', err);
        }
      }

      // Token expired or invalid, try to refresh
      if (admin_refresh_token) {
        const newToken = await refreshAdminToken();
        if (newToken) {
          // Refresh successful
          setIsValid(true);
        } else {
          // Refresh failed
          setIsValid(false);
        }
      } else {
        // No refresh token
        setIsValid(false);
      }

      setIsLoading(false);
    };

    checkAndRefreshToken();
  }, []);

  if (isLoading) {
    // Loading state while checking token
    return <div className="flex justify-center items-center h-screen">
      <div className="text-white text-lg">Loading...</div>
    </div>;
  }

  if (!isValid) {
    // Invalid or expired token → redirect to admin login
    return <Navigate to="/admin/login" replace />;
  }

  // Valid token → render component
  return children;
};

export default AdminPrivateRoute;
