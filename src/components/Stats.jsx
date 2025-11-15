import React from 'react';

function Stats({ summary }) {
  if (!summary) return null;

  const types = summary.contradiction_types || {};

  return (
    <div className="stats">
      <div className="stat-card total">
        <h2>{summary.total_contradictions || 0}</h2>
        <p>Total Contradictions</p>
      </div>
      <div className="stat-card entity">
        <h2>{types['Entity Mismatch'] || 0}</h2>
        <p>Entity Mismatches</p>
      </div>
      <div className="stat-card logical">
        <h2>{types['Logical Contradiction'] || 0}</h2>
        <p>Logical Contradictions</p>
      </div>
      <div className="stat-card table">
        <h2>{types['Table Value Change'] || 0}</h2>
        <p>Table Value Changes</p>
      </div>
      <div className="stat-card missing">
        <h2>{summary.missing_clauses || 0}</h2>
        <p>Missing Clauses</p>
      </div>
      <div className="stat-card added">
        <h2>{summary.added_clauses || 0}</h2>
        <p>Added Clauses</p>
      </div>
    </div>
  );
}

export default Stats;

