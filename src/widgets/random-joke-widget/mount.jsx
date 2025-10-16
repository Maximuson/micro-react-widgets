import React from 'react';
import { mountOrHydrate } from '../../shared/hydrate';
import RandomJokeWidget from './RandomJokeWidget';

export default function mount(container) {
  return mountOrHydrate(container, RandomJokeWidget);
}
