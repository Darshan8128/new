import React from 'react';

function Instructions() {
  return (
    <div className="instructions">
      <h3>📖 How to Use</h3>
      <ol>
        <li>
          Prepare your JSON file with the structure: <code>comparison_metadata</code>, <code>summary</code>, and{' '}
          <code>results.contradictions[]</code>
        </li>
        <li>
          Each contradiction should have: <code>type</code>, <code>page_numbers.doc1</code>, <code>page_numbers.doc2</code>,{' '}
          <code>content.doc1</code>, <code>content.doc2</code>
        </li>
        <li>Upload the JSON file and both PDF documents using the controls below</li>
        <li>Navigate pages, adjust highlight opacity, and click contradictions to jump to specific pages</li>
      </ol>
    </div>
  );
}

export default Instructions;

