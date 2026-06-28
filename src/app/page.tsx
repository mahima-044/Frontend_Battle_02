'use client';

import React from 'react';
import { RpaStoreProvider } from '../core/store-context';
import { RpaViewProvider } from '../core/view-context';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';

/**
 * Main Home entry point.
 * Wraps the dashboard layout within the RpaStoreProvider and RpaViewProvider contexts.
 *
 * @returns The page React node.
 */
export default function Home() {
  return (
    <RpaStoreProvider>
      <RpaViewProvider>
        <DashboardLayout />
      </RpaViewProvider>
    </RpaStoreProvider>
  );
}
