import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OUT_OF_BANK_MESSAGE,
  createTutorFlow,
  transitionTutorFlow,
} from '../services/tutor-flow.js';

function apply(state, event) {
  const result = transitionTutorFlow(state, event);
  assert.equal(result.accepted, true, result.reason);
  return result.state;
}

test('a correct checkpoint is the only way to upgrade one hint level', () => {
  let state = apply(createTutorFlow(), {
    type: 'START',
    topic: { id: 'case-1', title: 'Sample topic' },
    found: true,
  });
  assert.equal(state.level, 1);

  state = apply(state, { type: 'OPEN_CHECKPOINT' });
  state = apply(state, { type: 'SUBMIT_CHECKPOINT', correct: true });
  assert.equal(state.phase, 'hint');
  assert.equal(state.level, 2);
});

test('an incorrect or unclear checkpoint stays at the same level', () => {
  let state = apply(createTutorFlow(), {
    type: 'START',
    topic: { id: 'case-1', title: 'Sample topic' },
    found: true,
  });
  state = apply(state, { type: 'OPEN_CHECKPOINT' });
  state = apply(state, { type: 'SUBMIT_CHECKPOINT', correct: false });
  assert.equal(state.phase, 'checkpoint');
  assert.equal(state.level, 1);
  assert.equal(state.checkpointStatus, 'incorrect');

  state = apply(state, { type: 'SUBMIT_CHECKPOINT' });
  assert.equal(state.level, 1);
  assert.equal(state.checkpointStatus, 'needs-clarification');
});

test('the flow rejects skipping checkpoints or jumping straight to L3', () => {
  const started = apply(createTutorFlow(), {
    type: 'START',
    topic: { id: 'case-1', title: 'Sample topic' },
    found: true,
  });
  const skipped = transitionTutorFlow(started, { type: 'SUBMIT_CHECKPOINT', correct: true });
  assert.equal(skipped.accepted, false);
  assert.equal(skipped.state.level, 1);

  const unknownJump = transitionTutorFlow(started, { type: 'JUMP_TO_L3' });
  assert.equal(unknownJump.accepted, false);
  assert.equal(unknownJump.state.level, 1);
});

test('out-of-bank topics return an honest response and no teaching level', () => {
  const result = transitionTutorFlow(createTutorFlow(), {
    type: 'START',
    topic: null,
    found: false,
  });
  assert.equal(result.accepted, true);
  assert.equal(result.state.phase, 'out-of-bank');
  assert.equal(result.state.level, 0);
  assert.equal(result.state.response, OUT_OF_BANK_MESSAGE);
  assert.equal(result.state.finalAnswerDisclosed, false);
});

test('passing all checkpoints never discloses the final answer', () => {
  let state = apply(createTutorFlow(), {
    type: 'START',
    topic: { id: 'case-1', title: 'Sample topic' },
    found: true,
  });
  for (let level = 1; level <= 3; level += 1) {
    assert.equal(state.level, level);
    state = apply(state, { type: 'OPEN_CHECKPOINT' });
    state = apply(state, { type: 'SUBMIT_CHECKPOINT', correct: true });
  }
  assert.equal(state.phase, 'complete');
  assert.equal(state.finalAnswerDisclosed, false);
  assert.match(state.response, /自己给出最后判断或计算/);
});
