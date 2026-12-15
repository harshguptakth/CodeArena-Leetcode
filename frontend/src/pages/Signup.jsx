import { useState } from "react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { z } from "zod";

import { useDispatch, useSelector } from "react-redux";

import { NavLink } from "react-router";

import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  CircleAlert,
  CircleCheck,
} from "lucide-react";

import { registerUser } from "../authSlice";

import AuthLayout from "./AuthLayout";

const signupSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(3, "Name must contain at least 3 characters"),

  emailId: z
    .string()
    .trim()
    .email("Please enter a valid email address"),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters"),
});

function Signup() {
  const dispatch = useDispatch();

  const [showPassword, setShowPassword] = useState(false);

  const [serverError, setServerError] = useState("");

  const { loading } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,

    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),

    mode: "onTouched",

    defaultValues: {
      firstName: "",
      emailId: "",
      password: "",
    },
  });

  const password = watch("password") || "";

  // Password strength indicator.

  const getPasswordStrength = () => {
    if (!password.length) {
      return {
        score: 0,
        text: "",
        color: "#334155",
      };
    }

    let score = 0;

    if (password.length >= 8) score++;

    if (/[A-Z]/.test(password)) score++;

    if (/[0-9]/.test(password)) score++;

    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (password.length < 8) {
      score = 1;
    }

    const levels = [
      {
        text: "Weak",
        color: "#fb7185",
      },
      {
        text: "Weak",
        color: "#fb7185",
      },
      {
        text: "Fair",
        color: "#fbbf24",
      },
      {
        text: "Good",
        color: "#60a5fa",
      },
      {
        text: "Strong",
        color: "#34d399",
      },
    ];

    return {
      score: Math.max(1, score),

      ...levels[score],
    };
  };

  const strength = getPasswordStrength();

  // Existing Redux registration.

  const onSubmit = async (data) => {
    setServerError("");

    try {
      await dispatch(registerUser(data)).unwrap();
    } catch (error) {
      const response = error?.response?.data;

      const message =
        typeof response === "string"
          ? response
          : response?.message || response?.error;

      setServerError(
        typeof message === "string"
          ? message
          : "Unable to create your account. Please check your details."
      );
    }
  };

  return (
    <AuthLayout type="signup">
      <form
        className="premium-auth-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {/* NAME */}

        <div className="auth-field-group">
          <label htmlFor="firstName">Full name</label>

          <div
            className={`auth-input-box ${
              errors.firstName ? "auth-input-error" : ""
            }`}
          >
            <UserRound size={19} />

            <input
              id="firstName"
              type="text"
              placeholder="Enter your full name"
              autoComplete="name"
              aria-invalid={!!errors.firstName}
              {...register("firstName")}
            />
          </div>

          {errors.firstName && (
            <div className="auth-error">
              <CircleAlert size={14} />

              {errors.firstName.message}
            </div>
          )}
        </div>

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
              placeholder="Create a password"
              autoComplete="new-password"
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

          {/* PASSWORD STRENGTH */}

          {password.length > 0 && (
            <div className="auth-strength">
              <div className="auth-strength-bars">
                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    style={{
                      background:
                        level <= strength.score
                          ? strength.color
                          : "#282e42",
                    }}
                  />
                ))}
              </div>

              <span
                style={{
                  color: strength.color,
                }}
              >
                {strength.text}
              </span>
            </div>
          )}

          <div
            className={`auth-password-hint ${
              password.length >= 8
                ? "auth-hint-success"
                : ""
            }`}
          >
            <CircleCheck size={14} />

            At least 8 characters
          </div>
        </div>

        {/* SERVER ERROR */}

        {serverError && (
          <div className="auth-server-error" role="alert">
            <CircleAlert size={18} />

            <span>{serverError}</span>
          </div>
        )}

        {/* SUBMIT BUTTON */}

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

              Creating account...
            </>
          ) : (
            <>
              Create Account

              <ArrowRight size={20} />
            </>
          )}
        </button>

        {/* LOGIN LINK */}

        <div className="auth-switch">
          Already have an account?

          <NavLink to="/login">Sign in</NavLink>
        </div>
      </form>
    </AuthLayout>
  );
}

export default Signup;