export const BASE_URL = 'https://<部署域名>';
export const REQUEST_TIMEOUT_MS = 4500;
const USER_SCOPED_WRONG_ENTRIES = false;

export const OFFLINE_SAMPLE_CASES = Object.freeze([
  Object.freeze({
    id: 'pol-contradiction',
    title: '矛盾的普遍性与特殊性',
    topic: '政治 · 唯物辩证法',
    subject: '政治',
    chapter: '马原',
    type: '材料',
    keywords: Object.freeze(['矛盾', '普遍性', '特殊性', '共性', '个性', '对立统一']),
    pitfall: '只分别解释普遍性和特殊性，却漏写普遍性寓于特殊性之中的关系。',
    source: '矛盾的普遍性指矛盾存在于一切事物中、贯穿于事物发展过程的始终；特殊性指不同事物的矛盾各有特点，同一事物在不同发展阶段的矛盾各有特点。普遍性寓于特殊性之中，并通过特殊性表现出来；特殊性也离不开普遍性。',
    sourceNote: '从当前后端演示数据原样摘录；不是物理题、真题或教材原文。',
  }),
]);

const OFFLINE_PRACTICE = Object.freeze({
  id: 'practice-pol-contradiction',
  caseId: 'pol-contradiction',
  stem: '演示练习题，非真题。请结合矛盾普遍性与特殊性的含义，说明二者关系及相应方法论。',
  expectedPoints: Object.freeze([
    '矛盾普遍性指矛盾存在于一切事物中并贯穿发展过程始终。',
    '矛盾特殊性指不同事物以及同一事物不同发展阶段的矛盾各有特点。',
    '普遍性寓于特殊性之中并通过特殊性表现，特殊性也离不开普遍性。',
    '方法论上要坚持具体问题具体分析。',
  ]),
});

function configuredBaseUrl() {
  return BASE_URL && !BASE_URL.includes('<') ? BASE_URL.replace(/\/$/, '') : null;
}

export async function request(path, options = {}) {
  const baseUrl = configuredBaseUrl();
  if (!baseUrl) {
    throw new Error('API_BASE_URL_UNCONFIGURED');
  }
  if (typeof fetch !== 'function') {
    throw new Error('FETCH_UNAVAILABLE');
  }

  const timeoutMs = options.timeoutMs || REQUEST_TIMEOUT_MS;
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let timeoutId;
  const timeout = new Promise((resolve, reject) => {
    timeoutId = setTimeout(() => {
      if (controller) controller.abort();
      reject(new Error('REQUEST_TIMEOUT'));
    }, timeoutMs);
  });

  try {
    const fetchOptions = {
      method: options.method || 'GET',
      headers: options.body === undefined ? {} : { 'Content-Type': 'application/json' },
      signal: controller ? controller.signal : undefined,
    };
    if (options.body !== undefined) fetchOptions.body = JSON.stringify(options.body);
    const response = await Promise.race([
      fetch(`${baseUrl}${path}`, fetchOptions),
      timeout,
    ]);
    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }
    const payload = await response.json();
    if (!payload || payload.ok !== true) {
      throw new Error(payload?.error?.code || 'INVALID_API_RESPONSE');
    }
    return payload.data;
  } finally {
    clearTimeout(timeoutId);
  }
}

function findOfflineCase(query) {
  const normalized = String(query || '').trim().toLowerCase();
  if (!normalized) return null;
  return OFFLINE_SAMPLE_CASES.find((item) =>
    item.title.toLowerCase().includes(normalized)
    || normalized.includes(item.title.toLowerCase())
    || item.keywords.some((keyword) => normalized.includes(keyword.toLowerCase()))
    || normalized.includes(item.id),
  ) || null;
}

export async function searchTopic(query) {
  const normalized = String(query || '').trim();
  if (!normalized) {
    return {
      found: false,
      match: null,
      offline: false,
      message: '请先说出题目或主题。',
    };
  }
  try {
    const result = await request(`/api/search?q=${encodeURIComponent(normalized)}`);
    return { ...result, offline: false };
  } catch {
    const match = findOfflineCase(normalized);
    if (match) {
      return {
        found: true,
        query: normalized,
        match,
        offline: true,
        message: '离线演示样例已匹配；该样例来自政治演示题库，不代表其他学科覆盖。',
      };
    }
    return {
      found: false,
      query: normalized,
      match: null,
      offline: true,
      message: '当前离线，本地演示样例没有可靠匹配。我没把握，请连接已核验题库或补充题干。',
    };
  }
}

