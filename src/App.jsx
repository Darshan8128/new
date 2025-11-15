import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import Instructions from './components/Instructions';
import Controls from './components/Controls';
import Stats from './components/Stats';
import CategoryToggles from './components/CategoryToggles';
import ContradictionList from './components/ContradictionList';
import PDFViewer from './components/PDFViewer';
import { loadPDFFromFile } from './utils/pdfUtils';

// Sample JSON data
const SAMPLE_JSON = {
  comparison_metadata: {
    doc1_filename: 'doc1.pdf',
    doc2_filename: 'doc2.pdf',
  },
  summary: {
    total_contradictions: 5,
    contradiction_types: {
      'Entity Mismatch': 2,
      'Logical Contradiction': 2,
      'Table Value Change': 1,
    },
  },
  results: {
    contradictions: [
      {
        type: 'Entity Mismatch',
        section_heading: 'Company Overview',
        page_numbers: { doc1: 1, doc2: 1 },
        content: {
          doc1: 'Founded in 2010, ABC Solutions Pvt. Ltd.',
          doc2: 'Founded in 2020, ABC Solutions Pvt. Ltd.',
        },
        details: 'Year mismatch: 2010 vs 2020',
      },
      {
        type: 'Logical Contradiction',
        section_heading: 'Proposed Solution',
        page_numbers: { doc1: 1, doc2: 1 },
        content: {
          doc1: 'The system will include dedicated modules',
          doc2: 'The system will exclude dedicated modules',
        },
        details: 'NLI confidence: 1.00',
      },
    ],
  },
};

