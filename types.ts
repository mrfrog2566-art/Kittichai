/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface FinancialRecord {
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
}

export type ThemeMode = 'light' | 'dark';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}