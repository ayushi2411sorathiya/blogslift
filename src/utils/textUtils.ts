/**
 * Utility functions for handling text formatting and line breaks
 */

/**
 * Converts plain text with line breaks to HTML with proper formatting
 * @param text - Plain text input
 * @param options - Formatting options
 * @returns HTML string with proper line breaks
 */
export const formatTextToHtml = (
  text: string, 
  options: {
    preserveLineBreaks?: boolean;
    convertDoubleBreaksToParagraphs?: boolean;
    escapeHtml?: boolean;
  } = {}
): string => {
  const {
    preserveLineBreaks = true,
    convertDoubleBreaksToParagraphs = true,
    escapeHtml = true
  } = options;

  if (!text) return '';

  let processedText = text;

  // Escape HTML if needed
  if (escapeHtml) {
    processedText = processedText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  if (convertDoubleBreaksToParagraphs) {
    // Split by double line breaks and wrap in <p> tags
    processedText = processedText
      .split(/\n\s*\n/)
      .map(paragraph => paragraph.trim())
      .filter(paragraph => paragraph.length > 0)
      .map(paragraph => `<p>${paragraph}</p>`)
      .join('');
  }

  if (preserveLineBreaks) {
    // Convert single line breaks to <br> tags
    processedText = processedText.replace(/\n/g, '<br>');
  }

  return processedText;
};

/**
 * Converts plain text to HTML for blog content
 * Handles both single and double line breaks appropriately
 * @param text - Plain text input
 * @returns HTML string
 */
export const formatBlogContent = (text: string): string => {
  if (!text) return '';

  // First escape HTML
  const escapedText = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  // Split by double line breaks for paragraphs
  const paragraphs = escapedText
    .split(/\n\s*\n/)
    .map(paragraph => paragraph.trim())
    .filter(paragraph => paragraph.length > 0);

  // Process each paragraph to handle single line breaks
  const processedParagraphs = paragraphs.map(paragraph => {
    // Convert single line breaks within paragraphs to <br> tags
    const withLineBreaks = paragraph.replace(/\n/g, '<br>');
    return `<p>${withLineBreaks}</p>`;
  });

  return processedParagraphs.join('');
};

/**
 * Converts plain text to HTML for simple text display (like descriptions)
 * @param text - Plain text input
 * @returns HTML string
 */
export const formatSimpleText = (text: string): string => {
  if (!text) return '';

  // Escape HTML
  const escapedText = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  // Convert line breaks to <br> tags
  return escapedText.replace(/\n/g, '<br>');
};

/**
 * Converts plain text to HTML for settings pages (terms, privacy, etc.)
 * @param text - Plain text input
 * @returns HTML string
 */
export const formatSettingsContent = (text: string): string => {
  if (!text) return '';

  // Escape HTML
  const escapedText = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  // Split by double line breaks for paragraphs
  const paragraphs = escapedText
    .split(/\n\s*\n/)
    .map(paragraph => paragraph.trim())
    .filter(paragraph => paragraph.length > 0);

  // Process each paragraph to handle single line breaks
  const processedParagraphs = paragraphs.map(paragraph => {
    // Convert single line breaks within paragraphs to <br> tags
    const withLineBreaks = paragraph.replace(/\n/g, '<br>');
    return `<p>${withLineBreaks}</p>`;
  });

  return processedParagraphs.join('');
};
