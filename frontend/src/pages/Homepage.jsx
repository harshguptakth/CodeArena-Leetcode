import { useEffect, useMemo, useRef, useState } from "react";

import { NavLink, useNavigate } from "react-router";

import { useDispatch, useSelector } from "react-redux";

import axiosClient from "../utils/axiosClient";

import { logoutUser } from "../authSlice";

import {
  Code2,
  CodeXml,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  ShieldCheck,
  Search,
  Bookmark,
  Layers,
  CircleCheck,
  Circle,
  ArrowRight,
  ArrowUpRight,
  Shuffle,
  Target,
  Trophy,
  Sparkles,
  BookOpen,
  ChartNoAxesCombined,
  RefreshCw,
  SearchX,
} from "lucide-react";

const initialFilters = {
  search: "",
  difficulty: "all",
  status: "all",
  tag: "all",
  sort: "default",
};

const formatTag = (tag) => {
  if (!tag) return "General";

  if (tag.toLowerCase() === "dp") return "DP";

  return tag
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (char) => char.toUpperCase());
};

const getTags = (problem) => {
  if (Array.isArray(problem.tags)) {
    return problem.tags.filter(Boolean);
  }

  return problem.tags ? [problem.tags] : [];
};

const getDifficulty = (problem) => {
  return problem.difficulty?.toLowerCase() || "";
};

