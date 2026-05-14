import { useState } from "react";
import toast from "react-hot-toast";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const AuthPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [authMode, setAuthMode] = useState("auth");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "customer",
    adminRegistrationKey: "",
    resetToken: "",
    verifyToken: "",
  });
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    if (authMode === "forgot") {
      setLoading(true);
      try {
        await API.post("/auth/forgot-password", { email: form.email });
        toast.success("If email exists, reset token was sent.");
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to send reset token.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (authMode === "reset") {
      setLoading(true);
      try {
        await API.post("/auth/reset-password", { token: form.resetToken, password: form.password });
        toast.success("Password reset successful. Login now.");
        setAuthMode("auth");
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to reset password.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (authMode === "verify") {
      setLoading(true);
      try {
        await API.post("/auth/verify-email", { token: form.verifyToken });
        toast.success("Email verified. You can now login.");
        setAuthMode("auth");
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to verify email.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!form.email || !form.password || (isRegister && !form.name)) return toast.error("Fill required fields.");
    if (isRegister && form.password !== form.confirmPassword) return toast.error("Passwords do not match.");

    const payload = isRegister
      ? {
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          adminRegistrationKey: form.adminRegistrationKey,
        }
      : { email: form.email, password: form.password };

    setLoading(true);
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const { data } = await API.post(endpoint, payload);
      login(data);
      toast.success("Authentication success.");
      navigate("/booking");
    } catch (error) {
      toast.error(error.response?.data?.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card auth-card">
      <h2>
        {authMode === "forgot"
          ? "Forgot Password"
          : authMode === "reset"
          ? "Reset Password"
          : authMode === "verify"
          ? "Verify Email"
          : isRegister
          ? "Create Account"
          : "Welcome Back"}
      </h2>
      <p className="muted">
        {authMode === "forgot"
          ? "Enter your email to receive reset token."
          : authMode === "reset"
          ? "Use token from email and set new password."
          : authMode === "verify"
          ? "Enter verification token sent on registration."
          : isRegister
          ? "Register to book rooms and track bookings."
          : "Login to manage your bookings."}
      </p>
      <form onSubmit={onSubmit} className="column">
        {authMode === "auth" && isRegister && (
          <input
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        )}
        {authMode !== "verify" && (
          <input
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        )}
        {(authMode === "auth" || authMode === "reset") && (
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        )}
        {authMode === "reset" && (
          <input
            placeholder="Reset token"
            value={form.resetToken}
            onChange={(e) => setForm({ ...form, resetToken: e.target.value })}
          />
        )}
        {authMode === "verify" && (
          <input
            placeholder="Verification token"
            value={form.verifyToken}
            onChange={(e) => setForm({ ...form, verifyToken: e.target.value })}
          />
        )}
        {authMode === "auth" && isRegister && (
          <>
            <input
              type="password"
              placeholder="Confirm password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
            {form.role === "admin" && (
              <input
                placeholder="Admin registration key"
                value={form.adminRegistrationKey}
                onChange={(e) => setForm({ ...form, adminRegistrationKey: e.target.value })}
              />
            )}
          </>
        )}
        <button disabled={loading}>
          {loading
            ? "Please wait..."
            : authMode === "forgot"
            ? "Send reset token"
            : authMode === "reset"
            ? "Reset password"
            : authMode === "verify"
            ? "Verify email"
            : isRegister
            ? "Create account"
            : "Login"}
        </button>
      </form>
      <div className="row">
        <button type="button" onClick={() => { setAuthMode("auth"); setIsRegister((v) => !v); }}>
          {isRegister ? "Have an account? Login" : "New user? Register"}
        </button>
        <button type="button" onClick={() => setAuthMode("forgot")}>Forgot password</button>
        <button type="button" onClick={() => setAuthMode("reset")}>Reset password</button>
        <button type="button" onClick={() => setAuthMode("verify")}>Verify email</button>
      </div>
    </section>
  );
};

export default AuthPage;
