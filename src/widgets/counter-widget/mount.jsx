import React from 'react';
import { mountOrHydrate } from '../../shared/hydrate';
import CounterWidget from './CounterWidget';

export default function mount(container) {
  return mountOrHydrate(container, CounterWidget);
}