function Homepage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);

  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [progressError, setProgressError] = useState(false);

  const [filters, setFilters] = useState(initialFilters);

  const [activeTab, setActiveTab] = useState("all");

  const [profileOpen, setProfileOpen] = useState(false);

  const [retry, setRetry] = useState(0);

  const [visibleCount, setVisibleCount] = useState(15);

  const profileRef = useRef(null);

  const [lightMode, setLightMode] = useState(() => {
    try {
      return localStorage.getItem("coding-theme") === "light";
    } catch {
      return false;
    }
  });

  const bookmarkKey = `coding-bookmarks-${
    user?._id || user?.emailId || user?.firstName
  }`;

  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(bookmarkKey) || "[]"
      );

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [storageError, setStorageError] = useState(false);

  // Fetch problems and solved problems.

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      setLoading(true);
      setError(false);
      setProgressError(false);

      const [problemResult, solvedResult] =
        await Promise.allSettled([
          axiosClient.get("/problem/getAllProblem"),

          axiosClient.get("/problem/problemSolvedByUser"),
        ]);

      if (!active) return;

      if (
        problemResult.status === "fulfilled" &&
        Array.isArray(problemResult.value.data)
      ) {
        setProblems(problemResult.value.data);
      } else {
        setProblems([]);
        setError(true);
      }

      if (
        solvedResult.status === "fulfilled" &&
        Array.isArray(solvedResult.value.data)
      ) {
        setSolvedProblems(solvedResult.value.data);
      } else {
        setSolvedProblems([]);
        setProgressError(true);
      }

      setLoading(false);
    };

    fetchData();

    return () => {
      active = false;
    };
  }, [user?._id, retry]);

  // Close profile menu when clicking outside.

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Theme switching.

  const toggleTheme = () => {
    const newTheme = !lightMode;

    setLightMode(newTheme);

    try {
      localStorage.setItem(
        "coding-theme",
        newTheme ? "light" : "dark"
      );
    } catch {
      console.warn("Theme could not be saved.");
    }
  };

  // Logout.

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  // Bookmarks.

  const toggleBookmark = (problemId) => {
    const updated = bookmarks.includes(problemId)
      ? bookmarks.filter((id) => id !== problemId)
      : [...bookmarks, problemId];

    setBookmarks(updated);

    try {
      localStorage.setItem(
        bookmarkKey,
        JSON.stringify(updated)
      );

      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  };

  // Solved problem IDs.

  const solvedIds = useMemo(() => {
    return new Set(
      solvedProblems.map((problem) => problem?._id ?? problem)
    );
  }, [solvedProblems]);

  const totalProblems = problems.length;

  const solvedCount = problems.filter((problem) =>
    solvedIds.has(problem._id)
  ).length;

  const unsolvedCount = totalProblems - solvedCount;

  const progressAvailable = !progressError && !error && !loading;

  const completionPercentage =
    totalProblems > 0
      ? Math.round((solvedCount / totalProblems) * 100)
      : 0;

  const savedCount = problems.filter((problem) =>
    bookmarks.includes(problem._id)
  ).length;

  // Dynamic difficulty analysis.

  const difficultyStats = [
    {
      name: "Easy",
      value: "easy",
      color: "var(--green)",
    },
    {
      name: "Medium",
      value: "medium",
      color: "var(--yellow)",
    },
    {
      name: "Hard",
      value: "hard",
      color: "var(--red)",
    },
  ].map((item) => {
    const levelProblems = problems.filter(
      (problem) => getDifficulty(problem) === item.value
    );

    return {
      ...item,

      total: levelProblems.length,

      solved: levelProblems.filter((problem) =>
        solvedIds.has(problem._id)
      ).length,
    };
  });

  // Dynamic tags from database.

  const availableTags = useMemo(() => {
    return [
      ...new Set(problems.flatMap((problem) => getTags(problem))),
    ].sort();
  }, [problems]);

  // Search, filter and sorting.

  const filteredProblems = useMemo(() => {
    const searchText = filters.search.trim().toLowerCase();

    const result = problems.filter((problem) => {
      const tags = getTags(problem);

      const searchMatch =
        problem.title?.toLowerCase().includes(searchText) ||
        tags.some((tag) =>
          formatTag(tag).toLowerCase().includes(searchText)
        );

      const difficultyMatch =
        filters.difficulty === "all" ||
        getDifficulty(problem) === filters.difficulty;

      const tagMatch =
        filters.tag === "all" ||
        tags.includes(filters.tag);

      const isSolved = solvedIds.has(problem._id);

      const statusMatch =
        filters.status === "all" ||
        (progressAvailable &&
          ((filters.status === "solved" && isSolved) ||
            (filters.status === "unsolved" && !isSolved)));

      const bookmarkMatch =
        activeTab === "all" ||
        bookmarks.includes(problem._id);

      return (
        searchMatch &&
        difficultyMatch &&
        tagMatch &&
        statusMatch &&
        bookmarkMatch
      );
    });

    if (filters.sort === "alphabetical") {
      result.sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    if (filters.sort === "difficulty") {
      const order = {
        easy: 1,
        medium: 2,
        hard: 3,
      };

      result.sort(
        (a, b) =>
          (order[getDifficulty(a)] ?? 4) -
          (order[getDifficulty(b)] ?? 4)
      );
    }

    return result;
  }, [
    problems,
    filters,
    solvedIds,
    bookmarks,
    activeTab,
    progressAvailable,
  ]);

  const changeFilter = (key, value) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    setVisibleCount(15);
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setVisibleCount(15);
  };

  const hasFilters = Object.keys(initialFilters).some(
    (key) => filters[key] !== initialFilters[key]
  );

  // Random problem.

  const handleRandomProblem = () => {
    if (!filteredProblems.length) return;

    const randomIndex = Math.floor(
      Math.random() * filteredProblems.length
    );

    navigate(`/problem/${filteredProblems[randomIndex]._id}`);
  };

  // Next practice problem.

  const nextProblem =
    problems.find((problem) => !solvedIds.has(problem._id)) ||
    problems[0];

  const firstName =
    user?.firstName?.trim().split(" ")[0] || "Coder";

  const statistics = [
    {
      title: "Total Problems",
      value: loading || error ? "—" : totalProblems,
      icon: Layers,
      color: "#a78bfa",
      background: "#8b5cf61c",
    },
    {
      title: "Solved",
      value: progressAvailable ? solvedCount : "—",
      icon: CircleCheck,
      color: "#34d399",
      background: "#10b9811c",
    },
    {
      title: "Remaining",
      value: progressAvailable ? unsolvedCount : "—",
      icon: Target,
      color: "#fbbf24",
      background: "#f59e0b1c",
    },
    {
      title: "Bookmarked",
      value: loading || error ? "—" : savedCount,
      icon: Bookmark,
      color: "#60a5fa",
      background: "#3b82f61c",
    },
  ];

  return (
    <div
      className={`coding-app ${lightMode ? "light-mode" : ""}`}
      data-theme={lightMode ? "light" : "dark"}
    >
      {/* NAVBAR */}

      <nav className="pro-navbar">
        <div className="pro-container nav-inner">
          <NavLink to="/" className="brand-logo">
            <div className="logo-box">
              <CodeXml size={25} strokeWidth={2.5} />
            </div>

            <span>
              Leet
              <span style={{ color: "var(--purple)" }}>
                Code
              </span>
            </span>
          </NavLink>

          <div className="nav-actions">
            <button
              className="icon-button"
              onClick={toggleTheme}
              aria-label={
                lightMode ? "Enable dark mode" : "Enable light mode"
              }
              title="Switch theme"
            >
              {lightMode ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            <div className="relative" ref={profileRef}>
              <button
                className="profile-button"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-expanded={profileOpen}
              >
                <div className="profile-avatar">
                  {firstName.charAt(0).toUpperCase()}
                </div>

                <span className="profile-name">
                  {user?.firstName}
                </span>

                <ChevronDown
                  size={17}
                  style={{
                    transform: profileOpen
                      ? "rotate(180deg)"
                      : "rotate(0deg)",
                  }}
                />
              </button>

              {profileOpen && (
                <div className="profile-menu">
                  <div
                    className="px-3 py-3 mb-1"
                    style={{
                      borderBottom: "1px solid var(--border)",
                    }}
                  >
                    <p className="font-semibold break-words">
                      {user?.firstName}
                    </p>

                    <p
                      className="text-xs mt-1 break-words"
                      style={{ color: "var(--muted)" }}
                    >
                      {user?.emailId}
                    </p>
                  </div>

                  {user?.role === "admin" && (
                    <NavLink to="/admin">
                      <ShieldCheck size={18} />

                      Admin Panel
                    </NavLink>
                  )}

                  <button
                    onClick={handleLogout}
                    style={{ color: "var(--red)" }}
                  >
                    <LogOut size={18} />

                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* MAIN DASHBOARD */}

      <main className="pro-container dashboard-content">
        <div className="dashboard-top">
          {/* WELCOME CARD */}

          <section className="welcome-card">
            <div className="hero-code">
              <Code2 size={185} strokeWidth={1.4} />
            </div>

            <div className="welcome-label">
              <Sparkles size={16} />

              YOUR PRACTICE SPACE
            </div>

            <h1 className="welcome-title">
              Welcome back, {firstName}!
            </h1>

            <p className="welcome-text">
              {progressAvailable &&
              totalProblems > 0 &&
              solvedCount === totalProblems
                ? "You've solved every available problem. Time to revisit your favorites."
                : "Build your coding skills, track your progress and prepare for your next interview."}
            </p>

            {nextProblem && (
              <NavLink
                to={`/problem/${nextProblem._id}`}
                className="start-button"
              >
                {progressAvailable && solvedCount > 0
                  ? solvedCount === totalProblems
                    ? "Review Problems"
                    : "Continue Practice"
                  : "Start Practicing"}

                <ArrowRight size={18} />
              </NavLink>
            )}
          </section>

          {/* PROGRESS CARD */}

          <section className="progress-card">
            <div className="section-heading">
              <span>My Progress</span>

              <ChartNoAxesCombined
                size={21}
                style={{ color: "var(--purple)" }}
              />
            </div>

            <div className="progress-content">
              <div
                className="progress-circle"
                style={{
                  background: `conic-gradient(
                    #8b5cf6 ${
                      progressAvailable ? completionPercentage : 0
                    }%,
                    var(--surface-secondary) 0%
                  )`,
                }}
              >
                <div className="progress-inner">
                  <span className="progress-percentage">
                    {progressAvailable
                      ? `${completionPercentage}%`
                      : "—"}
                  </span>

                  <span className="progress-caption">
                    {progressAvailable
                      ? `${solvedCount} / ${totalProblems}`
                      : "Unavailable"}
                  </span>
                </div>
              </div>

              <div className="difficulty-details">
                {difficultyStats.map((item) => (
                  <div
                    key={item.name}
                    className="difficulty-row"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="difficulty-dot"
                        style={{ background: item.color }}
                      />

                      <span>{item.name}</span>
                    </div>

                    <div className="whitespace-nowrap">
                      <strong>
                        {progressAvailable ? item.solved : "—"}
                      </strong>

                      <span style={{ color: "var(--muted)" }}>
                        {" "}
                        / {loading || error ? "—" : item.total}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {progressError && (
              <button
                className="clear-filter mt-4"
                onClick={() => setRetry((value) => value + 1)}
              >
                Retry loading progress
              </button>
            )}
          </section>
        </div>

        {/* STATISTICS CARDS */}

        <section className="statistics-grid">
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <div className="stat-box" key={item.title}>
                <div
                  className="stat-icon"
                  style={{
                    background: item.background,
                    color: item.color,
                  }}
                >
                  <Icon size={23} />
                </div>

                <div>
                  <div className="stat-value">
                    {item.value}
                  </div>

                  <div className="stat-title">
                    {item.title}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {storageError && (
          <p
            className="mt-4 text-sm"
            style={{ color: "var(--yellow)" }}
          >
            Bookmarks are temporary because browser storage is
            unavailable.
          </p>
        )}

        {/* PROBLEMS SECTION */}

        <section className="problem-section">
          <div className="problem-tabs">
            <div className="tab-group">
              <button
                className={`problem-tab ${
                  activeTab === "all" ? "active-tab" : ""
                }`}
                onClick={() => {
                  setActiveTab("all");
                  setVisibleCount(15);
                }}
                aria-pressed={activeTab === "all"}
              >
                <BookOpen size={18} />

                Problems

                <span className="tab-count">
                  {totalProblems}
                </span>
              </button>

              <button
                className={`problem-tab ${
                  activeTab === "saved" ? "active-tab" : ""
                }`}
                onClick={() => {
                  setActiveTab("saved");
                  setVisibleCount(15);
                }}
                aria-pressed={activeTab === "saved"}
              >
                <Bookmark size={18} />

                Saved

                <span className="tab-count">
                  {savedCount}
                </span>
              </button>
            </div>

            <button
              className="random-button"
              onClick={handleRandomProblem}
              disabled={!filteredProblems.length}
              aria-label="Pick a random problem"
            >
              <Shuffle size={17} />

              <span>Pick Random</span>
            </button>
          </div>

          {/* SEARCH AND FILTERS */}

          <div className="filter-container">
            <div className="search-box">
              <Search size={19} />

              <input
                type="search"
                placeholder="Search problems or topics..."
                aria-label="Search problems"
                value={filters.search}
                onChange={(event) =>
                  changeFilter("search", event.target.value)
                }
              />
            </div>

            <select
              className="filter-select"
              aria-label="Filter by status"
              value={filters.status}
              disabled={!progressAvailable}
              onChange={(event) =>
                changeFilter("status", event.target.value)
              }
            >
              <option value="all">All Status</option>

              <option value="solved">Solved</option>

              <option value="unsolved">Unsolved</option>
            </select>

            <select
              className="filter-select"
              aria-label="Filter by difficulty"
              value={filters.difficulty}
              onChange={(event) =>
                changeFilter("difficulty", event.target.value)
              }
            >
              <option value="all">All Difficulties</option>

              <option value="easy">Easy</option>

              <option value="medium">Medium</option>

              <option value="hard">Hard</option>
            </select>

            <select
              className="filter-select"
              aria-label="Filter by topic"
              value={filters.tag}
              onChange={(event) =>
                changeFilter("tag", event.target.value)
              }
            >
              <option value="all">All Topics</option>

              {availableTags.map((tag) => (
                <option key={tag} value={tag}>
                  {formatTag(tag)}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              aria-label="Sort problems"
              value={filters.sort}
              onChange={(event) =>
                changeFilter("sort", event.target.value)
              }
            >
              <option value="default">Sort By</option>

              <option value="alphabetical">Name A-Z</option>

              <option value="difficulty">Easy to Hard</option>
            </select>
          </div>

          {hasFilters && (
            <div className="flex justify-between items-center mb-4">
              <span
                className="text-sm"
                style={{ color: "var(--muted)" }}
              >
                {filteredProblems.length} problems found
              </span>

              <button
                className="clear-filter"
                onClick={clearFilters}
              >
                Clear all filters
              </button>
            </div>
          )}

          {/* PROBLEM TABLE */}

          <div className="problem-table-wrapper">
            {loading ? (
              <div role="status" aria-label="Loading problems">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div className="loading-row" key={item} />
                ))}
              </div>
            ) : error ? (
              <div className="empty-state" role="alert">
                <RefreshCw size={42} />

                <h3 className="text-lg font-semibold">
                  Unable to load problems
                </h3>

                <p className="mt-2 text-sm">
                  Please check your backend connection.
                </p>

                <button
                  className="clear-filter mt-5"
                  onClick={() => setRetry((value) => value + 1)}
                >
                  Try Again
                </button>
              </div>
            ) : filteredProblems.length === 0 ? (
              <div className="empty-state">
                {activeTab === "saved" && savedCount === 0 ? (
                  <Bookmark size={45} />
                ) : (
                  <SearchX size={45} />
                )}

                <h3
                  className="text-lg font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  {activeTab === "saved" && savedCount === 0
                    ? "No saved problems yet"
                    : "No problems found"}
                </h3>

                <p className="mt-2 text-sm">
                  {activeTab === "saved" && savedCount === 0
                    ? "Click the bookmark icon beside a problem to save it."
                    : "Try changing your search or filters."}
                </p>

                {hasFilters && (
                  <button
                    className="clear-filter mt-4"
                    onClick={clearFilters}
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <table className="problem-table">
                  <thead>
                    <tr>
                      <th>Status</th>

                      <th>Problem Name</th>

                      <th>Difficulty</th>

                      <th>Topics</th>

                      <th>Save</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProblems
                      .slice(0, visibleCount)
                      .map((problem) => {
                        const isSolved = solvedIds.has(
                          problem._id
                        );

                        const isSaved = bookmarks.includes(
                          problem._id
                        );

                        const difficulty =
                          getDifficulty(problem);

                        return (
                          <tr key={problem._id}>
                            <td>
                              {!progressAvailable ? (
                                <span>—</span>
                              ) : isSolved ? (
                                <CircleCheck
                                  size={21}
                                  aria-label="Solved"
                                  style={{
                                    color: "var(--green)",
                                  }}
                                />
                              ) : (
                                <Circle
                                  size={19}
                                  aria-label="Unsolved"
                                  style={{
                                    color: "var(--muted)",
                                  }}
                                />
                              )}
                            </td>

                            <td>
                              <NavLink
                                to={`/problem/${problem._id}`}
                                className="problem-link"
                              >
                                {problem.title}

                                <ArrowUpRight size={16} />
                              </NavLink>
                            </td>

                            <td>
                              <span
                                className={`difficulty-badge badge-${difficulty}`}
                              >
                                {difficulty}
                              </span>
                            </td>

                            <td>
                              <div className="flex flex-wrap gap-2">
                                {getTags(problem).map((tag) => (
                                  <button
                                    key={tag}
                                    className="topic-badge"
                                    onClick={() =>
                                      changeFilter("tag", tag)
                                    }
                                  >
                                    {formatTag(tag)}
                                  </button>
                                ))}
                              </div>
                            </td>

                            <td>
                              <button
                                className={`bookmark-btn ${
                                  isSaved ? "saved" : ""
                                }`}
                                onClick={() =>
                                  toggleBookmark(problem._id)
                                }
                                aria-label={
                                  isSaved
                                    ? `Remove ${problem.title} from saved`
                                    : `Save ${problem.title}`
                                }
                                aria-pressed={isSaved}
                                title={
                                  isSaved
                                    ? "Remove Bookmark"
                                    : "Save Problem"
                                }
                              >
                                <Bookmark
                                  size={19}
                                  fill={
                                    isSaved
                                      ? "currentColor"
                                      : "none"
                                  }
                                />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>

                {filteredProblems.length > visibleCount && (
                  <div className="text-center py-5">
                    <button
                      className="clear-filter"
                      onClick={() =>
                        setVisibleCount((value) => value + 15)
                      }
                    >
                      Show More Problems (
                      {filteredProblems.length - visibleCount}{" "}
                      remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}

          <div
            className="flex items-center justify-center gap-2 mt-8 text-sm"
            style={{ color: "var(--muted)" }}
          >
            <Trophy size={16} />

            Practice consistently. Improve every day.
          </div>
        </section>
      </main>
    </div>
  );
}

export default Homepage;