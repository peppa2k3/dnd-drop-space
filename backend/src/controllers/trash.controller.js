const Item = require('../models/Item');
const FileShare = require('../models/FileShare');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const minioService = require('../services/minio.service');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');

// Recheck the original trash entry atomically. Once deletion starts, a retry
// can finish it even after a crash, but restore must never expose partial data.
async function deleteItem(candidate, filter) {
  const item = await Item.findOneAndUpdate(
    { ...filter, _id: candidate._id, isTrashed: candidate.isTrashed, trashedAt: candidate.trashedAt ?? null },
    { $set: { deletionPending: true, isTrashed: true, trashedAt: candidate.trashedAt ?? new Date() } },
    { new: true }
  );
  if (!item) return 0;

  try {
    await minioService.deleteItemObjects(item);
  } catch (err) {
    logger.warn('Item deletion pending', String(item._id), err.code);
    throw new ApiError(503, 'Storage deletion incomplete. Retry permanent deletion.');
  }
  await FileShare.deleteMany({ item: item._id });
  const result = await Item.deleteOne({ _id: item._id, deletionPending: true });
  return result.deletedCount;
}

async function permanentlyDeleteItems(filter) {
  const items = await Item.find(filter).select('_id isTrashed trashedAt').lean();
  let count = 0;
  let failure;
  for (const item of items) {
    try {
      count += await deleteItem(item, filter);
    } catch (err) {
      if (err.statusCode !== 503) throw err;
      failure = err;
    }
  }
  if (failure) throw failure;
  return count;
}

const emptyTrash = asyncHandler(async (req, res) => {
  const deletedCount = await permanentlyDeleteItems({ user: req.userId, isTrashed: true });
  return new ApiResponse(200, { deletedCount }, 'Trash emptied').send(res);
});

/** Permanently removes anything that has been in Trash longer than the configured retention window. */
async function autoPurgeExpiredTrash(retentionDays) {
  const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
  const deletedCount = await permanentlyDeleteItems({ isTrashed: true, trashedAt: { $lte: cutoff } });
  if (deletedCount > 0) logger.info(`Trash auto-purge removed ${deletedCount} item(s) older than ${retentionDays}d`);
  return deletedCount;
}

module.exports = { deleteItem, emptyTrash, autoPurgeExpiredTrash, permanentlyDeleteItems };
