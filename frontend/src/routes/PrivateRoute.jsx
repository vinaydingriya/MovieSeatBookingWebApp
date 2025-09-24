import React from "react";
import { Navigate } from "react-router-dom";

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    // User not logged in → redirect to login
    return <Navigate to="/auth/login" replace />;
  }

  // User logged in → render component
  return children;
};

export default PrivateRoute;
