import React from 'react';

function ContradictionList({ contradictions, categoryVisibility, onJumpToContradiction }) {
  if (!contradictions || contradictions.length === 0) return null;

  return (
    <div className="contradiction-list">
      <h3>📋 Contradictions List</h3>
      {contradictions.map((c, idx) => {
        const typeClass = c.type.toLowerCase().replace(/\s+/g, '-');
        
        // Only show if category is visible
        if (!categoryVisibility[typeClass]) return null;

        return (
          <div key={idx} className={`contradiction-item ${typeClass}`} onClick={() => onJumpToContradiction(idx)}>
            <div className="type">
              {c.type} • Page {c.page_numbers?.doc1 || 'N/A'}/{c.page_numbers?.doc2 || 'N/A'}
            </div>
            <div className="section">{c.section_heading || 'N/A'}</div>
            <div className="content">
              <span className="label">Doc1:</span> {(c.content?.doc1 || '').substring(0, 80)}...
              <br />
              <span className="label">Doc2:</span> {(c.content?.doc2 || '').substring(0, 80)}...
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ContradictionList;

