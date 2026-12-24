const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ApiError = require('../src/utils/ApiError');

// Load the real controllers with deterministic in-memory storage and interleaving.
function fixture() {
  const req = { params: { id: 'a' }, userId: 'u' };
  const row = {
    _id: 'a', user: 'u', isTrashed: true, trashedAt: 10, folder: 'f', type: 'file',
    fileMeta: { objectKey: 'file', thumbnailObjectKey: 'thumb' },
  };
  const state = { row, keys: new Set(['file', 'thumb']), shares: true, folder: true };
  const matches = (query) => !state.deleted && Object.entries(query).every(([k, v]) => {
    if (v?.$ne !== undefined) return row[k] !== v.$ne;
    if (v?.$in) return v.$in.includes(row[k]);
    if (v?.$lte) return row[k] <= v.$lte;
    return row[k] === v;
  });
  const Item = {
    find: (q) => ({ select: () => ({ lean: () => matches(q) ? [{ ...row }] : [] }) }),
    findOne: (q) => matches(q) ? { ...row } : null,
    async findOneAndUpdate(q, update) {
      if (state.beforeWrite) {
        const hook = state.beforeWrite;
        state.beforeWrite = null;
        await hook();
      }
      if (!matches(q)) return null;
      Object.assign(row, update.$set);
      return { ...row };
    },
    updateMany(q, update) {
      if (matches(q)) Object.assign(row, update.$set || update);
    },
    deleteOne(q) {
      state.deleted = matches(q);
      return { deletedCount: Number(state.deleted) };
    },
  };
  const deps = {
    Item, ApiError, pagination: {}, 'tag.service': {}, asyncHandler: (fn) => fn,
    ApiResponse: class { send() {} },
    logger: { warn() {}, info() {} }, env: { minio: {} },
    Folder: {
      exists: (q) => state.folder && q.user === row.user && q._id === 'f',
      findOne: () => ({ _id: 'f' }), find: () => ({ select: () => [] }),
      deleteMany() { state.folder = false; },
    },
    FileShare: { deleteMany() { state.shares = false; } },
    minio: { minioClient: {
      async removeObject(bucket, key) {
        if (state.fail === key) throw Error('offline');
        state.keys.delete(key);
      },
    } },
  };
  function load(name) {
    const mod = {};
    const file = path.join(__dirname, '../src', name + '.js');
    vm.runInNewContext(fs.readFileSync(file, 'utf8'), {
      module: mod, require: (id) => deps[path.basename(id)],
    }, { filename: file });
    return mod.exports;
  }
  deps['minio.service'] = load('services/minio.service');
  const trash = load('controllers/trash.controller');
  deps['trash.controller'] = trash;
  const items = load('controllers/item.controller');
  const folders = load('controllers/folder.controller');
  state.restore = () => items.restoreFromTrash(req);
  state.purge = () => trash.autoPurgeExpiredTrash(1);
  state.empty = () => trash.emptyTrash(req);
  state.remove = () => items.permanentlyDelete(req);
  state.removeFolder = () => folders.remove({ ...req, params: { id: 'f' } });
  return state;
}

for (const action of ['empty', 'purge', 'remove']) {
  test(action + ' skips an item restored after selection', async () => {
    const s = fixture();
    s.beforeWrite = s.restore;
    if (action === 'remove') await assert.rejects(s.remove, { statusCode: 409 });
    else await s[action]();
    assert.equal(s.row.isTrashed, false);
    assert.ok(!s.deleted && s.shares && s.keys.size === 2);
  });
}

test('partial failure blocks restore and a retry finishes cleanup', async () => {
  const s = fixture();
  s.fail = 'thumb';
  s.beforeWrite = () => assert.rejects(s.empty, { statusCode: 503 });
  await assert.rejects(s.restore, { statusCode: 409 });
  assert.ok(s.row.deletionPending && s.shares && !s.deleted);
  assert.deepEqual([...s.keys], ['thumb']);
  s.fail = null;
  await s.remove();
  assert.ok(s.deleted && !s.shares && !s.keys.size);
});

test('legacy missing folder restores to root', async () => {
  const s = fixture();
  s.folder = false;
  await s.restore();
  assert.equal(s.row.folder, null);
});

test('existing folder survives restore', async () => {
  const s = fixture();
  await s.restore();
  assert.equal(s.row.folder, 'f');
});

for (const trashed of [true, false]) {
  test('folder removal clears reference, previously trashed=' + trashed, async () => {
    const s = fixture();
    s.row.isTrashed = trashed;
    await s.removeFolder();
    assert.equal(s.row.folder, null);
    assert.equal(s.row.isTrashed, true);
    if (trashed) assert.equal(s.row.trashedAt, 10);
  });
}