export async function getCaseSteps(caseId) {
  try {
    return { ...(await request(`/api/cases/${encodeURIComponent(caseId)}/steps`)), offline: false };
  } catch {
    const sample = OFFLINE_SAMPLE_CASES.find((item) => item.id === caseId);
    if (!sample) return null;
    return {
      caseId: sample.id,
      title: sample.title,
      steps: [
        { n: 1, title: '题库样例原文', text: sample.source },
        { n: 2, title: '常见卡点', text: sample.pitfall },
      ],
      offline: true,
    };
  }
}

export async function getPracticeForCase(caseId) {
  try {
    return { ...(await request(`/api/practice?caseId=${encodeURIComponent(caseId)}`)), offline: false };
  } catch {
    if (caseId !== OFFLINE_PRACTICE.caseId) return { found: false, questions: [], offline: true };
    return {
      found: true,
      caseId,
      questions: [{ id: OFFLINE_PRACTICE.id, stem: OFFLINE_PRACTICE.stem }],
      offline: true,
    };
  }
}

export async function checkPracticeAnswer(questionId, answer) {
  if (!USER_SCOPED_WRONG_ENTRIES) {
    if (questionId === OFFLINE_PRACTICE.id && typeof answer === 'string') {
      const pointMatches = OFFLINE_PRACTICE.expectedPoints.map((point) => ({
        point,
        matched: answer.includes(point),
      }));
      const matchedPoints = pointMatches.filter((item) => item.matched).length;
      return {
        correct: matchedPoints === pointMatches.length,
        matchedPoints,
        totalPoints: pointMatches.length,
        pointMatches,
        offline: true,
        gradingNote: '本地演示题按原始要点逐字比对；不是语义判分，未发送用户回答到共享服务。',
      };
    }
    return {
      correct: false,
      offline: true,
      gradingNote: '服务端回答判定可能写入共享错题文件；完成用户隔离前不会发送回答，不能判定为正确。',
    };
  }
  try {
    return { ...(await request(`/api/practice/${encodeURIComponent(questionId)}/answer`, {
      method: 'POST',
      body: { answer },
    })), offline: false };
  } catch {
    if (questionId !== OFFLINE_PRACTICE.id || typeof answer !== 'string') {
      return { correct: false, offline: true, gradingNote: '没有离线评分依据，不能判定为正确。' };
    }
    const pointMatches = OFFLINE_PRACTICE.expectedPoints.map((point) => ({
      point,
      matched: answer.includes(point),
    }));
    const matchedPoints = pointMatches.filter((item) => item.matched).length;
    return {
      correct: matchedPoints === pointMatches.length,
      matchedPoints,
      totalPoints: pointMatches.length,
      pointMatches,
      offline: true,
      gradingNote: '离线样例按演示题库的逐字要点比对；不是语义判分。',
    };
  }
}

export function isCheckpointCorrect(result, level) {
  if (!result || !Number.isInteger(level) || level < 1 || level > 3) return false;
  if (!Array.isArray(result.pointMatches) || result.pointMatches.length === 0) {
    return result.correct === true;
  }
  const requiredPoints = Math.ceil(result.pointMatches.length * level / 3);
  return result.pointMatches.slice(0, requiredPoints).every((point) => point.matched === true);
}

export async function getWrongEntries() {
  if (!USER_SCOPED_WRONG_ENTRIES) {
    return {
      entries: [],
      offline: true,
      message: '错题服务尚无用户隔离，已关闭云端记录读取。',
    };
  }
  try {
    return { entries: await request('/api/wrong'), offline: false };
  } catch {
    return { entries: [], offline: true, message: '当前无法读取错题服务。' };
  }
}

export async function getReview() {
  if (!USER_SCOPED_WRONG_ENTRIES) {
    return {
      dueCount: 0,
      review: [],
      offline: true,
      message: '错题服务尚无用户隔离，已关闭云端复习读取。',
    };
  }
  try {
    return { ...(await request('/api/review')), offline: false };
  } catch {
    return { dueCount: 0, review: [], offline: true, message: '当前无法读取复习服务。' };
  }
}
