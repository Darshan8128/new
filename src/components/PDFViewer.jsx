import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  renderPDFPage,
  buildTextIndex,
  findMatchesInIndex,
  boxesForMatch,
  hexToRgb,
} from '../utils/pdfUtils';

function PDFViewer({ pdf, docKey, docName, contradictions, categoryVisibility, colors, zoom, onScroll }) {
  const pagesContainerRef = useRef(null);
  const [renderedPages, setRenderedPages] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const addTextHighlights = useCallback((canvas, index, pageContradictions, docKey, container) => {
    if (!container) return;

    // Remove existing highlights
    Array.from(container.querySelectorAll('.text-highlight, .highlight-tooltip')).forEach((n) => n.remove());

    const rect = canvas.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    // Direct pixel mapping: canvas internal coords to display coords
    const scaleX = rect.width / canvas.width;
    const scaleY = rect.height / canvas.height;
    const offsetX = rect.left - containerRect.left;
    const offsetY = rect.top - containerRect.top;

    pageContradictions.forEach((c) => {
      const content = c.content?.[docKey];
      if (!content) return;

      const typeClass = c.type.toLowerCase().replace(/\s+/g, '-');

      // Check if this category is visible
      if (!categoryVisibility[typeClass]) return;

      // Get category-specific color
      const categoryColor = colors[typeClass] || { color: '#ff9800', opacity: 0.25 };
      const hexColor = categoryColor.color;
      const opacity = categoryColor.opacity;
      const rgb = hexToRgb(hexColor);
      const bgColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`;

      const matches = findMatchesInIndex(index, content);
      if (!matches.length) {
        console.warn(`Text not found for ${c.type}: "${content.substring(0, 50)}..."`);
        return;
      }

      matches.forEach((m) => {
        const boxes = boxesForMatch(index, m);
        // Create continuous box highlights that span across words
        boxes.forEach((box) => {
          const el = document.createElement('div');
          el.className = `text-highlight ${typeClass}`;

          // Proper coordinate transformation
          const left = offsetX + box.x * scaleX;
          const top = offsetY + box.y * scaleY;
          const width = box.w * scaleX;
          const height = box.h * scaleY;

          el.style.left = `${left}px`;
          el.style.top = `${top}px`;
          el.style.width = `${width}px`;
          el.style.height = `${height}px`;
          el.style.background = bgColor;
          el.style.zIndex = 10;
          el.style.position = 'absolute';
          el.style.borderRadius = '3px';
          el.title = `${c.type}: ${c.section_heading}`;
          addTooltipEvents(el, c, docKey, container);
          container.appendChild(el);
        });
      });
    });
  }, [categoryVisibility, colors]);

  const addTooltipEvents = useCallback((element, contradiction, docKey, container) => {
    let tooltip = null;

    element.addEventListener('mouseenter', (e) => {
      tooltip = document.createElement('div');
      tooltip.className = 'highlight-tooltip visible';

      const header = document.createElement('div');
      header.className = 'tooltip-header';
      header.textContent = contradiction.type || 'Contradiction';

      const section = document.createElement('div');
      section.className = 'tooltip-section';
      section.textContent = `Section: ${contradiction.section_heading || 'N/A'}`;

      const content = document.createElement('div');
      content.className = 'tooltip-content';

      const doc1Label = document.createElement('div');
      doc1Label.className = 'tooltip-label';
      doc1Label.textContent = 'Document 1 (Before):';
      const doc1Text = document.createElement('div');
      doc1Text.className = 'tooltip-text';
      doc1Text.textContent = contradiction.content?.doc1 || 'N/A';

      const doc2Label = document.createElement('div');
      doc2Label.className = 'tooltip-label';
      doc2Label.textContent = 'Document 2 (After):';
      const doc2Text = document.createElement('div');
      doc2Text.className = 'tooltip-text';
      doc2Text.textContent = contradiction.content?.doc2 || 'N/A';

      content.appendChild(doc1Label);
      content.appendChild(doc1Text);
      content.appendChild(doc2Label);
      content.appendChild(doc2Text);

      if (contradiction.specific_differences) {
        const diffLabel = document.createElement('div');
        diffLabel.className = 'tooltip-label';
        diffLabel.textContent = 'Specific Differences:';
        const diffText = document.createElement('div');
        diffText.className = 'tooltip-text';
        diffText.textContent = JSON.stringify(contradiction.specific_differences);
        content.appendChild(diffLabel);
        content.appendChild(diffText);
      }

      tooltip.appendChild(header);
      tooltip.appendChild(section);
      tooltip.appendChild(content);

      container.appendChild(tooltip);

      const rect = element.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      tooltip.style.left = `${rect.left - containerRect.left + rect.width / 2 - 150}px`;
      tooltip.style.top = `${rect.top - containerRect.top - tooltip.offsetHeight - 10}px`;
    });

    element.addEventListener('mouseleave', () => {
      if (tooltip) {
        tooltip.remove();
        tooltip = null;
      }
    });
  }, []);

  const renderAllPages = useCallback(async () => {
    if (!pdf || !pagesContainerRef.current) return;

    pagesContainerRef.current.innerHTML = '';
    setRenderedPages(0);

    for (let p = 1; p <= pdf.numPages; p++) {
      await renderPage(p);
      setRenderedPages(p);
    }
  }, [pdf, zoom, contradictions, addTextHighlights, docKey]);

  const renderPage = useCallback(async (pageNum) => {
    if (!pdf || !pagesContainerRef.current) return;

    // Page label
    const pageLabel = document.createElement('div');
    pageLabel.className = 'page-separator';
    pageLabel.textContent = `Page ${pageNum}`;
    pagesContainerRef.current.appendChild(pageLabel);

    // Page container
    const pageWrap = document.createElement('div');
    pageWrap.className = 'canvas-container';
    pageWrap.id = `${docKey}-page-${pageNum}`;
    pageWrap.style.position = 'relative';
    pagesContainerRef.current.appendChild(pageWrap);

    // Render page
    const canvas = await renderPDFPage(pdf, pageNum, zoom);
    pageWrap.appendChild(canvas);

    // Build text index and add highlights
    const index = await buildTextIndex(pdf, pageNum, zoom);
    const pageContradictions = contradictions.filter((c) => c.page_numbers?.[docKey] === pageNum);

    if (pageContradictions.length > 0) {
      addTextHighlights(canvas, index, pageContradictions, docKey, pageWrap);
    }
  }, [pdf, zoom, contradictions, addTextHighlights, docKey]);

  useEffect(() => {
    if (!pdf) return;

    setTotalPages(pdf.numPages);
    renderAllPages();
  }, [pdf, renderAllPages]);

  // Re-render highlights when colors or category visibility changes
  useEffect(() => {
    if (!pdf || !pagesContainerRef.current) return;

    // Re-apply highlights to all existing pages
    const pageWraps = pagesContainerRef.current.querySelectorAll('[id^="' + docKey + '-page-"]');
    pageWraps.forEach(async (pageWrap) => {
      const pageNum = parseInt(pageWrap.id.match(/\d+$/)?.[0] || '1');
      const canvas = pageWrap.querySelector('canvas');
      if (!canvas) return;

      const index = await buildTextIndex(pdf, pageNum, zoom);
      const pageContradictions = contradictions.filter((c) => c.page_numbers?.[docKey] === pageNum);

      if (pageContradictions.length > 0) {
        addTextHighlights(canvas, index, pageContradictions, docKey, pageWrap);
      }
    });
  }, [colors, categoryVisibility, pdf, zoom, contradictions, addTextHighlights, docKey]);


  const handleScroll = (e) => {
    if (onScroll) {
      onScroll(e.target);
    }
  };

  if (!pdf) {
    return (
      <div className="panel">
        <div className="panel-header">
          <span>📄 {docName}</span>
        </div>
        <div className="panel-body">
          <div className="loading">No PDF loaded</div>
        </div>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <span>📄 {docName}</span>
        <span style={{ fontSize: '12px', opacity: 0.85 }}>
          {totalPages} pages • {renderedPages < totalPages ? `Rendering... ${renderedPages}/${totalPages}` : 'Scroll to navigate'}
        </span>
      </div>
      <div className="panel-body" id={`panelBody${docKey === 'doc1' ? '1' : '2'}`} onScroll={handleScroll}>
        <div ref={pagesContainerRef}></div>
      </div>
    </div>
  );
}

export default PDFViewer;

