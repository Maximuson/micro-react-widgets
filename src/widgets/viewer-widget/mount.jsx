import React from 'react'
import { createRoot } from "react-dom/client";

import ViewerWidget from "./ViewerWidget";

export default function mount(container) {
  const root = createRoot(container);
  root.render(<ViewerWidget />);
}
