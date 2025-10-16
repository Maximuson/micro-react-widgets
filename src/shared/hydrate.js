import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';

/**
 * Mount or hydrate a React component into a container
 * @param {HTMLElement} container - The DOM element to mount/hydrate into
 * @param {React.ComponentType} Component - The React component to render
 * @param {object} props - Props to pass to the component (optional)
 */
export function mountOrHydrate(container, Component, props = {}) {
  // Check if the container has prerendered content
  const isPrerendered = container.getAttribute('data-prerendered') === 'true';
  
  if (isPrerendered && container.innerHTML.trim()) {
    // Hydrate prerendered content
    console.log('Hydrating prerendered widget:', container.getAttribute('data-widget'));
    const root = hydrateRoot(container, React.createElement(Component, props));
    return root;
  } else {
    // Fresh render
    console.log('Fresh mounting widget:', container.getAttribute('data-widget'));
    const root = createRoot(container);
    root.render(React.createElement(Component, props));
    return root;
  }
}

/**
 * Legacy mount function for backward compatibility
 * Uses createRoot (fresh render) by default
 */
export function mount(container, Component, props = {}) {
  const root = createRoot(container);
  root.render(React.createElement(Component, props));
  return root;
}
