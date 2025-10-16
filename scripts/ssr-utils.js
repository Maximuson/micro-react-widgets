// SSR utilities for prerendering React widgets
const path = require("path");

// Set up module alias resolution for SSR
const moduleAlias = require("module-alias");
moduleAlias.addAlias("@shared", path.resolve(__dirname, "../src/shared"));
moduleAlias.addAlias("@widgets", path.resolve(__dirname, "../src/widgets"));

require("@babel/register")({
  presets: ["@babel/preset-env", "@babel/preset-react"],
  extensions: [".js", ".jsx"],
  ignore: [/node_modules/],
});

const React = require("react");
const { renderToString, renderToPipeableStream } = require("react-dom/server");
const { Writable } = require("stream");
const { JSDOM } = require("jsdom");

// Set up DOM environment for React SSR
const dom = new JSDOM("<!DOCTYPE html><html><body id='ssr'></body></html>", {
  url: "http://localhost",
  pretendToBeVisual: true,
  resources: "usable",
});

global.window = dom.window;
global.document = dom.window.document;
global.navigator = dom.window.navigator;
global.window.isSSR = true;

// Add fetch polyfill for SSR
if (!global.fetch) {
  global.fetch = async (url, options = {}) => {
    const https = require("https");
    const http = require("http");
    const { URL } = require("url");

    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(url);
      const client = parsedUrl.protocol === "https:" ? https : http;

      const req = client.request(
        {
          hostname: parsedUrl.hostname,
          port: parsedUrl.port,
          path: parsedUrl.pathname + parsedUrl.search,
          method: options.method || "GET",
          headers: options.headers || {},
        },
        (res) => {
          let data = "";
          res.on("data", (chunk) => (data += chunk));
          res.on("end", () => {
            resolve({
              ok: res.statusCode >= 200 && res.statusCode < 300,
              status: res.statusCode,
              json: () => Promise.resolve(JSON.parse(data)),
              text: () => Promise.resolve(data),
            });
          });
        }
      );

      req.on("error", reject);

      if (options.body) {
        req.write(options.body);
      }

      req.end();
    });
  };
}

// Import the actual shared store using dynamic import since it's ES6
// We need to handle this asynchronously, but we'll set it up synchronously for now
try {
  // The sharedStore.js file will set window.sharedStore when required through babel
  require("../src/shared/sharedStore.js");
} catch (error) {
  console.warn("Could not import sharedStore.js directly:", error.message);
}

/**
 * Render a widget component to HTML string with async effects support
 * @param {string} widgetName - The name of the widget to render
 * @returns {Promise<string>} Rendered HTML string
 */
async function renderWidget(widgetName, ssrTimeout) {
  try {
    // Import the widget component
    const widgetPath = path.resolve(__dirname, `../src/widgets/${widgetName}`);

    // Try to import the main component directly first
    let WidgetComponent;
    try {
      const componentModule = require(`${widgetPath}/${widgetName
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join("")}.jsx`);
      WidgetComponent = componentModule.default || componentModule;
    } catch (e) {
      // Fallback: look for index.js or main component file
      const files = require("fs").readdirSync(widgetPath);
      const componentFile = files.find(
        (f) => f.endsWith(".jsx") && !f.includes("mount")
      );
      if (componentFile) {
        const componentModule = require(`${widgetPath}/${componentFile}`);
        WidgetComponent = componentModule.default || componentModule;
      } else {
        throw new Error(`Could not find component for widget: ${widgetName}`);
      }
    }

    // Use renderToPipeableStream for React 19 with proper Suspense support
    return new Promise((resolve, reject) => {
      const chunks = [];

      const writable = new Writable({
        write(chunk, encoding, callback) {
          chunks.push(chunk);
          callback();
        },
      });

      writable.on("finish", () => {
        const html = Buffer.concat(chunks).toString();
        resolve(html);
      });

      writable.on("error", (error) => {
        console.error(`Writable stream error for ${widgetName}:`, error);
        reject(error);
      });

      try {
        const { pipe } = renderToPipeableStream(
          React.createElement(WidgetComponent),
          {
            onAllReady() {
              // All async operations including Suspense/use() are resolved
              console.log(`All ready for ${widgetName}, streaming complete`);
              pipe(writable);
            },
            onShellReady() {
              // Shell is ready - for non-Suspense components, use this
              console.log(`Shell ready for ${widgetName}`);
            },
            onError(error) {
              console.error(`Render error for ${widgetName}:`, error);
              // Fallback to sync rendering
              try {
                const fallbackHtml = renderToString(
                  React.createElement(WidgetComponent)
                );
                resolve(fallbackHtml);
              } catch (fallbackError) {
                reject(fallbackError);
              }
            },
          }
        );

        // Timeout after 5 seconds
        setTimeout(() => {
          console.warn(
            `Timeout ${ssrTimeout} rendering ${widgetName}, falling back to sync`
          );
          try {
            const fallbackHtml = renderToString(
              React.createElement(WidgetComponent)
            );
            resolve(fallbackHtml);
          } catch (fallbackError) {
            reject(fallbackError);
          }
        }, ssrTimeout);
      } catch (streamError) {
        console.warn(
          `Streaming failed for ${widgetName}, using synchronous rendering:`,
          streamError.message
        );
        // Fallback to synchronous rendering
        try {
          const syncHtml = renderToString(React.createElement(WidgetComponent));
          resolve(syncHtml);
        } catch (syncError) {
          reject(syncError);
        }
      }
    });
  } catch (error) {
    console.error(`Error rendering widget ${widgetName}:`, error);
    return `<div data-widget="${widgetName}" data-ssr-error="true"><!-- SSR Error: ${error.message} --></div>`;
  }
}

/**
 * Get all widgets from widgets.json
 * @returns {Array} List of widget configurations
 */
function getWidgets() {
  const widgetsPath = path.resolve(__dirname, "../src/widgets.json");
  return require(widgetsPath);
}

module.exports = {
  renderWidget,
  getWidgets,
};
