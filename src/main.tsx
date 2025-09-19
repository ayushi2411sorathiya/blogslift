
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Initialize the app with the root element
const container = document.getElementById("root");

if (!container) {
  throw new Error("Root element not found in the document");
}

// Create the root for React
const root = createRoot(container);

// Render the app
root.render(
  // <React.StrictMode>
    <App />
  // </React.StrictMode>
);
