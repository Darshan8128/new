# Document Contradiction Viewer

A React.js application for visualizing document contradictions by comparing two PDF documents side-by-side with highlighted differences.

## Features

- 📄 Load and display two PDF documents side-by-side
- 📊 Visualize contradictions with color-coded highlights
- 🎨 Customizable colors and opacity for different contradiction types
- 🔍 Category filters to show/hide specific types of contradictions
- 📋 Interactive contradiction list with jump-to-page functionality
- 🔄 Synchronized scrolling between both documents
- 📱 Fully responsive design

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

## Usage

1. **Load JSON File**: Click "Load JSON" and select a JSON file containing contradiction data
2. **Load PDF Documents**: Click "Load Doc 1 PDF" and "Load Doc 2 PDF" to load both documents
3. **View Contradictions**: The app will automatically highlight contradictions in both documents
4. **Filter Categories**: Use the category toggles to show/hide specific types of contradictions
5. **Adjust Settings**: Use the controls to adjust zoom, opacity, and colors
6. **Navigate**: Click on contradictions in the list to jump to the relevant pages

## JSON Format

Your JSON file should follow this structure:

```json
{
  "comparison_metadata": {
    "doc1_filename": "document1.pdf",
    "doc2_filename": "document2.pdf"
  },
  "summary": {
    "total_contradictions": 5,
    "contradiction_types": {
      "Entity Mismatch": 2,
      "Logical Contradiction": 2,
      "Table Value Change": 1
    },
    "missing_clauses": 0,
    "added_clauses": 0
  },
  "results": {
    "contradictions": [
      {
        "type": "Entity Mismatch",
        "section_heading": "Section Name",
        "page_numbers": {
          "doc1": 1,
          "doc2": 1
        },
        "content": {
          "doc1": "Text from document 1",
          "doc2": "Text from document 2"
        },
        "details": "Additional details about the contradiction"
      }
    ]
  }
}
```

## Contradiction Types

- **Entity Mismatch**: Differences in named entities (dates, names, numbers, etc.)
- **Logical Contradiction**: Contradictory statements or logic
- **Table Value Change**: Changes in table values
- **Missing Clauses**: Clauses present in doc1 but not in doc2
- **Added Clauses**: Clauses present in doc2 but not in doc1

## Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Technologies Used

- React 18
- PDF.js for PDF rendering
- CSS3 with responsive design
- Modern JavaScript (ES6+)

## License

MIT

