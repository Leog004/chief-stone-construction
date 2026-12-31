const starter = { id: 'my-ideas', title: 'My project ideas', postIds: [] };

function sanitizeBoards(data) {
  const boards = Array.isArray(data) ? data.filter(b => b && typeof b.id === 'string' && b.id &&
    typeof b.title === 'string' && b.title.trim() && Array.isArray(b.postIds))
    .map(b => ({ id: b.id, title: b.title.slice(0, 50),
      postIds: [...new Set(b.postIds.filter(id => typeof id === 'string' && id))] })) : [];
  return boards.length ? boards : [starter];
}

function fromRows(rows) {
  const boards = new Map([[starter.id, { ...starter, postIds: [] }]]);
  for (const { board_id, title, post_id } of rows) {
    if (!boards.has(board_id)) boards.set(board_id, { id: board_id, title, postIds: [] });
    if (post_id) boards.get(board_id).postIds.push(post_id);
  }
  return [...boards.values()];
}

function toRows(boards, owner_id) {
  return boards.flatMap(({ id, title, postIds }) => ['', ...postIds].map(post_id =>
    ({ owner_id, board_id: id, title, post_id })));
}
module.exports = { starter, sanitizeBoards, fromRows, toRows };
