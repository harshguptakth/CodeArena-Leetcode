import { useState, useEffect, useRef } from "react";

import Editor from "@monaco-editor/react";

import {
  useParams,
  useNavigate,
  NavLink,
} from "react-router";

import { useSelector } from "react-redux";

import axiosClient from "../utils/axiosClient";

import SubmissionHistory from "../components/SubmissionHistory";
import ChatAi from "../components/ChatAi";
import Editorial from "../components/Editorial";

import {
  CodeXml,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  BookOpen,
  FileText,
  Lightbulb,
  History,
  Sparkles,
  Play,
  Send,
  RotateCcw,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  Timer,
  Pause,
  Terminal,
  CircleCheck,
  CircleX,
  Clock3,
  Cpu,
  List,
  Minus,
  Plus,
  GripVertical,
  LoaderCircle,
  TriangleAlert,
  FlaskConical,
  Trophy,
  X,
  ArrowLeft,
} from "lucide-react";

import "./ProblemPage.css";

const langMap = {
  javascript: "JavaScript",
  java: "Java",
  cpp: "C++",
};

const leftTabs = [
  {
    id: "description",
    label: "Description",
    icon: FileText,
  },
  {
    id: "editorial",
    label: "Editorial",
    icon: BookOpen,
  },
  {
    id: "solutions",
    label: "Solutions",
    icon: Lightbulb,
  },
  {
    id: "submissions",
    label: "Submissions",
    icon: History,
  },
  {
    id: "chatAI",
    label: "AI Assistant",
    icon: Sparkles,
  },
];

const getStarterCode = (problem, language) => {
  return (
    problem?.startCode?.find(
      (item) => item.language === langMap[language]
    )?.initialCode ?? ""
  );
};

const formatTime = (seconds) => {
  const hours = Math.floor(seconds / 3600);

  const minutes = Math.floor((seconds % 3600) / 60);

  const secs = seconds % 60;

  return [hours, minutes, secs]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

const formatTag = (tag) => {
  if (!tag) return "";

  if (tag.toLowerCase() === "dp") return "DP";

  return tag
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (char) => char.toUpperCase());
};

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (typeof data === "string") {
    return data;
  }

  if (typeof data?.error === "string") {
    return data.error;
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  return "Unable to connect to the server. Please try again.";
};

function ProblemPage() {
  const { problemId } = useParams();

  const { user } = useSelector((state) => state.auth);

  return (
    <ProblemWorkspace
      key={`${user?._id || user?.emailId || "guest"}-${problemId}`}
      problemId={problemId}
      user={user}
    />
  );
}

