require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const { plainToInstance } = require('class-transformer');
const { validate } = require('class-validator');
const { prisma } = require('../dist/database/prisma');
const { SaveLibraryItemDto } = require('../dist/modules/library/dto/save-library-item.dto');
const { LibraryService } = require('../dist/modules/library/library.service');

const valid = () => ({ title: 'Ôn phép cộng', subject: 'Toán học', visibility: 'PRIVATE', itemType: 'EXERCISE', content: { questions: [{ prompt: '1 + 1?', options: ['1', '2'], correctIndex: 1, explanation: '1 + 1 = 2' }] } });

test('exercise validation requires meaningful nested questions and valid answer selection', async () => {
  assert.equal((await validate(plainToInstance(SaveLibraryItemDto, valid()))).length, 0);
  assert.ok((await validate(plainToInstance(SaveLibraryItemDto, { ...valid(), content: { questions: [] } }))).length);
  assert.ok((await validate(plainToInstance(SaveLibraryItemDto, { ...valid(), content: undefined }))).length);
  const input = valid(); input.content.questions[0].correctIndex = 3;
  await assert.rejects(new LibraryService().createItem('author', input), { status: 400 });
});

test('only author can update an exercise', async () => {
  const original = prisma.libraryItem.updateMany;
  let where;
  prisma.libraryItem.updateMany = async (args) => { where = args.where; return { count: 0 }; };
  try {
    await assert.rejects(new LibraryService().updateItem('exercise', 'other', valid()), { status: 404 });
    assert.deepEqual(where, { id: 'exercise', authorId: 'other', subject: { in: ['Toán học', 'Toán'] } });
  } finally { prisma.libraryItem.updateMany = original; }
});
