const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { renderWidget, getWidgets } = require('./ssr-utils');

/**
 * Prerender widgets into the HTML template
 */
async function prerenderWidgets() {
  console.log('🚀 Starting widget prerendering...');
  
  // Read the source HTML template
  const templatePath = path.resolve(__dirname, '../public/index.html');
  const outputPath = path.resolve(__dirname, '../dist/index.html');
  
  if (!fs.existsSync(templatePath)) {
    console.error('❌ Template HTML file not found:', templatePath);
    process.exit(1);
  }
  
  const htmlContent = fs.readFileSync(templatePath, 'utf8');
  const $ = cheerio.load(htmlContent);
  
  // Find all widget placeholders
  const widgetPlaceholders = $('[data-widget]');
  console.log(`📍 Found ${widgetPlaceholders.length} widget placeholder(s)`);
  
  // Process each widget placeholder
  for (let i = 0; i < widgetPlaceholders.length; i++) {
    const element = widgetPlaceholders[i];
    const $element = $(element);
    const widgetName = $element.attr('data-widget');
    
    if (!widgetName) {
      console.warn('⚠️ Found widget placeholder without data-widget attribute');
      continue;
    }
    
    console.log(`🔄 Prerendering widget: ${widgetName}`);
    
    try {
      // Render the widget to HTML
      const renderedHtml = await renderWidget(widgetName);
      
      // Replace the placeholder with prerendered content
      // Keep the data-widget attribute for client-side hydration
      $element.html(renderedHtml);
      $element.attr('data-prerendered', 'true');
      
      console.log(`✅ Successfully prerendered: ${widgetName}`);
    } catch (error) {
      console.error(`❌ Error prerendering ${widgetName}:`, error.message);
      // Add error indicator for debugging
      $element.attr('data-prerender-error', error.message);
    }
  }
  
  // Also handle widgets defined in widgets.json that should be auto-loaded
  const widgets = getWidgets();
  for (const widget of widgets) {
    const widgetName = widget.name;
    const selector = widget.selector || `[data-widget="${widgetName}"]`;
    
    // Check if we already processed this widget above
    const existingElements = $(selector);
    const unprocessedElements = existingElements.filter((_, el) => {
      return !$(el).attr('data-prerendered');
    });
    
    if (unprocessedElements.length > 0) {
      console.log(`🔄 Prerendering additional instances of: ${widgetName}`);
      
      try {
        const renderedHtml = await renderWidget(widgetName);
        
        unprocessedElements.each((_, el) => {
          const $el = $(el);
          $el.html(renderedHtml);
          $el.attr('data-prerendered', 'true');
        });
        
        console.log(`✅ Prerendered ${unprocessedElements.length} instance(s) of: ${widgetName}`);
      } catch (error) {
        console.error(`❌ Error prerendering ${widgetName}:`, error.message);
      }
    }
  }
  
  // Ensure output directory exists
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // Write the prerendered HTML
  fs.writeFileSync(outputPath, $.html());
  console.log(`📝 Prerendered HTML written to: ${outputPath}`);
  console.log('🎉 Prerendering completed successfully!');
}

// Run the prerender process
if (require.main === module) {
  prerenderWidgets().catch(error => {
    console.error('💥 Prerendering failed:', error);
    process.exit(1);
  });
}

module.exports = { prerenderWidgets };
