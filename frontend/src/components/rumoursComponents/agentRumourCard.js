
import React, { useState } from "react";

function formatFee(fee) {
  if (fee?.amount == null) return "Undisclosed";

  const amount = fee.amount;
  const currency = fee.currency || "EUR";

  const symbols = {
    EUR: "€",
    GBP: "£",
    USD: "$",
  };

  const symbol = symbols[currency] || `${currency} `;

  if (amount >= 1000000) {
    const millions = amount / 1000000;

    return `${symbol}${Number(millions.toFixed(1))}M`;
  }

  return `${symbol}${amount.toLocaleString()}`;
}

function formatDate(date) {
  if (!date) return "Unknown";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Unknown";

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ProbabilityBar({ label, data, color }) {
  if (!data) return null;

  const score = Math.min(
    100,
    Math.max(0, Number(data.score) || 0)
  );

  return (
    <div className="probability-item">

      <div className="probability-label">
        <span>
          {label} {data.season || ""}
        </span>

        <strong>{score}%</strong>
      </div>

      <div className="probability-track">
        <div
          className={`probability-fill ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>

    </div>
  );
}

function RumourCard({ rumour }) {
  const [expanded, setExpanded] = useState(false);

  const {
    player_name,
    current_club,
    interested_clubs = [],
    rumour: transfer = {},
    credibility,
    status,
    probability = {},
    analysis = {},
    agent_feedback = {},
    summary,
    sources = [],
    player_image,
    last_updated_at,
  } = rumour;

  const credibilityClass =
    ["high", "medium", "low"].includes(credibility)
      ? credibility
      : "unknown";

  const decision = agent_feedback.decision || "unreviewed";
  const priority = agent_feedback.priority || "normal";

  const imageFallback =
    "https://placehold.co/400x500/172033/FFFFFF?text=Player";

  return (
    <article className="rumour-card">

      {/* PLAYER HEADER */}
      <div className="rumour-player-section">

        <div className="player-image-container">
          <img
            src={player_image || imageFallback}
            alt={player_name}
            onError={e => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = imageFallback;
            }}
          />

          <span className={`credibility-badge ${credibilityClass}`}>
            {credibility || "Unknown"} credibility
          </span>
        </div>

        <div className="player-information">

          <div className="player-topline">
            <span className="rumour-tag">
              {rumour.tag?.replaceAll("-", " ") || "Transfer rumour"}
            </span>

            <span className="rumour-date">
              {formatDate(last_updated_at)}
            </span>
          </div>

          <h3>{player_name}</h3>

          <p className="current-club">
            Current club: <strong>{current_club}</strong>
          </p>

          <div className="interested-clubs">
            <span>INTERESTED CLUBS</span>

            <div className="club-chips">
              {interested_clubs.map((club, index) => (
                <span key={`${club}-${index}`} className="club-chip">
                  {club}
                </span>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* TRANSFER DETAILS */}
      <div className="transfer-details">

        <div className="transfer-detail">
          <span>REPORTED FEE</span>
          <strong>
            {formatFee(transfer.reported_fee)}
          </strong>
        </div>

        <div className="transfer-detail">
          <span>TRANSFER TYPE</span>
          <strong>
            {transfer.transfer_type || "Unknown"}
          </strong>
        </div>

        <div className="transfer-detail">
          <span>STATUS</span>
          <strong className="status-text">
            {status || "Unknown"}
          </strong>
        </div>

      </div>

      {/* PROBABILITY */}
      <div className="probability-section">

        <div className="section-heading">
          <h4>Transfer Probability</h4>
          <span>AI ESTIMATION</span>
        </div>

        <ProbabilityBar
          label="Winter mercato"
          data={probability.winter_mercato}
          color="winter-fill"
        />

        <ProbabilityBar
          label="Summer mercato"
          data={probability.summer_mercato}
          color="summer-fill"
        />

      </div>

      {/* SUMMARY */}
      <div className="rumour-summary">
        <span className="summary-label">LATEST REPORT</span>
        <p>
          {summary || analysis.reasoning || "No summary available."}
        </p>
      </div>

      {/* AI FEEDBACK */}
      <div className="agent-feedback">

        <div className="agent-header">
          <div className="agent-icon">AI</div>

          <div>
            <h4>Meirizio Intelligence</h4>
            <span>Agent assessment</span>
          </div>

          <div className={`priority-badge ${priority}`}>
            {priority} priority
          </div>
        </div>

        <div className="agent-decision">
          <span>RECOMMENDATION</span>
          <strong>{decision.toUpperCase()}</strong>
        </div>

        <p>{agent_feedback.recommendation || "No recommendation available."}</p>

        {agent_feedback.reason && (
          <div className="agent-reason">
            <strong>Why?</strong>
            <p>{agent_feedback.reason}</p>
          </div>
        )}

      </div>

      {/* EXPANDABLE ANALYSIS */}
      <button
        className="analysis-toggle"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span>
          {expanded ? "Hide detailed analysis" : "Explore detailed analysis"}
        </span>

        <span>{expanded ? "−" : "+"}</span>
      </button>

      {expanded && (

        <div className="detailed-analysis">

          <div className="analysis-block">
            <h4>AI Reasoning</h4>
            <p>{analysis.reasoning || "No analysis available."}</p>
          </div>

          {analysis.key_factors?.length > 0 && (
            <div className="analysis-block">
              <h4>Key Factors</h4>

              <ul>
                {analysis.key_factors.map((factor, index) => (
                  <li key={index}>{factor}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.contradicting_evidence?.length > 0 && (
            <div className="analysis-block">
              <h4>Contradicting Evidence</h4>

              <ul>
                {analysis.contradicting_evidence.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="analysis-block">
            <h4>Monitoring Value</h4>
            <span className={`monitoring-badge ${analysis.monitoring_value}`}>
              {analysis.monitoring_value || "Not assessed"}
            </span>
          </div>

          {sources.length > 0 && (
            <div className="analysis-block sources-block">

              <h4>Sources & Reports</h4>

              {sources.map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-item"
                >
                  <div>
                    <strong>{source.outlet}</strong>

                    <span>
                      {formatDate(source.published_at)}
                    </span>
                  </div>

                  <span className="source-reliability">
                    {source.reliability || "N/A"}
                  </span>
                </a>
              ))}

            </div>
          )}

          <div className="report-dates">
            <span>
              First reported: {formatDate(rumour.first_reported_at)}
            </span>

            <span>
              Last updated: {formatDate(last_updated_at)}
            </span>
          </div>

        </div>
      )}

    </article>
  );
}

export default RumourCard;
