export const OUT_OF_BANK_MESSAGE = '当前题库没有可靠匹配，我没把握讲解这道题。请补充题干或条件，或稍后连接已核验的题库再试。';

export const LEVEL_PROMPTS = Object.freeze({
  1: '方向提示：先识别题目给出的条件和要求，不急着下结论。',
  2: '关键步骤：列出你准备使用的关系或依据，并说明它为什么适用。',
  3: '完整拆解：按“条件 → 依据 → 推理 → 自检”复核过程；最后的判断或计算由你自己完成。',
});

export const CHECKPOINT_PROMPTS = Object.freeze({
  1: '检查点：你能复述题目条件与目标吗？',
  2: '检查点：你能说明所选依据如何连接条件与目标吗？',
  3: '最后自检：你的推理是否符合题目条件？请亲自完成最后判断或计算。',
});

export function createTutorFlow() {
  return {
    phase: 'idle',
    level: 0,
    topic: null,
    checkpointStatus: 'not-started',
    response: '请先说出题目或主题。',
    finalAnswerDisclosed: false,
  };
}

function reject(state, reason) {
  return { accepted: false, reason, state };
}

export function transitionTutorFlow(state, event) {
  if (!state || !event || typeof event.type !== 'string') {
    return reject(state, 'invalid-event');
  }

  if (event.type === 'START') {
    if (state.phase !== 'idle' && state.phase !== 'out-of-bank') {
      return reject(state, 'session-already-started');
    }
    if (event.found !== true || !event.topic) {
      const nextState = {
        ...state,
        phase: 'out-of-bank',
        level: 0,
        topic: null,
        checkpointStatus: 'not-started',
        response: OUT_OF_BANK_MESSAGE,
        finalAnswerDisclosed: false,
      };
      return { accepted: true, state: nextState };
    }
    return {
      accepted: true,
      state: {
        ...state,
        phase: 'hint',
        level: 1,
        topic: event.topic,
        checkpointStatus: 'not-started',
        response: LEVEL_PROMPTS[1],
        finalAnswerDisclosed: false,
      },
    };
  }

  if (event.type === 'OPEN_CHECKPOINT') {
    if (state.phase !== 'hint' || state.level < 1 || state.level > 3) {
      return reject(state, 'checkpoint-not-available');
    }
    return {
      accepted: true,
      state: {
        ...state,
        phase: 'checkpoint',
        checkpointStatus: 'pending',
        response: CHECKPOINT_PROMPTS[state.level],
      },
    };
  }

  if (event.type === 'SUBMIT_CHECKPOINT') {
    if (state.phase !== 'checkpoint' || state.level < 1 || state.level > 3) {
      return reject(state, 'no-active-checkpoint');
    }
    if (event.correct !== true) {
      const status = event.correct === false ? 'incorrect' : 'needs-clarification';
      return {
        accepted: true,
        state: {
          ...state,
          checkpointStatus: status,
          response: status === 'incorrect'
            ? `请留在 L${state.level}：再核对当前依据，然后重新回答。`
            : `请留在 L${state.level}：我还不能确认这一步正确，请补充或澄清。`,
        },
      };
    }

    if (state.level === 3) {
      return {
        accepted: true,
        state: {
          ...state,
          phase: 'complete',
          checkpointStatus: 'correct',
          response: '推理过程已完成。请你自己给出最后判断或计算；我不会替你报出最终答案。',
          finalAnswerDisclosed: false,
        },
      };
    }

    const nextLevel = state.level + 1;
    return {
      accepted: true,
      state: {
        ...state,
        phase: 'hint',
        level: nextLevel,
        checkpointStatus: 'correct',
        response: LEVEL_PROMPTS[nextLevel],
        finalAnswerDisclosed: false,
      },
    };
  }

  return reject(state, 'unknown-event');
}