function App() {
  const [jsonData, setJsonData] = useState(null);
  const [pdf1, setPdf1] = useState(null);
  const [pdf2, setPdf2] = useState(null);
  const [opacity, setOpacity] = useState(0.6);
  const [zoom, setZoom] = useState(1.0);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState('info');
  const [colors, setColors] = useState({
    'entity-mismatch': { color: '#ff9800', opacity: 0.25 },
    'logical-contradiction': { color: '#f44336', opacity: 0.25 },
    'table-value-change': { color: '#9c27b0', opacity: 0.25 },
    'missing-clauses': { color: '#4caf50', opacity: 0.25 },
    'added-clauses': { color: '#00bcd4', opacity: 0.25 },
  });
  const [categoryVisibility, setCategoryVisibility] = useState({
    contradictions: true,
    'entity-mismatch': true,
    'logical-contradiction': true,
    'table-value-change': true,
    clauses: true,
    'missing-clauses': true,
    'added-clauses': true,
  });
  const [expandedCategories, setExpandedCategories] = useState({
    contradictions: false,
    clauses: false,
  });

  const panel1Ref = useRef(null);
  const panel2Ref = useRef(null);
  const isScrolling1Ref = useRef(false);
  const isScrolling2Ref = useRef(false);

  const showMessage = useCallback((msg, type = 'info') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage(null);
    }, 5000);
  }, []);

  const handleLoadJSON = async (file) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      setJsonData(data);
      showMessage(`✅ JSON loaded: ${file.name}`, 'success');
    } catch (err) {
      showMessage(`❌ Error loading JSON: ${err.message}`, 'error');
    }
  };

  const handleLoadPDF = async (docNum, file) => {
    try {
      const pdf = await loadPDFFromFile(file);
      if (docNum === 1) {
        setPdf1(pdf);
        showMessage(`✅ Document 1 loaded: ${file.name} (${pdf.numPages} pages)`, 'success');
      } else {
        setPdf2(pdf);
        showMessage(`✅ Document 2 loaded: ${file.name} (${pdf.numPages} pages)`, 'success');
      }
    } catch (err) {
      showMessage(`❌ Error loading PDF ${docNum}: ${err.message}`, 'error');
    }
  };

  const handleLoadSample = () => {
    setJsonData(SAMPLE_JSON);
    showMessage('✅ Sample JSON loaded. Please upload both PDFs to visualize.', 'success');
  };

  const handleReset = () => {
    setJsonData(null);
    setPdf1(null);
    setPdf2(null);
    setOpacity(0.6);
    setZoom(1.0);
    setMessage(null);
    setColors({
      'entity-mismatch': { color: '#ff9800', opacity: 0.25 },
      'logical-contradiction': { color: '#f44336', opacity: 0.25 },
      'table-value-change': { color: '#9c27b0', opacity: 0.25 },
      'missing-clauses': { color: '#4caf50', opacity: 0.25 },
      'added-clauses': { color: '#00bcd4', opacity: 0.25 },
    });
    setCategoryVisibility({
      contradictions: true,
      'entity-mismatch': true,
      'logical-contradiction': true,
      'table-value-change': true,
      clauses: true,
      'missing-clauses': true,
      'added-clauses': true,
    });
    setExpandedCategories({
      contradictions: false,
      clauses: false,
    });
    showMessage('🔄 Viewer reset', 'success');
  };

  const handleOpacityChange = (value) => {
    setOpacity(value);
  };

  const handleZoomChange = (value) => {
    setZoom(value);
  };

  const handleColorChange = (category, color) => {
    setColors((prev) => ({
      ...prev,
      [category]: { ...prev[category], color },
    }));
  };

  const handleOpacityCategoryChange = (category, opacity) => {
    setColors((prev) => ({
      ...prev,
      [category]: { ...prev[category], opacity },
    }));
  };

  const handleToggleExpand = (category) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const handleToggleMainCategory = (mainCategory) => {
    const newState = !categoryVisibility[mainCategory];
    setCategoryVisibility((prev) => {
      const updated = { ...prev, [mainCategory]: newState };

      // Toggle all subcategories
      if (mainCategory === 'contradictions') {
        updated['entity-mismatch'] = newState;
        updated['logical-contradiction'] = newState;
        updated['table-value-change'] = newState;
      } else if (mainCategory === 'clauses') {
        updated['missing-clauses'] = newState;
        updated['added-clauses'] = newState;
      }

      return updated;
    });
  };

  const handleToggleSubcategory = (subcategory) => {
    setCategoryVisibility((prev) => {
      const updated = { ...prev, [subcategory]: !prev[subcategory] };

      // Update main category state based on subcategories
      if (['entity-mismatch', 'logical-contradiction', 'table-value-change'].includes(subcategory)) {
        const allActive =
          updated['entity-mismatch'] && updated['logical-contradiction'] && updated['table-value-change'];
        updated['contradictions'] = allActive;
      } else if (['missing-clauses', 'added-clauses'].includes(subcategory)) {
        const allActive = updated['missing-clauses'] && updated['added-clauses'];
        updated['clauses'] = allActive;
      }

      return updated;
    });
  };

  const handleJumpToContradiction = (idx) => {
    const contradictions = jsonData?.results?.contradictions || [];
    const c = contradictions[idx];
    if (!c) return;

    const el1 = document.getElementById(`doc1-page-${c.page_numbers?.doc1}`);
    const el2 = document.getElementById(`doc2-page-${c.page_numbers?.doc2}`);
    const sc1 = document.getElementById('panelBody1');
    const sc2 = document.getElementById('panelBody2');

    if (el1 && sc1) {
      sc1.scrollTo({ top: el1.offsetTop - 70, behavior: 'smooth' });
    }
    if (el2 && sc2) {
      sc2.scrollTo({ top: el2.offsetTop - 70, behavior: 'smooth' });
    }

    showMessage(`Jumped to Doc1 p.${c.page_numbers?.doc1} / Doc2 p.${c.page_numbers?.doc2}`, 'success');
  };

  // Setup improved synchronized scrolling with percentage-based matching
  useEffect(() => {
    const panel1 = document.getElementById('panelBody1');
    const panel2 = document.getElementById('panelBody2');

    if (!panel1 || !panel2) return;

    // Calculate scroll percentage for precise synchronization
    const getScrollPercentage = (panel) => {
      const scrollTop = panel.scrollTop;
      const scrollHeight = panel.scrollHeight;
      const clientHeight = panel.clientHeight;
      const maxScroll = scrollHeight - clientHeight;
      
      if (maxScroll <= 0) return 0;
      return scrollTop / maxScroll;
    };

    // Set scroll position by percentage
    const setScrollPercentage = (panel, percentage) => {
      const scrollHeight = panel.scrollHeight;
      const clientHeight = panel.clientHeight;
      const maxScroll = scrollHeight - clientHeight;
      
      if (maxScroll <= 0) return;
      panel.scrollTop = percentage * maxScroll;
    };

    // Throttle scroll events for better performance
    let scrollTimeout1 = null;
    let scrollTimeout2 = null;

    const handleScroll1 = () => {
      if (isScrolling2Ref.current) return;
      
      // Clear existing timeout
      if (scrollTimeout1) {
        clearTimeout(scrollTimeout1);
      }

      // Throttle the sync operation
      scrollTimeout1 = setTimeout(() => {
        if (isScrolling2Ref.current) return;
        isScrolling1Ref.current = true;

        const scrollPercent = getScrollPercentage(panel1);
        setScrollPercentage(panel2, scrollPercent);

        // Use requestAnimationFrame for smoother updates
        requestAnimationFrame(() => {
          setTimeout(() => {
            isScrolling1Ref.current = false;
          }, 100);
        });
      }, 10); // 10ms throttle for smooth scrolling
    };

    const handleScroll2 = () => {
      if (isScrolling1Ref.current) return;
      
      // Clear existing timeout
      if (scrollTimeout2) {
        clearTimeout(scrollTimeout2);
      }

      // Throttle the sync operation
      scrollTimeout2 = setTimeout(() => {
        if (isScrolling1Ref.current) return;
        isScrolling2Ref.current = true;

        const scrollPercent = getScrollPercentage(panel2);
        setScrollPercentage(panel1, scrollPercent);

        // Use requestAnimationFrame for smoother updates
        requestAnimationFrame(() => {
          setTimeout(() => {
            isScrolling2Ref.current = false;
          }, 100);
        });
      }, 10); // 10ms throttle for smooth scrolling
    };

    // Use passive listeners for better scroll performance
    panel1.addEventListener('scroll', handleScroll1, { passive: true });
    panel2.addEventListener('scroll', handleScroll2, { passive: true });

    return () => {
      panel1.removeEventListener('scroll', handleScroll1);
      panel2.removeEventListener('scroll', handleScroll2);
      if (scrollTimeout1) clearTimeout(scrollTimeout1);
      if (scrollTimeout2) clearTimeout(scrollTimeout2);
    };
  }, [pdf1, pdf2, jsonData]);

  // Handle window resize
  useEffect(() => {
    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        // Force re-render by updating zoom slightly and back
        // This will trigger PDF re-rendering
        if (pdf1 && pdf2 && jsonData) {
          setZoom((prev) => prev);
        }
      }, 300);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimeout);
    };
  }, [pdf1, pdf2, jsonData]);

  useEffect(() => {
    showMessage('👋 Welcome! Load your JSON and PDF files to start visualization.', 'success');
  }, [showMessage]);

  const contradictions = jsonData?.results?.contradictions || [];

  return (
    <div className="container" id="app">
      <Header />
      <Instructions />

      <Controls
        onLoadJSON={handleLoadJSON}
        onLoadPDF={handleLoadPDF}
        onLoadSample={handleLoadSample}
        onReset={handleReset}
        opacity={opacity}
        onOpacityChange={handleOpacityChange}
        zoom={zoom}
        onZoomChange={handleZoomChange}
        colors={colors}
        onColorChange={handleColorChange}
        onOpacityCategoryChange={handleOpacityCategoryChange}
      />

      {jsonData && <Stats summary={jsonData.summary} />}

      {jsonData && (
        <CategoryToggles
          summary={jsonData.summary}
          categoryVisibility={categoryVisibility}
          expandedCategories={expandedCategories}
          onToggleExpand={handleToggleExpand}
          onToggleMainCategory={handleToggleMainCategory}
          onToggleSubcategory={handleToggleSubcategory}
        />
      )}

      {message && (
        <div className={messageType === 'error' ? 'error-msg' : 'success-msg'}>{message}</div>
      )}

      {pdf1 && pdf2 && jsonData && (
        <div className="comparison-view">
          <PDFViewer
            pdf={pdf1}
            docKey="doc1"
            docName={jsonData.comparison_metadata?.doc1_filename || 'Document 1'}
            contradictions={contradictions}
            categoryVisibility={categoryVisibility}
            colors={colors}
            zoom={zoom}
          />
          <PDFViewer
            pdf={pdf2}
            docKey="doc2"
            docName={jsonData.comparison_metadata?.doc2_filename || 'Document 2'}
            contradictions={contradictions}
            categoryVisibility={categoryVisibility}
            colors={colors}
            zoom={zoom}
          />
        </div>
      )}

      {jsonData && (
        <ContradictionList
          contradictions={contradictions}
          categoryVisibility={categoryVisibility}
          onJumpToContradiction={handleJumpToContradiction}
        />
      )}
    </div>
  );
}

export default App;

