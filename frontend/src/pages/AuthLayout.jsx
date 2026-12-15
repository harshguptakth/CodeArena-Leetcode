import { useState, useEffect } from "react";

import {
  CodeXml,
  Terminal,
  CircleCheck,
  Sparkles,
  Trophy,
  Layers,
  ArrowUpRight,
  Zap,
} from "lucide-react";

import "./Auth.css";

const codeLines = [
  "function twoSum(nums, target) {",
  "  const seen = new Map();",
  "",
  "  for (let i = 0; i < nums.length; i++) {",
  "    const diff = target - nums[i];",
  "",
  "    if (seen.has(diff)) {",
  "      return [seen.get(diff), i];",
  "    }",
  "",
  "    seen.set(nums[i], i);",
  "  }",
  "}",
];

const fullCode = codeLines.join("\n");

function AuthLayout({ children, type }) {
  const [typedCode, setTypedCode] = useState("");

  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      setTypedCode(fullCode);
      setCompleted(true);
      return;
    }

    let index = 0;

    const interval = setInterval(() => {
      index += 3;

      setTypedCode(fullCode.slice(0, index));

      if (index >= fullCode.length) {
        clearInterval(interval);
        setCompleted(true);
      }
    }, 35);

    return () => clearInterval(interval);
  }, []);

  const highlightCode = (line) => {
    const tokens = line.split(
      /(\bfunction\b|\bconst\b|\breturn\b|\bfor\b|\bif\b|\blet\b|\bnew\b|\bMap\b|\btwoSum\b|\b\d+\b)/g
    );

    return tokens.map((token, index) => {
      if (
        [
          "function",
          "const",
          "return",
          "for",
          "if",
          "let",
          "new",
        ].includes(token)
      ) {
        return (
          <span key={index} className="auth-keyword">
            {token}
          </span>
        );
      }

      if (token === "twoSum" || token === "Map") {
        return (
          <span key={index} className="auth-function">
            {token}
          </span>
        );
      }

      if (/^\d+$/.test(token)) {
        return (
          <span key={index} className="auth-number">
            {token}
          </span>
        );
      }

      return <span key={index}>{token}</span>;
    });
  };

  return (
    <div className="premium-auth">
      {/* BACKGROUND */}

      <div className="auth-background-grid" />

      <div className="auth-orb auth-orb-one" />

      <div className="auth-orb auth-orb-two" />

      <div className="auth-orb auth-orb-three" />

      {/* MAIN CONTAINER */}

      <div className="auth-main">
        {/* LEFT SIDE */}

        <section className="auth-left">
          {/* BRAND */}

          <div className="auth-brand">
            <div className="auth-logo">
              <CodeXml size={29} strokeWidth={2.5} />
            </div>

            <span>
              Leet<span>Code</span>
            </span>
          </div>

          {/* HERO CONTENT */}

          <div className="auth-hero">
            <div className="auth-eyebrow">
              <Sparkles size={15} />

              YOUR CODING JOURNEY
            </div>

            <h1>
              Think logically.
              <br />

              <span>Code beautifully.</span>
            </h1>

            <p>
              Master data structures and algorithms, sharpen
              your problem-solving skills and prepare for your
              next technical interview.
            </p>
          </div>

          {/* CODE EDITOR PREVIEW */}

          <div className="auth-editor-wrapper">
            <div className="auth-editor-glow" />

            <div className="auth-code-window">
              <div className="auth-window-header">
                <div className="auth-window-dots">
                  <span className="auth-dot-red" />

                  <span className="auth-dot-yellow" />

                  <span className="auth-dot-green" />
                </div>

                <div className="auth-file-name">
                  <span>JS</span>

                  twoSum.js
                </div>

                <Terminal size={17} />
              </div>

              <div
                className="auth-code-body"
                aria-hidden="true"
              >
                {typedCode.split("\n").map((line, index) => (
                  <div
                    key={index}
                    className="auth-code-line"
                  >
                    <span className="auth-line-number">
                      {index + 1}
                    </span>

                    <code>
                      {highlightCode(line)}

                      {index ===
                        typedCode.split("\n").length - 1 &&
                        !completed && (
                          <span className="auth-cursor" />
                        )}
                    </code>
                  </div>
                ))}
              </div>

              <div className="auth-editor-footer">
                <span>
                  <CodeXml size={15} />

                  JavaScript
                </span>

                <span className="auth-editor-status">
                  {completed ? (
                    <>
                      <CircleCheck size={15} />

                      Example complete
                    </>
                  ) : (
                    <>
                      <Zap size={15} />

                      Writing code...
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* FLOATING CARDS */}

            <div className="auth-floating-card auth-float-one">
              <div className="auth-float-icon auth-green-icon">
                <CircleCheck size={22} />
              </div>

              <div>
                <strong>Accepted</strong>

                <span>Sample solution</span>
              </div>
            </div>

            <div className="auth-floating-card auth-float-two">
              <div className="auth-float-icon auth-purple-icon">
                <Trophy size={21} />
              </div>

              <div>
                <strong>Keep improving</strong>

                <span>One problem at a time</span>
              </div>

              <ArrowUpRight size={17} />
            </div>
          </div>

          {/* BOTTOM FEATURES */}

          <div className="auth-feature-row">
            <div>
              <Layers size={17} />

              DSA Practice
            </div>

            <div>
              <Sparkles size={17} />

              AI Assistant
            </div>

            <div>
              <Trophy size={17} />

              Track Progress
            </div>
          </div>
        </section>

        {/* RIGHT SIDE */}

        <section className="auth-right">
          <div className="auth-form-card">
            <div className="auth-mobile-brand">
              <div className="auth-logo">
                <CodeXml size={27} />
              </div>

              <span>
                Leet<span>Code</span>
              </span>
            </div>

            <div className="auth-form-header">
              <div className="auth-form-icon">
                {type === "signup" ? (
                  <Sparkles size={27} />
                ) : (
                  <Terminal size={27} />
                )}
              </div>

              <h2>
                {type === "signup"
                  ? "Create your account"
                  : "Welcome back"}
              </h2>

              <p>
                {type === "signup"
                  ? "Start your coding journey today."
                  : "Sign in to continue your coding journey."}
              </p>
            </div>

            {children}
          </div>

          <div className="auth-bottom-text">
            <CodeXml size={15} />

            Built for developers. Designed for growth.
          </div>
        </section>
      </div>
    </div>
  );
}

export default AuthLayout;