import React from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { useNavigate } from "react-router-dom";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { GOOGLE_CLIENT_ID } from "../const";

const LoginContent = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSuccess = async (credentialResponse) => {
    try {
      const accessToken = credentialResponse.credential;
      const res = await api.loginWithGoogle(accessToken);
      login(res.data);
      navigate("/");
    } catch (e) {
      console.error(e);
      alert("Google login failed");
    }
  };

  const handleError = () => {
    alert("Google login was unsuccessful");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold mb-2 text-center text-blue-700">
          LinkedIn MERN Clone
        </h1>
        <p className="text-sm text-gray-600 mb-6 text-center">
          Sign in with Google to continue
        </p>
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={handleError}
            useOneTap={false}
          />
        </div>
      </div>
    </div>
  );
};

const LoginPage = () => {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <LoginContent />
    </GoogleOAuthProvider>
  );
};

export default LoginPage;
