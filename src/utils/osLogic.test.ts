import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCalendarMonthGrid,
  deleteFileEntryRecursive,
  dismissNotificationById,
  filterApps,
  formatBytes,
  getFileBreadcrumbs,
  isValidNewPin,
  sanitizeLoadedState,
  toggleNotificationExpanded,
  validatePinAttempt,
} from './osLogic';
import { createInitialState, SYSTEM_APPS } from '../data/osCatalog';

test('PIN validation accepts matching 4-digit PIN and rejects invalid formats', () => {
  assert.equal(validatePinAttempt('1234', '1234'), true);
  assert.equal(validatePinAttempt('1235', '1234'), false);
  assert.equal(validatePinAttempt('123', '1234'), false);
  assert.equal(isValidNewPin('0482'), true);
  assert.equal(isValidNewPin('12a4'), false);
  assert.equal(isValidNewPin('12345'), false);
});

test('app drawer filtering matches search query, keywords, and category', () => {
  const calcMatch = filterApps(SYSTEM_APPS, 'math', 'All');
  assert.equal(calcMatch.length, 1);
  assert.equal(calcMatch[0].id, 'calculator');

  const prodMatch = filterApps(SYSTEM_APPS, '', 'Productivity');
  assert.ok(prodMatch.every((a) => a.category === 'Productivity'));
  assert.ok(prodMatch.length >= 3);
});

test('calendar month grid builds 42 cells with accurate today flag', () => {
  const ref = new Date(2026, 11, 5); // Dec 5, 2026
  const cells = buildCalendarMonthGrid(2026, 11, ref);
  assert.equal(cells.length, 42);
  const todayCells = cells.filter((c) => c.isToday);
  assert.equal(todayCells.length, 1);
  assert.equal(todayCells[0].dateKey, '2026-12-05');
  assert.equal(todayCells[0].inCurrentMonth, true);
});

test('virtual file manager deletes folders recursively and resolves breadcrumbs', () => {
  const initial = createInitialState();
  const trail = getFileBreadcrumbs(initial.files, 'dir-workspace');
  assert.deepEqual(
    trail.map((t) => t.name),
    ['Workspace']
  );

  const afterDelete = deleteFileEntryRecursive(initial.files, 'dir-workspace');
  assert.equal(afterDelete.some((f) => f.id === 'dir-workspace'), false);
  assert.equal(afterDelete.some((f) => f.parentId === 'dir-workspace'), false);
  assert.equal(formatBytes(1536), '1.5 KB');
});

test('notification helpers expand and dismiss cleanly', () => {
  const initial = createInitialState();
  const targetId = initial.notifications[0].id;
  const expanded = toggleNotificationExpanded(initial.notifications, targetId);
  assert.equal(expanded[0].expanded, true);

  const dismissed = dismissNotificationById(expanded, targetId);
  assert.equal(dismissed.length, initial.notifications.length - 1);
});

test('sanitizeLoadedState clamps invalid brightness and restores valid PIN fallback', () => {
  const sanitized = sanitizeLoadedState({
    settings: { demoPin: 'bad', theme: 'light' },
    quickSettings: { brightness: 5 },
  });
  assert.equal(sanitized.settings.theme, 'light');
  assert.equal(sanitized.settings.demoPin, '1234');
  assert.equal(sanitized.quickSettings.brightness, 30);
});
