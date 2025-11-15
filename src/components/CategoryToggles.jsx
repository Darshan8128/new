import React from 'react';

function CategoryToggles({ summary, categoryVisibility, expandedCategories, onToggleExpand, onToggleMainCategory, onToggleSubcategory }) {
  if (!summary) return null;

  const types = summary.contradiction_types || {};
  const totalContradictions = (types['Entity Mismatch'] || 0) + (types['Logical Contradiction'] || 0) + (types['Table Value Change'] || 0);
  const totalClauses = (summary.missing_clauses || 0) + (summary.added_clauses || 0);

  return (
    <div className="category-toggles">
      <h3>🎯 Category Filters</h3>

      {/* Contradictions Section */}
      <div className="category-section">
        <div className="category-header" onClick={() => onToggleExpand('contradictions')}>
          <div className="category-header-left">
            <div
              className={`category-toggle-switch ${categoryVisibility.contradictions ? 'active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleMainCategory('contradictions');
              }}
            ></div>
            <span className="category-name">📊 Contradictions</span>
            <span className="category-count">{totalContradictions}</span>
          </div>
          <span className={`expand-icon ${expandedCategories.contradictions ? 'expanded' : ''}`}>▼</span>
        </div>
        <div className={`subcategories ${expandedCategories.contradictions ? 'visible' : ''}`}>
          <div className="subcategory-item entity-mismatch">
            <div className="subcategory-left">
              <span>🔄</span>
              <span className="subcategory-name">Entity Mismatch</span>
              <span style={{ fontSize: '11px', color: '#999' }}>({types['Entity Mismatch'] || 0})</span>
            </div>
            <div
              className={`subcategory-toggle ${categoryVisibility['entity-mismatch'] ? 'active' : ''}`}
              onClick={() => onToggleSubcategory('entity-mismatch')}
            ></div>
          </div>
          <div className="subcategory-item logical-contradiction">
            <div className="subcategory-left">
              <span>⚠️</span>
              <span className="subcategory-name">Logical Contradiction</span>
              <span style={{ fontSize: '11px', color: '#999' }}>({types['Logical Contradiction'] || 0})</span>
            </div>
            <div
              className={`subcategory-toggle ${categoryVisibility['logical-contradiction'] ? 'active' : ''}`}
              onClick={() => onToggleSubcategory('logical-contradiction')}
            ></div>
          </div>
          <div className="subcategory-item table-value-change">
            <div className="subcategory-left">
              <span>📊</span>
              <span className="subcategory-name">Table Value Change</span>
              <span style={{ fontSize: '11px', color: '#999' }}>({types['Table Value Change'] || 0})</span>
            </div>
            <div
              className={`subcategory-toggle ${categoryVisibility['table-value-change'] ? 'active' : ''}`}
              onClick={() => onToggleSubcategory('table-value-change')}
            ></div>
          </div>
        </div>
      </div>

      {/* Clauses Section */}
      <div className="category-section">
        <div className="category-header" onClick={() => onToggleExpand('clauses')}>
          <div className="category-header-left">
            <div
              className={`category-toggle-switch ${categoryVisibility.clauses ? 'active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleMainCategory('clauses');
              }}
            ></div>
            <span className="category-name">📝 Clauses</span>
            <span className="category-count">{totalClauses}</span>
          </div>
          <span className={`expand-icon ${expandedCategories.clauses ? 'expanded' : ''}`}>▼</span>
        </div>
        <div className={`subcategories ${expandedCategories.clauses ? 'visible' : ''}`}>
          <div className="subcategory-item missing-clauses">
            <div className="subcategory-left">
              <span>➖</span>
              <span className="subcategory-name">Missing Clauses</span>
              <span style={{ fontSize: '11px', color: '#999' }}>({summary.missing_clauses || 0})</span>
            </div>
            <div
              className={`subcategory-toggle ${categoryVisibility['missing-clauses'] ? 'active' : ''}`}
              onClick={() => onToggleSubcategory('missing-clauses')}
            ></div>
          </div>
          <div className="subcategory-item added-clauses">
            <div className="subcategory-left">
              <span>➕</span>
              <span className="subcategory-name">Added Clauses</span>
              <span style={{ fontSize: '11px', color: '#999' }}>({summary.added_clauses || 0})</span>
            </div>
            <div
              className={`subcategory-toggle ${categoryVisibility['added-clauses'] ? 'active' : ''}`}
              onClick={() => onToggleSubcategory('added-clauses')}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CategoryToggles;

