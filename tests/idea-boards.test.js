const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitizeBoards, toRows, fromRows, starter } = require('../src/lib/idea-boards');
const { getBehindTheBuildData } = require('../src/lib/behind-the-build');

test('guest migration preserves named empty boards and deduplicates pins', () => {
  const boards = sanitizeBoards([null, { ...starter, postIds: ['a', 'a', 3] }, { id: 'deck', title: 'Deck', postIds: [] }]);
  const rows = toRows(boards, 'owner');
  assert.ok(rows.every(row => row.owner_id === 'owner'));
  assert.deepEqual(fromRows(rows), [{ ...starter, postIds: ['a'] }, boards[1]]);
  assert.deepEqual(fromRows([]), [starter]);
  assert.deepEqual(sanitizeBoards({}), [starter]);
});

test('Crumbl uses the new cover and keeps the old photo in the gallery', () => {
  const { posts, series } = getBehindTheBuildData();
  const crumbl = posts.filter(p => p.seriesId === 'project-04');
  assert.match(crumbl[0].src, /IMG_2558\.jpeg$/);
  assert.equal(series.find(p => p.id === 'project-04').cover, crumbl[0].src);
  assert.ok(crumbl.some(p => p.src.endsWith('IMG_0076.jpeg')));
});