function ProblemWorkspace({ problemId, user }) {
  const navigate = useNavigate();

  const [problem, setProblem] = useState(null);

  const [problemList, setProblemList] = useState([]);

  const [selectedLanguage, setSelectedLanguage] =
    useState("javascript");

  const [code, setCode] = useState("");

  const [pageLoading, setPageLoading] = useState(true);

  const [pageError, setPageError] = useState("");

  const [retry, setRetry] = useState(0);

  const [running, setRunning] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const [runResult, setRunResult] = useState(null);

  const [submitResult, setSubmitResult] = useState(null);

  const [activeLeftTab, setActiveLeftTab] =
    useState("description");

  const [consoleTab, setConsoleTab] = useState("testcase");

  const [consoleOpen, setConsoleOpen] = useState(false);

  const [selectedCase, setSelectedCase] = useState(0);

  const [fullscreen, setFullscreen] = useState(false);

  const [fontSize, setFontSize] = useState(15);

  const [copied, setCopied] = useState(false);

  const [copyError, setCopyError] = useState(false);

  const [leftWidth, setLeftWidth] = useState(46);

  const [mobilePanel, setMobilePanel] = useState("problem");

  const [elapsedTime, setElapsedTime] = useState(0);

  const [timerRunning, setTimerRunning] = useState(false);

  const [saveStatus, setSaveStatus] = useState("Ready");

  const [lightMode, setLightMode] = useState(() => {
    try {
      return localStorage.getItem("coding-theme") === "light";
    } catch {
      return false;
    }
  });

  const editorRef = useRef(null);

  const workspaceRef = useRef(null);

  const dragging = useRef(false);

  const drafts = useRef({});

  const requestRef = useRef(false);

  const mountedRef = useRef(true);

  const copyTimeout = useRef(null);

  const storagePrefix = `coding-draft-${
    user?._id || user?.emailId || "guest"
  }-${problemId}`;

  const busy = running || submitting;

  // Component cleanup.

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      clearTimeout(copyTimeout.current);
    };
  }, []);

  // Fetch problem.

  useEffect(() => {
    let active = true;

    const fetchProblem = async () => {
      setPageLoading(true);

      setPageError("");

      try {
        const response = await axiosClient.get(
          `/problem/problemById/${problemId}`
        );

        if (!active) return;

        const data = response.data;

        if (!data || !data.title) {
          throw new Error("Problem not found");
        }

        const availableLanguages = Object.keys(langMap).filter(
          (language) =>
            data.startCode?.some(
              (item) => item.language === langMap[language]
            )
        );

        const initialLanguage =
          availableLanguages[0] || "javascript";

        const starterCode = getStarterCode(
          data,
          initialLanguage
        );

        let savedCode = null;

        try {
          savedCode = localStorage.getItem(
            `${storagePrefix}-${initialLanguage}`
          );
        } catch {
          setSaveStatus("Storage unavailable");
        }

        const initialCode = savedCode ?? starterCode;

        drafts.current[initialLanguage] = initialCode;

        setProblem(data);

        setSelectedLanguage(initialLanguage);

        setCode(initialCode);

        if (savedCode !== null) {
          setSaveStatus("Draft restored");
        }
      } catch (error) {
        if (!active) return;

        setPageError(
          error?.response?.status === 404
            ? "This problem was not found."
            : "Unable to load the problem."
        );
      } finally {
        if (active) {
          setPageLoading(false);
        }
      }
    };

    fetchProblem();

    return () => {
      active = false;
    };
  }, [problemId, storagePrefix, retry]);

  // Fetch problem list for previous and next navigation.

  useEffect(() => {
    let active = true;

    const fetchProblemList = async () => {
      try {
        const response = await axiosClient.get(
          "/problem/getAllProblem"
        );

        if (active && Array.isArray(response.data)) {
          setProblemList(response.data);
        }
      } catch {
        if (active) setProblemList([]);
      }
    };

    fetchProblemList();

    return () => {
      active = false;
    };
  }, []);

  // Coding timer.

  useEffect(() => {
    if (!timerRunning) return;

    const interval = setInterval(() => {
      setElapsedTime((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timerRunning]);

  // Escape fullscreen.

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setFullscreen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () =>
      window.removeEventListener("keydown", handleEscape);
  }, []);

  // Resizable panels.

  useEffect(() => {
    const handlePointerMove = (event) => {
      if (!dragging.current || !workspaceRef.current) return;

      const rectangle =
        workspaceRef.current.getBoundingClientRect();

      const percentage =
        ((event.clientX - rectangle.left) /
          rectangle.width) *
        100;

      setLeftWidth(Math.min(65, Math.max(30, percentage)));
    };

    const stopDragging = () => {
      dragging.current = false;

      document.body.style.cursor = "";

      document.body.style.userSelect = "";
    };

    window.addEventListener("pointermove", handlePointerMove);

    window.addEventListener("pointerup", stopDragging);

    window.addEventListener("pointercancel", stopDragging);

    return () => {
      window.removeEventListener(
        "pointermove",
        handlePointerMove
      );

      window.removeEventListener("pointerup", stopDragging);

      window.removeEventListener("pointercancel", stopDragging);

      stopDragging();
    };
  }, []);

  const startDragging = (event) => {
    event.preventDefault();

    dragging.current = true;

    document.body.style.cursor = "col-resize";

    document.body.style.userSelect = "none";
  };

  // Theme.

  const toggleTheme = () => {
    const newTheme = !lightMode;

    setLightMode(newTheme);

    try {
      localStorage.setItem(
        "coding-theme",
        newTheme ? "light" : "dark"
      );
    } catch {
      // Theme stays active for the current session.
    }
  };

  // Save code separately for every language.

  const saveDraft = (value, language) => {
    drafts.current[language] = value;

    try {
      localStorage.setItem(
        `${storagePrefix}-${language}`,
        value
      );

      setSaveStatus("Saved locally");
    } catch {
      setSaveStatus("Draft in memory");
    }
  };

  const handleEditorChange = (value) => {
    const updatedCode = value ?? "";

    setCode(updatedCode);

    saveDraft(updatedCode, selectedLanguage);
  };

  // Change programming language.

  const handleLanguageChange = (language) => {
    if (busy || language === selectedLanguage) return;

    saveDraft(code, selectedLanguage);

    let savedCode = drafts.current[language];

    if (savedCode === undefined) {
      try {
        savedCode = localStorage.getItem(
          `${storagePrefix}-${language}`
        );
      } catch {
        savedCode = null;
      }
    }

    const newCode =
      savedCode ?? getStarterCode(problem, language);

    drafts.current[language] = newCode;

    setSelectedLanguage(language);

    setCode(newCode);

    setRunResult(null);

    setSubmitResult(null);

    setSelectedCase(0);

    setConsoleTab("testcase");

    setSaveStatus(
      savedCode != null ? "Draft restored" : "Starter code"
    );
  };

  // Copy written code.

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);

      setCopied(true);

      setCopyError(false);
    } catch {
      setCopyError(true);
    }

    clearTimeout(copyTimeout.current);

    copyTimeout.current = setTimeout(() => {
      setCopied(false);

      setCopyError(false);
    }, 2000);
  };

  // Reset editor.

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset this language to its starter code? Your current draft will be replaced."
    );

    if (!confirmed) return;

    const starterCode = getStarterCode(
      problem,
      selectedLanguage
    );

    setCode(starterCode);

    saveDraft(starterCode, selectedLanguage);

    setRunResult(null);

    setSubmitResult(null);

    setSelectedCase(0);

    setConsoleTab("testcase");
  };

  // Run code.

  const handleRun = async () => {
    if (requestRef.current || !code.trim()) return;

    requestRef.current = true;

    setRunning(true);

    setRunResult(null);

    setSelectedCase(0);

    setConsoleOpen(true);

    setConsoleTab("testcase");

    try {
      const response = await axiosClient.post(
        `/submission/run/${problemId}`,
        {
          code,
          language: selectedLanguage,
        }
      );

      if (mountedRef.current) {
        setRunResult(response.data);
      }
    } catch (error) {
      if (mountedRef.current) {
        setRunResult({
          success: false,
          error: getErrorMessage(error),
          testCases: [],
        });
      }
    } finally {
      requestRef.current = false;

      if (mountedRef.current) {
        setRunning(false);
      }
    }
  };

  // Submit code.

  const handleSubmitCode = async () => {
    if (requestRef.current || !code.trim()) return;

    requestRef.current = true;

    setSubmitting(true);

    setSubmitResult(null);

    setConsoleOpen(true);

    setConsoleTab("result");

    try {
      const response = await axiosClient.post(
        `/submission/submit/${problemId}`,
        {
          code,
          language: selectedLanguage,
        }
      );

      if (mountedRef.current) {
        setSubmitResult(response.data);

        if (response.data?.accepted) {
          setTimerRunning(false);
        }
      }
    } catch (error) {
      if (mountedRef.current) {
        setSubmitResult({
          accepted: false,
          error: getErrorMessage(error),
        });
      }
    } finally {
      requestRef.current = false;

      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  // Custom Monaco theme.

  const configureMonaco = (monaco) => {
    monaco.editor.defineTheme("midnight-purple", {
      base: "vs-dark",

      inherit: true,

      rules: [
        {
          token: "comment",
          foreground: "7585A7",
          fontStyle: "italic",
        },
        {
          token: "keyword",
          foreground: "C4A7FF",
        },
        {
          token: "string",
          foreground: "9ECE6A",
        },
        {
          token: "number",
          foreground: "FF9E64",
        },
        {
          token: "type",
          foreground: "67E8F9",
        },
        {
          token: "identifier",
          foreground: "D8E2FF",
        },
      ],

      colors: {
        "editor.background": "#0D101C",
        "editor.foreground": "#D8E2FF",

        "editorLineNumber.foreground": "#525D79",

        "editorLineNumber.activeForeground": "#C4B5FD",

        "editorCursor.foreground": "#A78BFA",

        "editor.selectionBackground": "#6946A866",

        "editor.lineHighlightBackground": "#171B2D",

        "editorIndentGuide.background1": "#242A40",

        "editorIndentGuide.activeBackground1": "#67558F",
      },
    });
  };

  const currentIndex = problemList.findIndex(
    (item) => item._id === problemId
  );

  const goToProblem = (direction) => {
    const target = problemList[currentIndex + direction];

    if (target) {
      navigate(`/problem/${target._id}`);
    }
  };

  const visibleCases = Array.isArray(
    problem?.visibleTestCases
  )
    ? problem.visibleTestCases
    : [];

  const resultCases = Array.isArray(runResult?.testCases)
    ? runResult.testCases
    : [];

  const displayCases =
    resultCases.length > 0 ? resultCases : visibleCases;

  const currentCase = displayCases[selectedCase];

  const tags = Array.isArray(problem?.tags)
    ? problem.tags
    : problem?.tags
    ? [problem.tags]
    : [];

  const availableLanguages = Object.keys(langMap).filter(
    (language) =>
      problem?.startCode?.some(
        (item) => item.language === langMap[language]
      )
  );

  // Premium loading screen.

  if (pageLoading) {
    return (
      <div className="workspace-loading">
        <div className="workspace-loader-logo">
          <CodeXml size={36} />
        </div>

        <h2>Loading workspace</h2>

        <p>Preparing your coding environment...</p>

        <LoaderCircle
          size={24}
          className="animate-spin mt-5 text-violet-400"
        />
      </div>
    );
  }

  if (pageError || !problem) {
    return (
      <div className="workspace-loading">
        <TriangleAlert size={45} color="#fb7185" />

        <h2>{pageError || "Problem unavailable"}</h2>

        <button
          className="ws-submit mt-5"
          onClick={() => setRetry((value) => value + 1)}
        >
          Try Again
        </button>

        <NavLink to="/" className="mt-5 text-violet-400">
          Back to Problems
        </NavLink>
      </div>
    );
  }

  return (
    <div
      className={`coding-workspace ${
        lightMode ? "workspace-light" : ""
      }`}
      data-theme={lightMode ? "light" : "dark"}
    >
      {/* ================= NAVBAR ================= */}

      <header className="ws-navbar">
        <div className="ws-nav-left">
          <NavLink
            to="/"
            className="ws-brand"
            title="Dashboard"
          >
            <div className="ws-logo">
              <CodeXml size={23} />
            </div>

            <span>
              Leet
              <span style={{ color: "var(--ws-purple)" }}>
                Code
              </span>
            </span>
          </NavLink>

          <div className="ws-divider" />

          <NavLink className="ws-problems-link" to="/">
            <List size={18} />

            <span>Problem List</span>
          </NavLink>

          <div className="ws-navigation">
            <button
              className="ws-icon"
              onClick={() => goToProblem(-1)}
              disabled={currentIndex <= 0}
              title="Previous problem"
              aria-label="Previous problem"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              className="ws-icon"
              onClick={() => goToProblem(1)}
              disabled={
                currentIndex < 0 ||
                currentIndex >= problemList.length - 1
              }
              title="Next problem"
              aria-label="Next problem"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* CODING TIMER */}

        <div className="ws-timer">
          <Timer size={17} />

          <span>{formatTime(elapsedTime)}</span>

          <button
            onClick={() => setTimerRunning(!timerRunning)}
            aria-label={
              timerRunning ? "Pause timer" : "Start timer"
            }
          >
            {timerRunning ? (
              <Pause size={15} />
            ) : (
              <Play size={15} />
            )}
          </button>

          <button
            onClick={() => {
              setElapsedTime(0);
              setTimerRunning(false);
            }}
            aria-label="Reset timer"
          >
            <RotateCcw size={14} />
          </button>
        </div>

        <div className="ws-nav-right">
          <button
            className="ws-icon"
            onClick={toggleTheme}
            title="Switch theme"
            aria-label="Switch theme"
          >
            {lightMode ? (
              <Moon size={19} />
            ) : (
              <Sun size={19} />
            )}
          </button>

          <div className="ws-avatar">
            {user?.firstName?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <span className="ws-username">
            {user?.firstName || "Coder"}
          </span>
        </div>
      </header>

      {/* MOBILE NAVIGATION */}

      {!fullscreen && (
        <div className="ws-mobile-tabs">
          <button
            className={
              mobilePanel === "problem" ? "ws-active" : ""
            }
            onClick={() => setMobilePanel("problem")}
          >
            <FileText size={17} />

            Problem
          </button>

          <button
            className={
              mobilePanel === "editor" ? "ws-active" : ""
            }
            onClick={() => setMobilePanel("editor")}
          >
            <CodeXml size={17} />

            Code Editor
          </button>
        </div>
      )}

      {/* ================= WORKSPACE ================= */}

      <main className="ws-main" ref={workspaceRef}>
        {/* LEFT PANEL */}

        {!fullscreen && (
          <>
            <section
              className={`ws-panel ws-left-panel ${
                mobilePanel !== "problem"
                  ? "ws-mobile-hidden"
                  : ""
              }`}
              style={{
                width: `${leftWidth}%`,
              }}
            >
              {/* LEFT TABS */}

              <div className="ws-tabs">
                {leftTabs.map((tab) => {
                  const Icon = tab.icon;

                  return (
                    <button
                      key={tab.id}
                      className={`ws-tab ${
                        activeLeftTab === tab.id
                          ? "ws-active"
                          : ""
                      }`}
                      onClick={() =>
                        setActiveLeftTab(tab.id)
                      }
                    >
                      <Icon size={16} />

                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="ws-description">
                {/* DESCRIPTION */}

                {activeLeftTab === "description" && (
                  <div className="ws-fade">
                    <div className="ws-problem-meta">
                      {currentIndex >= 0 && (
                        <span className="ws-problem-number">
                          PROBLEM {currentIndex + 1}
                        </span>
                      )}

                      <span
                        className={`ws-difficulty ws-${problem.difficulty?.toLowerCase()}`}
                      >
                        {problem.difficulty}
                      </span>

                      {tags.map((tag) => (
                        <span className="ws-tag" key={tag}>
                          {formatTag(tag)}
                        </span>
                      ))}
                    </div>

                    <h1 className="ws-title">
                      {problem.title}
                    </h1>

                    <div className="ws-description-text">
                      {problem.description}
                    </div>

                    {visibleCases.length > 0 && (
                      <div className="ws-examples">
                        <div className="ws-section-title">
                          <FlaskConical size={20} />

                          Examples

                          <span className="ws-count">
                            {visibleCases.length}
                          </span>
                        </div>

                        {visibleCases.map((example, index) => (
                          <div
                            className="ws-example-card"
                            key={index}
                          >
                            <div className="ws-example-heading">
                              <span className="ws-example-index">
                                {index + 1}
                              </span>

                              Example {index + 1}
                            </div>

                            <div className="ws-example-body">
                              <div className="ws-example-field">
                                <span>INPUT</span>

                                <pre>{example.input}</pre>
                              </div>

                              <div className="ws-example-field">
                                <span>OUTPUT</span>

                                <pre className="ws-output">
                                  {example.output}
                                </pre>
                              </div>

                              {example.explanation && (
                                <div className="ws-explanation">
                                  <Lightbulb size={17} />

                                  <div>
                                    <strong>
                                      Explanation
                                    </strong>

                                    <p>
                                      {example.explanation}
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* EDITORIAL */}

                {activeLeftTab === "editorial" && (
                  <div className="ws-fade">
                    <h2 className="ws-content-heading">
                      <BookOpen size={22} />

                      Editorial
                    </h2>

                    {problem.secureUrl ? (
                      <Editorial
                        secureUrl={problem.secureUrl}
                        thumbnailUrl={problem.thumbnailUrl}
                        duration={problem.duration}
                      />
                    ) : (
                      <div className="ws-empty">
                        <BookOpen size={38} />

                        <h3>Editorial unavailable</h3>

                        <p>
                          A video explanation has not been
                          added yet.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* SOLUTIONS */}

                {activeLeftTab === "solutions" && (
                  <div className="ws-fade">
                    <h2 className="ws-content-heading">
                      <Lightbulb size={22} />

                      Reference Solutions
                    </h2>

                    {problem.referenceSolution?.length > 0 ? (
                      problem.referenceSolution.map(
                        (solution, index) => (
                          <div
                            key={index}
                            className="ws-solution-card"
                          >
                            <div className="ws-solution-header">
                              <CodeXml size={18} />

                              {solution.language}
                            </div>

                            <pre>
                              <code>
                                {solution.completeCode}
                              </code>
                            </pre>
                          </div>
                        )
                      )
                    ) : (
                      <div className="ws-empty">
                        <Lightbulb size={38} />

                        <h3>No solutions available</h3>

                        <p>
                          Reference solutions are currently
                          unavailable.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* SUBMISSIONS */}

                {activeLeftTab === "submissions" && (
                  <div className="ws-fade">
                    <h2 className="ws-content-heading">
                      <History size={22} />

                      Submission History
                    </h2>

                    <SubmissionHistory
                      problemId={problemId}
                    />
                  </div>
                )}

                {/* AI CHAT */}

                {activeLeftTab === "chatAI" && (
                  <div className="ws-fade">
                    <h2 className="ws-content-heading">
                      <Sparkles size={22} />

                      AI Assistant
                    </h2>

                    <ChatAi problem={problem} />
                  </div>
                )}
              </div>
            </section>

            {/* RESIZE HANDLE */}

            <div
              className="ws-resizer"
              onPointerDown={startDragging}
              onDoubleClick={() => setLeftWidth(46)}
              title="Drag to resize. Double-click to reset."
            >
              <GripVertical size={15} />
            </div>
          </>
        )}

        {/* ================= RIGHT PANEL ================= */}

        <section
          className={`ws-panel ws-right-panel ${
            mobilePanel !== "editor" && !fullscreen
              ? "ws-mobile-hidden"
              : ""
          }`}
        >
          {/* EDITOR HEADER */}

          <div className="ws-editor-header">
            <div className="ws-editor-title">
              <CodeXml size={19} />

              Code Editor
            </div>

            <div className="ws-editor-actions">
              <button
                className="ws-icon"
                onClick={() =>
                  setFontSize((size) =>
                    Math.max(11, size - 1)
                  )
                }
                title="Decrease font size"
                aria-label="Decrease font size"
              >
                <Minus size={16} />
              </button>

              <span className="ws-font-size">
                {fontSize}
              </span>

              <button
                className="ws-icon"
                onClick={() =>
                  setFontSize((size) =>
                    Math.min(28, size + 1)
                  )
                }
                title="Increase font size"
                aria-label="Increase font size"
              >
                <Plus size={16} />
              </button>

              <div className="ws-divider" />

              <button
                className="ws-icon"
                onClick={handleCopy}
                title="Copy code"
                aria-label="Copy code"
              >
                {copied ? (
                  <Check size={18} color="#34d399" />
                ) : (
                  <Copy size={17} />
                )}
              </button>

              <button
                className="ws-icon"
                onClick={handleReset}
                disabled={busy}
                title="Reset code"
                aria-label="Reset code"
              >
                <RotateCcw size={17} />
              </button>

              <button
                className="ws-icon"
                onClick={() => setFullscreen(!fullscreen)}
                title="Expand editor"
                aria-label="Expand or restore editor"
              >
                {fullscreen ? (
                  <Minimize2 size={18} />
                ) : (
                  <Maximize2 size={18} />
                )}
              </button>
            </div>
          </div>

          {/* LANGUAGE TOOLBAR */}

          <div className="ws-toolbar">
            <select
              className="ws-language"
              value={selectedLanguage}
              disabled={busy}
              onChange={(event) =>
                handleLanguageChange(event.target.value)
              }
              aria-label="Programming language"
            >
              {(availableLanguages.length
                ? availableLanguages
                : Object.keys(langMap)
              ).map((language) => (
                <option key={language} value={language}>
                  {langMap[language]}
                </option>
              ))}
            </select>

            <div className="ws-save-status">
              <span className="ws-status-dot" />

              {copyError
                ? "Copy failed"
                : copied
                ? "Code copied"
                : saveStatus}
            </div>
          </div>

          {/* MONACO EDITOR */}

          <div className="ws-editor">
            <Editor
              height="100%"
              width="100%"
              language={selectedLanguage}
              value={code}
              onChange={handleEditorChange}
              beforeMount={configureMonaco}
              onMount={(editor) => {
                editorRef.current = editor;
              }}
              theme={
                lightMode ? "light" : "midnight-purple"
              }
              loading={
                <div className="ws-editor-loading">
                  <LoaderCircle
                    size={24}
                    className="animate-spin"
                  />

                  Loading editor...
                </div>
              }
              options={{
                fontSize,

                fontFamily:
                  "'JetBrains Mono', Consolas, 'Courier New', monospace",

                fontLigatures: true,

                minimap: {
                  enabled: false,
                },

                automaticLayout: true,

                scrollBeyondLastLine: false,

                wordWrap: "on",

                lineNumbers: "on",

                lineHeight: Math.round(fontSize * 1.65),

                tabSize: 2,

                insertSpaces: true,

                cursorBlinking: "smooth",

                cursorSmoothCaretAnimation: "on",

                smoothScrolling: true,

                roundedSelection: true,

                renderLineHighlight: "all",

                folding: true,

                glyphMargin: false,

                lineNumbersMinChars: 3,

                lineDecorationsWidth: 12,

                readOnly: busy,

                mouseWheelZoom: true,

                padding: {
                  top: 18,
                  bottom: 18,
                },

                bracketPairColorization: {
                  enabled: true,
                },

                guides: {
                  indentation: true,
                  bracketPairs: true,
                },

                scrollbar: {
                  verticalScrollbarSize: 8,
                  horizontalScrollbarSize: 8,
                },
              }}
            />
          </div>

          {/* ================= CONSOLE ================= */}

          {consoleOpen && (
            <div className="ws-console">
              <div className="ws-console-header">
                <div className="ws-console-tabs">
                  <button
                    className={
                      consoleTab === "testcase"
                        ? "ws-active"
                        : ""
                    }
                    onClick={() =>
                      setConsoleTab("testcase")
                    }
                  >
                    <FlaskConical size={16} />

                    Test Cases
                  </button>

                  <button
                    className={
                      consoleTab === "result"
                        ? "ws-active"
                        : ""
                    }
                    onClick={() =>
                      setConsoleTab("result")
                    }
                  >
                    <Trophy size={16} />

                    Result
                  </button>
                </div>

                <button
                  className="ws-icon"
                  onClick={() => setConsoleOpen(false)}
                  aria-label="Close console"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="ws-console-body">
                {/* TEST CASE RESULTS */}

                {consoleTab === "testcase" && (
                  <>
                    {running ? (
                      <div className="ws-processing">
                        <LoaderCircle
                          size={24}
                          className="animate-spin"
                        />

                        Running your code...
                      </div>
                    ) : (
                      <>
                        {runResult && (
                          <div
                            className={`ws-result-banner ${
                              runResult.success
                                ? "ws-success"
                                : "ws-failure"
                            }`}
                          >
                            {runResult.success ? (
                              <CircleCheck size={22} />
                            ) : (
                              <CircleX size={22} />
                            )}

                            <div>
                              <strong>
                                {runResult.success
                                  ? "All test cases passed"
                                  : "Execution failed"}
                              </strong>

                              {runResult.error && (
                                <pre className="ws-error-text">
                                  {String(runResult.error)}
                                </pre>
                              )}
                            </div>
                          </div>
                        )}

                        {runResult &&
                          (runResult.runtime != null ||
                            runResult.memory != null) && (
                            <div className="ws-metrics">
                              {runResult.runtime != null && (
                                <span>
                                  <Clock3 size={15} />

                                  {runResult.runtime} sec
                                </span>
                              )}

                              {runResult.memory != null && (
                                <span>
                                  <Cpu size={15} />

                                  {runResult.memory} KB
                                </span>
                              )}
                            </div>
                          )}

                        {displayCases.length > 0 ? (
                          <>
                            <div className="ws-case-tabs">
                              {displayCases.map(
                                (testCase, index) => (
                                  <button
                                    key={index}
                                    onClick={() =>
                                      setSelectedCase(index)
                                    }
                                    className={
                                      selectedCase === index
                                        ? "ws-case-active"
                                        : ""
                                    }
                                  >
                                    {testCase.status_id !=
                                      null && (
                                      <span
                                        style={{
                                          color:
                                            Number(
                                              testCase.status_id
                                            ) === 3
                                              ? "var(--ws-green)"
                                              : "var(--ws-red)",
                                        }}
                                      >
                                        ●
                                      </span>
                                    )}

                                    Case {index + 1}
                                  </button>
                                )
                              )}
                            </div>

                            {currentCase && (
                              <div className="ws-case-content">
                                <div>
                                  <label>Input</label>

                                  <pre>
                                    {currentCase.stdin ??
                                      currentCase.input ??
                                      "—"}
                                  </pre>
                                </div>

                                <div>
                                  <label>
                                    Expected Output
                                  </label>

                                  <pre className="ws-output">
                                    {currentCase.expected_output ??
                                      currentCase.output ??
                                      "—"}
                                  </pre>
                                </div>

                                {resultCases.length > 0 && (
                                  <div>
                                    <label>
                                      Your Output
                                    </label>

                                    <pre
                                      style={{
                                        color:
                                          Number(
                                            currentCase.status_id
                                          ) === 3
                                            ? "var(--ws-green)"
                                            : "var(--ws-red)",
                                      }}
                                    >
                                      {currentCase.stdout ??
                                        "No output"}
                                    </pre>
                                  </div>
                                )}

                                {(currentCase.stderr ||
                                  currentCase.compile_output) && (
                                  <pre className="ws-error-text">
                                    {currentCase.stderr ||
                                      currentCase.compile_output}
                                  </pre>
                                )}
                              </div>
                            )}
                          </>
                        ) : (
                          !runResult && (
                            <p className="ws-muted">
                              Run your code to see test
                              results.
                            </p>
                          )
                        )}
                      </>
                    )}
                  </>
                )}

                {/* SUBMISSION RESULT */}

                {consoleTab === "result" && (
                  <>
                    {submitting ? (
                      <div className="ws-processing">
                        <LoaderCircle
                          size={24}
                          className="animate-spin"
                        />

                        Evaluating your submission...
                      </div>
                    ) : submitResult ? (
                      <>
                        <div
                          className={`ws-result-banner ${
                            submitResult.accepted
                              ? "ws-success"
                              : "ws-failure"
                          }`}
                        >
                          {submitResult.accepted ? (
                            <Trophy size={27} />
                          ) : (
                            <CircleX size={25} />
                          )}

                          <div>
                            <strong>
                              {submitResult.accepted
                                ? "Accepted"
                                : "Submission unsuccessful"}
                            </strong>

                            {submitResult.error && (
                              <pre className="ws-error-text">
                                {String(submitResult.error)}
                              </pre>
                            )}
                          </div>
                        </div>

                        <div className="ws-result-grid">
                          {submitResult.passedTestCases !=
                            null && (
                            <div className="ws-result-card">
                              <CircleCheck size={19} />

                              <span>Test Cases</span>

                              <strong>
                                {
                                  submitResult.passedTestCases
                                }
                                /
                                {submitResult.totalTestCases ??
                                  "—"}
                              </strong>
                            </div>
                          )}

                          {submitResult.runtime != null && (
                            <div className="ws-result-card">
                              <Clock3 size={19} />

                              <span>Runtime</span>

                              <strong>
                                {submitResult.runtime} sec
                              </strong>
                            </div>
                          )}

                          {submitResult.memory != null && (
                            <div className="ws-result-card">
                              <Cpu size={19} />

                              <span>Memory</span>

                              <strong>
                                {submitResult.memory} KB
                              </strong>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="ws-empty">
                        <Send size={30} />

                        <h3>No submissions yet</h3>

                        <p>
                          Submit your code to see the
                          evaluation result.
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* ================= ACTION BAR ================= */}

          <div className="ws-action-bar">
            <button
              className="ws-console-toggle"
              onClick={() =>
                setConsoleOpen(!consoleOpen)
              }
            >
              <Terminal size={17} />

              Console

              {consoleOpen ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronUp size={16} />
              )}
            </button>

            <div className="ws-action-buttons">
              <button
                className="ws-run"
                onClick={handleRun}
                disabled={busy || !code.trim()}
              >
                {running ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Play size={17} />
                )}

                {running ? "Running..." : "Run"}
              </button>

              <button
                className="ws-submit"
                onClick={handleSubmitCode}
                disabled={busy || !code.trim()}
              >
                {submitting ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Send size={17} />
                )}

                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ProblemPage;