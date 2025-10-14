import widgets from "./widgets.json";

export async function loadWidget({ name, selector }) {
  const containers = selector
    ? document.querySelectorAll(selector)
    : document.querySelectorAll(`[data-widget="${name}"]`);

  if (containers.length === 0) {
    console.warn(`No containers found for widget "${name}"`);
    return;
  }

  const { default: mount } = await import(
    /* webpackChunkName: "[request]" */ `./widgets/${name}/mount.jsx`
  );

  containers.forEach((container) => mount(container));
}

window.loadWidget = loadWidget

function initWidgets() {
  widgets.forEach((widget) => loadWidget(widget));
}

// wait for DOM to load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initWidgets);
} else {
  initWidgets();
}
