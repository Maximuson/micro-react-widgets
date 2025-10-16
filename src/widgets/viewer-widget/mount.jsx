import React from 'react';
import { mountOrHydrate } from '../../shared/hydrate';
import ViewerWidget from './ViewerWidget';

export default function mount(container) {
  return mountOrHydrate(container, ViewerWidget);
}
