/**
 * Test configuration for Angular
 * This file provides Zone.js for testing while the main app runs zoneless
 */

import { ApplicationConfig } from '@angular/core';
import { provideZoneChangeDetection } from '@angular/core';

/**
 * Test-specific application config that provides Zone.js
 * Use this in TestBed.configureTestingModule for tests that need Zone.js
 */
export const testConfig: ApplicationConfig = {
  providers: [provideZoneChangeDetection({ eventCoalescing: true })],
};
