/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  dueDate?: string;
  category: string;
  priority: Priority;
  notes?: string;
}

export const CATEGORIES = [
  'General',
  'Work',
  'Personal',
  'Shopping',
  'Health',
  'Finance',
] as const;

export type Category = typeof CATEGORIES[number];

export type FilterStatus = 'all' | 'active' | 'completed';
export type SortOption = 'createdAt-desc' | 'createdAt-asc' | 'dueDate' | 'priority';
