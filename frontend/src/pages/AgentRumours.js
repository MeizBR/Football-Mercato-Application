
import React, { useEffect, useMemo, useState } from "react";

import Header from "../components/Header";
import Navbar from "../components/Navbar";
import ClubsBar from "../components/ClubsBar";
import Footer from "../components/Footer";

import { fetchAgentRumours } from "../services/fetchAgentRumours";
import RumourCard from "../components/rumoursComponents/agentRumourCard";

import "../styles/agentRumours.css";

function AgentRumours() {
  const [rumours, setRumours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filters
  const [search, setSearch] = useState("");
  const [credibility, setCredibility] = useState("all");
  const [windowFilter, setWindowFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  // Custom date range
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadRumours = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetchAgentRumours();

        if (mounted) {
          setRumours(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        console.error("Failed to fetch rumours:", err);

        if (mounted) {
          setError(
            "Unable to load transfer rumours. Please try again."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadRumours();

    return () => {
      mounted = false;
    };
  }, []);

  // Theme management
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("meirizio-theme") || "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("meirizio-theme", theme);
    } catch {
      // Theme still works for the current session.
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(current =>
      current === "light" ? "dark" : "light"
    );
  };

  // Calculate statistics dynamically
  const stats = useMemo(() => ({
    total: rumours.length,

    highCredibility: rumours.filter(
      r => r.credibility === "high"
    ).length,

    monitored: rumours.filter(
      r => ["monitor", "watch"].includes(
        r.agent_feedback?.decision
      )
    ).length,

    highPriority: rumours.filter(
      r => r.agent_feedback?.priority === "high"
    ).length,
  }), [rumours]);

  // Reset all filters
  const clearFilters = () => {
    setSearch("");
    setCredibility("all");
    setWindowFilter("all");
    setDateFilter("all");
    setStartDate("");
    setEndDate("");
  };

  // Quick date filter
  const getQuickStartDate = (filter) => {
    const now = new Date();
    const date = new Date(now);

    switch (filter) {
      case "today":
        date.setHours(0, 0, 0, 0);
        return date;

      case "7days":
        date.setDate(date.getDate() - 7);
        return date;

      case "30days":
        date.setDate(date.getDate() - 30);
        return date;

      case "90days":
        date.setDate(date.getDate() - 90);
        return date;

      default:
        return null;
    }
  };

  // Search and filtering
  const filteredRumours = useMemo(() => {
    const now = new Date();
    const quickStartDate = getQuickStartDate(dateFilter);

    const customStart = startDate
      ? new Date(`${startDate}T00:00:00`)
      : null;

    const customEnd = endDate
      ? new Date(`${endDate}T23:59:59.999`)
      : null;

    return rumours
      .filter(r => {
        const query = search.trim().toLowerCase();

        const matchesSearch =
          !query ||
          r.player_name?.toLowerCase().includes(query) ||
          r.current_club?.toLowerCase().includes(query) ||
          r.interested_clubs?.some(club =>
            club.toLowerCase().includes(query)
          );

        const matchesCredibility =
          credibility === "all" ||
          r.credibility === credibility;

        const matchesWindow =
          windowFilter === "all" ||
          (windowFilter === "winter" &&
            (r.probability?.winter_mercato?.score ?? 0) > 0) ||
          (windowFilter === "summer" &&
            (r.probability?.summer_mercato?.score ?? 0) > 0);

        const updatedAt = r.last_updated_at
          ? new Date(r.last_updated_at)
          : null;

        const validDate =
          updatedAt && !Number.isNaN(updatedAt.getTime());

        let matchesDate = true;

        if (quickStartDate) {
          matchesDate =
            validDate &&
            updatedAt >= quickStartDate &&
            updatedAt <= now;
        }

        if (customStart || customEnd) {
          matchesDate =
            validDate &&
            (!customStart || updatedAt >= customStart) &&
            (!customEnd || updatedAt <= customEnd);
        }

        return (
          matchesSearch &&
          matchesCredibility &&
          matchesWindow &&
          matchesDate
        );
      })
      .sort((a, b) => {
        return (
          new Date(b.last_updated_at || 0) -
          new Date(a.last_updated_at || 0)
        );
      });
  }, [
    rumours,
    search,
    credibility,
    windowFilter,
    dateFilter,
    startDate,
    endDate,
  ]);

  // Active filter indicator
  const hasActiveFilters =
    search ||
    credibility !== "all" ||
    windowFilter !== "all" ||
    dateFilter !== "all" ||
    startDate ||
    endDate;

  return (
    <>
      <Header />
      {/* <Navbar /> */}
      <ClubsBar />

      <main className={`rumours-page ${theme === "dark" ? "dark-mode" : ""}`}>

        {/* PAGE HEADER */}
        <section className="rumours-hero">
          <div className="hero-content">
            <span className="hero-label">
              MEIRIZIO TRANSFER CENTRE
            </span>

            <h1>
              Transfer <span>Rumours</span>
            </h1>

            <p>
              Follow the latest transfer developments,
              discover reported interests and explore
              AI-powered transfer predictions.
            </p>
          </div>

          <div className="hero-actions">

            <div className="hero-status">
              <span className="status-dot"></span>
              AI MONITORING ACTIVE
            </div>

            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              aria-pressed={theme === "dark"}
            >
              <span>{theme === "light" ? "🌙" : "☀️"}</span>
              <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
            </button>

          </div>
        </section>

        {/* STATISTICS */}
        <section className="rumours-stats">

          <div className="stat-card">
            <span className="stat-icon">⚽</span>
            <div>
              <h2>{stats.total}</h2>
              <p>Total rumours</p>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">✓</span>
            <div>
              <h2>{stats.highCredibility}</h2>
              <p>High credibility</p>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">◉</span>
            <div>
              <h2>{stats.monitored}</h2>
              <p>AI monitored</p>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">↗</span>
            <div>
              <h2>{stats.highPriority}</h2>
              <p>High priority</p>
            </div>
          </div>

        </section>

        {/* FILTERS */}
        <section className="rumours-toolbar">

          <div className="search-box">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search players or clubs..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")}>
                ✕
              </button>
            )}
          </div>

          <select
            value={credibility}
            onChange={e => setCredibility(e.target.value)}
          >
            <option value="all">All credibility</option>
            <option value="high">High credibility</option>
            <option value="medium">Medium credibility</option>
            <option value="low">Low credibility</option>
          </select>

          <select
            value={windowFilter}
            onChange={e => setWindowFilter(e.target.value)}
          >
            <option value="all">All windows</option>
            <option value="winter">Winter mercato</option>
            <option value="summer">Summer mercato</option>
          </select>

          <select
            value={dateFilter}
            onChange={e => {
              setDateFilter(e.target.value);
              setStartDate("");
              setEndDate("");
            }}
          >
            <option value="all">All dates</option>
            <option value="today">Today</option>
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
            <option value="90days">Last 90 days</option>
          </select>

        </section>

        {/* CUSTOM DATE RANGE */}
        <section className="date-range-panel">

          <div className="date-range-heading">
            <div>
              <h3>📅 Custom date range</h3>
              <p>Find reports updated during a specific period</p>
            </div>

            {(startDate || endDate) && (
              <button
                className="clear-date-button"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                }}
              >
                Clear dates ✕
              </button>
            )}
          </div>

          <div className="date-range-inputs">

            <div className="date-input-group">
              <label htmlFor="start-date">FROM</label>
              <input
                id="start-date"
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={e => {
                  setStartDate(e.target.value);
                  setDateFilter("all");
                }}
              />
            </div>

            <span className="date-range-separator">→</span>

            <div className="date-input-group">
              <label htmlFor="end-date">TO</label>
              <input
                id="end-date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={e => {
                  setEndDate(e.target.value);
                  setDateFilter("all");
                }}
              />
            </div>

          </div>

          {(startDate || endDate) && (
            <p className="date-range-hint">
              {startDate && endDate
                ? `Showing reports from ${startDate} to ${endDate}`
                : startDate
                  ? `Showing reports from ${startDate} onwards`
                  : `Showing reports up to ${endDate}`}
            </p>
          )}

        </section>

        {/* RESULTS HEADER */}
        <section className="rumours-results-header">
          <div>
            <h2>Latest Reports</h2>
            <p>
              {filteredRumours.length} of {rumours.length} transfer rumours found
            </p>
          </div>

          <div className="results-actions">
            {hasActiveFilters && (
              <button
                className="clear-filters-button"
                onClick={clearFilters}
              >
                Reset filters ✕
              </button>
            )}

            <span className="results-tag">
              UPDATED REPORTS
            </span>
          </div>
        </section>

        {/* CONTENT */}
        {loading ? (

          <div className="rumours-message">
            <div className="loading-spinner"></div>
            <p>Loading transfer intelligence...</p>
          </div>

        ) : error ? (

          <div className="rumours-message error-message">
            <h3>Something went wrong</h3>
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>

        ) : filteredRumours.length === 0 ? (

          <div className="rumours-message">
            <h3>No rumours found</h3>
            <p>
              Try changing your search, date range or filter criteria.
            </p>
            {hasActiveFilters && (
              <button onClick={clearFilters}>
                Clear all filters
              </button>
            )}
          </div>

        ) : (

          <section className="rumours-grid">
            {filteredRumours.map((rumour, index) => (
              <RumourCard
                key={rumour._id || rumour.id || index}
                rumour={rumour}
              />
            ))}
          </section>

        )}

      </main>

      <Footer />
    </>
  );
}

export default AgentRumours;
