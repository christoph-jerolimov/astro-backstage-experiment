import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Testing Library removes what a test rendered when the test runner has a global
// `afterEach`. Vitest has none without `globals: true`, so this does it.
afterEach(() => cleanup());
