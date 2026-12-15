import { useState } from "react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { z } from "zod";

import { useDispatch, useSelector } from "react-redux";

import { NavLink } from "react-router";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  CircleAlert,
} from "lucide-react";

import { loginUser } from "../authSlice";

import AuthLayout from "./AuthLayout";

const loginSchema = z.object({
  emailId: z
    .string()
    .trim()
    .email("Please enter a valid email address"),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters"),
});

function Login() {
  const dispatch = useDispatch();

  const [showPassword, setShowPassword] = useState(false);

  const [serverError, setServerError] = useState("");

  const { loading } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,

    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),

    mode: "onTouched",

    defaultValues: {
      emailId: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    setServerError("");

    try {
      await dispatch(loginUser(data)).unwrap();
    } catch (error) {
      const status = error?.response?.status;

      if (status === 401 || status === 400) {
        setServerError(
          "Incorrect email or password. Please try again."
        );
      } else {
        setServerError(
          "Unable to sign in. Please check your connection and try again."
        );
      }
    }
  };

  return (
    <AuthLayout type="login">
      <form
        className="premium-auth-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {/* EMAIL */}

        <div className="auth-field-group">
          <label htmlFor="emailId">Email address</label>

          <div
            className={`auth-input-box ${
              errors.emailId ? "auth-input-error" : ""
            }`}
          >
            <Mail size={19} />

            <input
              id="emailId"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={!!errors.emailId}
              {...register("emailId")}
            />
          </div>

          {errors.emailId && (
            <div className="auth-error">
              <CircleAlert size={14} />

              {errors.emailId.message}
            </div>
          )}
        </div>

        {/* PASSWORD */}

        <div className="auth-field-group">
          <label htmlFor="password">Password</label>

          <div
            className={`auth-input-box ${
              errors.password ? "auth-input-error" : ""
            }`}
          >
            <LockKeyhole size={19} />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              {...register("password")}
            />

            <button
              type="button"
              className="auth-eye-button"
              onClick={() =>
                setShowPassword(!showPassword)
              }
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>

          {errors.password && (
            <div className="auth-error">
              <CircleAlert size={14} />

              {errors.password.message}
            </div>
          )}
        </div>

        {/* ERROR MESSAGE */}

        {serverError && (
          <div className="auth-server-error" role="alert">
            <CircleAlert size={18} />

            <span>{serverError}</span>
          </div>
        )}

        {/* LOGIN BUTTON */}

        <button
          type="submit"
          className="auth-primary-button"
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle
                size={21}
                className="animate-spin"
              />

              Signing in...
            </>
          ) : (
            <>
              Sign In

              <ArrowRight size={20} />
            </>
          )}
        </button>

        {/* SIGNUP LINK */}

        <div className="auth-switch">
          Don't have an account?

          <NavLink to="/signup">Create account</NavLink>
        </div>
      </form>
    </AuthLayout>
  );
}

export default Login;