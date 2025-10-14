import React from 'react'
import { createRoot } from "react-dom/client";

import CounterWidget from './CounterWidget';

export default function mount(container) {
  const root = createRoot(container);
  root.render(<CounterWidget />);
}