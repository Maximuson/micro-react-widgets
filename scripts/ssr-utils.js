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
const { renderToString } = require("react-dom/server");
const { JSDOM } = require("jsdom");
const fs = require("fs");

// Set up DOM environment for React SSR
const dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", {
  url: "http://localhost",
  pretendToBeVisual: true,
  resources: "usable",
});

global.window = dom.window;
global.document = dom.window.document;
global.navigator = dom.window.navigator;

// Mock useSelector hook from @xstate/store/react for SSR
if (!global.useSelector) {
  global.useSelector = (store, selector) => {
    try {
      return selector(store.getSnapshot());
    } catch (e) {
      return selector({ context: { count: 0 } });
    }
  };
}

// Mock shared store for SSR
global.window.sharedStore = {
  send: () => {},
  getSnapshot: () => ({ context: { count: 0 } }),
};

// Mock @xstate/store/react module before any imports
const Module = require('module');
const originalRequire = Module.prototype.require;

Module.prototype.require = function(id) {
  if (id === '@xstate/store/react') {
    return {
      useSelector: (store, selector) => {
        const mockState = { context: { count: 1 } };
        return selector ? selector(mockState) : mockState.context.count;
      }
    };
  }
  return originalRequire.apply(this, arguments);
};

/**
 * Render a widget component to HTML string
 * @param {string} widgetName - The name of the widget to render
 * @returns {Promise<string>} Rendered HTML string
 */
async function renderWidget(widgetName) {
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

    // Render component to string
    const html = renderToString(React.createElement(WidgetComponent));
    return html;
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
