import React, { useRef } from 'react';

function Controls({ onLoadJSON, onLoadPDF, onLoadSample, onReset, opacity, onOpacityChange, zoom, onZoomChange, colors, onColorChange, onOpacityCategoryChange }) {
  const jsonFileRef = useRef(null);
  const pdf1FileRef = useRef(null);
  const pdf2FileRef = useRef(null);

  const handleJSONClick = () => {
    jsonFileRef.current?.click();
  };

  const handlePDFClick = (docNum) => {
    if (docNum === 1) {
      pdf1FileRef.current?.click();
    } else {
      pdf2FileRef.current?.click();
    }
  };

  const handleJSONChange = (e) => {
    const file = e.target.files[0];
    if (file) onLoadJSON(file);
  };

  const handlePDFChange = (docNum, e) => {
    const file = e.target.files[0];
    if (file) onLoadPDF(docNum, file);
  };

  return (
    <div className="controls">
      <div className="control-row">
        <button className="btn btn-primary" onClick={handleJSONClick}>
          📂 Load JSON
        </button>
        <input
          type="file"
          ref={jsonFileRef}
          accept=".json"
          style={{ display: 'none' }}
          onChange={handleJSONChange}
        />

        <button className="btn btn-primary" onClick={() => handlePDFClick(1)}>
          📄 Load Doc 1 PDF
        </button>
        <input
          type="file"
          ref={pdf1FileRef}
          accept=".pdf"
          style={{ display: 'none' }}
          onChange={(e) => handlePDFChange(1, e)}
        />

        <button className="btn btn-primary" onClick={() => handlePDFClick(2)}>
          📄 Load Doc 2 PDF
        </button>
        <input
          type="file"
          ref={pdf2FileRef}
          accept=".pdf"
          style={{ display: 'none' }}
          onChange={(e) => handlePDFChange(2, e)}
        />

        <button className="btn btn-secondary" onClick={onLoadSample}>
          🧪 Load Sample Data
        </button>
        <button className="btn btn-secondary" onClick={onReset}>
          🔄 Reset
        </button>
      </div>

      <div className="control-row">
        <label>Highlight Opacity:</label>
        <input
          type="range"
          id="opacitySlider"
          min="0"
          max="100"
          value={opacity * 100}
          onChange={(e) => onOpacityChange(parseFloat(e.target.value) / 100)}
        />
        <span id="opacityValue">{Math.round(opacity * 100)}%</span>

        <label>Zoom:</label>
        <select id="zoomSelect" value={zoom} onChange={(e) => onZoomChange(parseFloat(e.target.value))}>
          <option value="0.75">75%</option>
          <option value="1.0">100%</option>
          <option value="1.25">125%</option>
          <option value="1.5">150%</option>
          <option value="2.0">200%</option>
        </select>
      </div>

      <div className="control-row color-controls" style={{ borderTop: '1px solid #ddd', paddingTop: '12px', marginTop: '8px' }}>
        <label style={{ fontWeight: 800, color: '#667eea', width: '100%', marginBottom: '8px' }}>🎨 Category Colors:</label>

        <div className="color-control-group">
          <label>Entity Mismatch:</label>
          <input
            type="color"
            id="color-entity-mismatch"
            value={colors['entity-mismatch'].color}
            onChange={(e) => onColorChange('entity-mismatch', e.target.value)}
          />
          <input
            type="range"
            id="opacity-entity-mismatch"
            min="0"
            max="100"
            value={colors['entity-mismatch'].opacity * 100}
            onChange={(e) => onOpacityCategoryChange('entity-mismatch', parseFloat(e.target.value) / 100)}
            style={{ width: '80px' }}
          />
        </div>

        <div className="color-control-group">
          <label>Logical:</label>
          <input
            type="color"
            id="color-logical-contradiction"
            value={colors['logical-contradiction'].color}
            onChange={(e) => onColorChange('logical-contradiction', e.target.value)}
          />
          <input
            type="range"
            id="opacity-logical-contradiction"
            min="0"
            max="100"
            value={colors['logical-contradiction'].opacity * 100}
            onChange={(e) => onOpacityCategoryChange('logical-contradiction', parseFloat(e.target.value) / 100)}
            style={{ width: '80px' }}
          />
        </div>

        <div className="color-control-group">
          <label>Table Change:</label>
          <input
            type="color"
            id="color-table-value-change"
            value={colors['table-value-change'].color}
            onChange={(e) => onColorChange('table-value-change', e.target.value)}
          />
          <input
            type="range"
            id="opacity-table-value-change"
            min="0"
            max="100"
            value={colors['table-value-change'].opacity * 100}
            onChange={(e) => onOpacityCategoryChange('table-value-change', parseFloat(e.target.value) / 100)}
            style={{ width: '80px' }}
          />
        </div>

        <div className="color-control-group">
          <label>Missing Clauses:</label>
          <input
            type="color"
            id="color-missing-clauses"
            value={colors['missing-clauses'].color}
            onChange={(e) => onColorChange('missing-clauses', e.target.value)}
          />
          <input
            type="range"
            id="opacity-missing-clauses"
            min="0"
            max="100"
            value={colors['missing-clauses'].opacity * 100}
            onChange={(e) => onOpacityCategoryChange('missing-clauses', parseFloat(e.target.value) / 100)}
            style={{ width: '80px' }}
          />
        </div>

        <div className="color-control-group">
          <label>Added Clauses:</label>
          <input
            type="color"
            id="color-added-clauses"
            value={colors['added-clauses'].color}
            onChange={(e) => onColorChange('added-clauses', e.target.value)}
          />
          <input
            type="range"
            id="opacity-added-clauses"
            min="0"
            max="100"
            value={colors['added-clauses'].opacity * 100}
            onChange={(e) => onOpacityCategoryChange('added-clauses', parseFloat(e.target.value) / 100)}
            style={{ width: '80px' }}
          />
        </div>
      </div>
    </div>
  );
}

export default Controls;

