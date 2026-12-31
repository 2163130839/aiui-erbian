import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkPracticeAnswer,
  getReview,
  getWrongEntries,
  isCheckpointCorrect,
  searchTopic,
} from '../services/api.js';

test('offline fallback identifies only the embedded, explicitly scoped demo case', async () => {
  const match = await searchTopic('矛盾普遍性');
  assert.equal(match.found, true);
  assert.equal(match.offline, true);
  assert.equal(match.match.id, 'pol-contradiction');
  assert.equal(match.match.subject, '政治');

  const unknown = await searchTopic('量子力学');
  assert.equal(unknown.found, false);
  assert.match(unknown.message, /没把握/);
});

test('offline grading requires every exact sample rubric point', async () => {
  const incomplete = await checkPracticeAnswer('practice-pol-contradiction', '我还没完成推理。');
  assert.equal(incomplete.correct, false);
  assert.equal(isCheckpointCorrect(incomplete, 1), false);

  const firstCheckpoint = await checkPracticeAnswer(
    'practice-pol-contradiction',
    '矛盾普遍性指矛盾存在于一切事物中并贯穿发展过程始终。矛盾特殊性指不同事物以及同一事物不同发展阶段的矛盾各有特点。',
  );
  assert.equal(firstCheckpoint.correct, false);
  assert.equal(isCheckpointCorrect(firstCheckpoint, 1), true);
  assert.equal(isCheckpointCorrect(firstCheckpoint, 2), false);

  const complete = await checkPracticeAnswer(
    'practice-pol-contradiction',
    '矛盾普遍性指矛盾存在于一切事物中并贯穿发展过程始终。矛盾特殊性指不同事物以及同一事物不同发展阶段的矛盾各有特点。普遍性寓于特殊性之中并通过特殊性表现，特殊性也离不开普遍性。方法论上要坚持具体问题具体分析。',
  );
  assert.equal(complete.correct, true);
  assert.equal(isCheckpointCorrect(complete, 3), true);
  assert.match(complete.gradingNote, /不是语义判分/);
});

test('answers for non-isolated remote questions are never submitted', async () => {
  const result = await checkPracticeAnswer('some-remote-practice', 'student answer');
  assert.equal(result.correct, false);
  assert.match(result.gradingNote, /不会发送回答/);
  assert.equal(isCheckpointCorrect(result, 1), false);
});

test('unscoped shared wrong records are not fetched or displayed', async () => {
  const wrong = await getWrongEntries();
  const review = await getReview();
  assert.deepEqual(wrong.entries, []);
  assert.equal(wrong.offline, true);
  assert.deepEqual(review.review, []);
  assert.equal(review.dueCount, 0);
});
