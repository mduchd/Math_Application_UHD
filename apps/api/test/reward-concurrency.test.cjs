const test = require('node:test');
const assert = require('node:assert/strict');
const { gameMaps, getGameGate, gamificationRewards } = require('@kid-elearning/types');
const { prisma } = require('../dist/database/prisma');
const { GamesService } = require('../dist/modules/games/games.service');
const { GamificationService } = require('../dist/modules/gamification/gamification.service');

// Mỗi thao tác nhường event loop trước khi chạy, nên hai request song song đều đọc xong
// dữ liệu cũ rồi mới bắt đầu ghi: đúng tình huống gây race.
const tick = () => new Promise((resolve) => setImmediate(resolve));

async function withTransaction(tx, run) {
  const original = prisma.$transaction;
  prisma.$transaction = (fn) => fn(tx);
  try { return await run(); } finally { prisma.$transaction = original; }
}

function gameDb() {
  let completedGate = 0;
  const attempts = new Map();
  const snapshot = () => ({ completedGate, updatedAt: new Date() });
  const tx = {
    gameAttempt: {
      findUnique: async ({ where }) => { await tick(); return attempts.get(where.id) ?? null; },
      createMany: async ({ data, skipDuplicates }) => {
        await tick();
        const row = data[0];
        if (attempts.has(row.id)) {
          if (!skipDuplicates) throw new Error('unique violation');
          return { count: 0 };
        }
        attempts.set(row.id, row);
        return { count: 1 };
      },
    },
    gameProgress: {
      upsert: async () => { const row = snapshot(); await tick(); return row; },
      updateMany: async ({ where, data }) => {
        await tick();
        if (completedGate !== where.completedGate) return { count: 0 };
        completedGate = data.completedGate;
        return { count: 1 };
      },
      findUniqueOrThrow: async () => { await tick(); return snapshot(); },
    },
  };
  return { tx, attempts };
}

const map = gameMaps[0];
const answers = getGameGate(map.id, 1, 'BASIC').questions.map((q) => q.answer);

function gamesService() {
  let awards = 0;
  const service = new GamesService({
    rewardCompletedGateInTransaction: async () => {
      awards++;
      return { experience: 30, stars: 8, earnedBadgeIds: [] };
    },
  });
  const complete = (userId, attemptId) =>
    service.complete(userId, map.id, 1, answers, 'BASIC', [], attemptId);
  return { complete, awards: () => awards };
}

test('two simultaneous completions of the same gate grant one reward', async () => {
  const db = gameDb();
  const { complete, awards } = gamesService();
  const results = await withTransaction(db.tx, () => Promise.all([complete('u', 'a1'), complete('u', 'a2')]));
  assert.equal(awards(), 1);
  assert.equal(results.filter((r) => r.award !== null).length, 1);
  assert.deepEqual(results.map((r) => r.progress.completedGate), [1, 1]);
  assert.equal(db.attempts.size, 2);
});

test('the same attempt sent twice at once succeeds both times and is stored once', async () => {
  const db = gameDb();
  const { complete, awards } = gamesService();
  await withTransaction(db.tx, () => Promise.all([complete('u', 'same'), complete('u', 'same')]));
  assert.equal(awards(), 1);
  assert.equal(db.attempts.size, 1);
});

test('an attempt id that belongs to another user is still refused', async () => {
  const db = gameDb();
  db.attempts.set('taken', { id: 'taken', userId: 'someone-else', mapId: map.id, gateId: 1, difficulty: 'BASIC' });
  const { complete } = gamesService();
  await withTransaction(db.tx, () => assert.rejects(complete('u', 'taken'), { status: 403 }));
});

test('replaying a finished gate later grants nothing', async () => {
  const db = gameDb();
  const { complete, awards } = gamesService();
  await withTransaction(db.tx, async () => {
    await complete('u', 'first');
    assert.equal((await complete('u', 'second')).award, null);
  });
  assert.equal(awards(), 1);
});

// Giả lập transaction có rollback: ghi vào bản nháp, chỉ áp dụng khi callback không ném lỗi.
function rewardDb(stars) {
  let committed = { stars, rewards: [] };
  let queue = Promise.resolve();
  const transaction = async (fn) => {
    const stale = structuredClone(committed);
    let draft = null;
    let release = () => {};
    // Câu ghi đầu tiên lấy khoá dòng và thấy dữ liệu mới nhất, giống Postgres READ COMMITTED.
    const lock = async () => {
      if (draft) return;
      const previous = queue;
      queue = new Promise((resolve) => (release = resolve));
      await previous;
      draft = structuredClone(committed);
    };
    const row = (state) => ({
      id: 'p1', experience: 0, stars: state.stars, currentStreak: 0, longestStreak: 0,
      badges: [], rewards: state.rewards.map((rewardId) => ({ rewardId })),
    });
    const tx = {
      gamificationProfile: {
        upsert: async () => { await tick(); return row(stale); },
        updateMany: async ({ where, data }) => {
          await lock();
          if (draft.stars < where.stars.gte) return { count: 0 };
          draft.stars -= data.stars.decrement;
          return { count: 1 };
        },
        findUniqueOrThrow: async () => row(draft),
      },
      userReward: {
        createMany: async ({ data }) => {
          if (draft.rewards.includes(data[0].rewardId)) return { count: 0 };
          draft.rewards.push(data[0].rewardId);
          return { count: 1 };
        },
      },
    };
    try {
      const result = await fn(tx);
      if (draft) committed = draft;
      return result;
    } finally { release(); }
  };
  return { transaction, state: () => committed };
}

async function claimBoth(db, first, second) {
  const original = prisma.$transaction;
  prisma.$transaction = db.transaction;
  const service = new GamificationService();
  try {
    return await Promise.allSettled([service.claimReward('u', first), service.claimReward('u', second)]);
  } finally { prisma.$transaction = original; }
}

test('two different rewards claimed at once cannot push stars below zero', async () => {
  const [a, b] = gamificationRewards;
  const db = rewardDb(Math.max(a.cost, b.cost));
  assert.ok(a.cost + b.cost > db.state().stars);
  const results = await claimBoth(db, a.id, b.id);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(results.find((r) => r.status === 'rejected').reason.status, 400);
  assert.ok(db.state().stars >= 0);
  assert.equal(db.state().rewards.length, 1);
});

test('the same reward claimed twice at once is charged once', async () => {
  const [a] = gamificationRewards;
  const db = rewardDb(a.cost * 3);
  const results = await claimBoth(db, a.id, a.id);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(results.find((r) => r.status === 'rejected').reason.status, 400);
  assert.deepEqual(db.state(), { stars: a.cost * 2, rewards: [a.id] });
});
