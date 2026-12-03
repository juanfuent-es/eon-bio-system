import assert from 'node:assert/strict'
import test from 'node:test'
import { paginationItems } from './pagination'

test('shows every page when there are seven or fewer', () => {
  assert.deepEqual(paginationItems(1, 1), [1])
  assert.deepEqual(paginationItems(3, 7), [1, 2, 3, 4, 5, 6, 7])
})

test('collapses distant pages into gaps', () => {
  assert.deepEqual(paginationItems(1, 8), [1, 2, 3, 'gap', 8])
  assert.deepEqual(paginationItems(4, 8), [1, 2, 3, 4, 5, 'gap', 8])
  assert.deepEqual(paginationItems(5, 8), [1, 'gap', 4, 5, 6, 7, 8])
  assert.deepEqual(paginationItems(8, 8), [1, 'gap', 6, 7, 8])
  assert.deepEqual(paginationItems(10, 20), [1, 'gap', 9, 10, 11, 'gap', 20])
})
