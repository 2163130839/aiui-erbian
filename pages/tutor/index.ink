<script setup>
import {
  checkPracticeAnswer,
  getPracticeForCase,
  isCheckpointCorrect,
  searchTopic,
} from '../../services/api.js';
import { createTutorFlow, transitionTutorFlow } from '../../services/tutor-flow.js';
import { saveSession } from '../../services/session-store.js';

let flow = createTutorFlow();
let topicText = '';
let answerText = '';
let matchedCase = null;
let practiceId = null;
let feedback = flow.response;
let offlineNotice = '';

function onTopicInput(event) {
  topicText = event.detail.value;
}

function onAnswerInput(event) {
  answerText = event.detail.value;
}

function updateFlow(event) {
  const result = transitionTutorFlow(flow, event);
  if (!result.accepted) {
    feedback = '当前步骤不允许该操作，请先完成本级检查点。';
    return;
  }
  flow = result.state;
  feedback = flow.response;
  saveSession({ flow, topicText, matchedCase, practiceId, savedAt: Date.now() });
}

async function startTopic() {
  const result = await searchTopic(topicText);
  matchedCase = result.found ? result.match : null;
  offlineNotice = result.offline ? result.message : '';
  if (matchedCase) {
    const practice = await getPracticeForCase(matchedCase.id);
    practiceId = practice.found && practice.questions.length ? practice.questions[0].id : null;
  }
  updateFlow({ type: 'START', topic: matchedCase, found: Boolean(matchedCase) });
  if (!matchedCase) feedback = result.message;
}

function openCheckpoint() {
  updateFlow({ type: 'OPEN_CHECKPOINT' });
}

async function submitCheckpointAsCorrect() {
  if (!answerText.trim()) {
    feedback = '请先回答当前检查点，再进行自检。';
    return;
  }
  if (practiceId) {
    const result = await checkPracticeAnswer(practiceId, answerText);
    offlineNotice = result.offline ? result.gradingNote : '';
    const checkpointCorrect = isCheckpointCorrect(result, flow.level);
    updateFlow({ type: 'SUBMIT_CHECKPOINT', correct: checkpointCorrect });
    if (!checkpointCorrect && result.offline) feedback = result.gradingNote;
    return;
  }
  feedback = '当前题目没有可用的可靠评分依据；保持在本级，不能标记为正确。';
}

function submitCheckpointAsUncertain() {
  updateFlow({ type: 'SUBMIT_CHECKPOINT', correct: false });
}

function startVoiceInput() {
  if (!wx.speech || typeof wx.speech.startRecognition !== 'function') {
    feedback = '当前运行环境未提供语音识别，请使用文字输入。';
    return;
  }
  wx.speech.startRecognition().then((result) => {
    const recognized = result && (result.text || result.result || '');
    if (flow.phase === 'checkpoint') {
      answerText = recognized;
    } else {
      topicText = recognized;
    }
  }).catch(() => {
    feedback = '没有听清，请重试或改用文字输入。';
  });
}
</script>

<page class="page-shell">
  <view class="card">
    <text class="title">题库辅导</text>
    <text class="muted">先确认题目，再逐级通过检查点；不会直接给最终答案。</text>
    <input value="{{topicText}}" placeholder="输入题目或主题" bindinput="onTopicInput" />
    <button bindtap="startVoiceInput">语音输入</button>
    <button bindtap="startTopic">确认题目</button>
  </view>
  <view class="card">
    <text class="accent">{{matchedCase ? matchedCase.title : '等待题目匹配'}}</text>
    <text class="muted">{{flow.phase}} · {{flow.level ? 'L' + flow.level : '未开始'}}</text>
    <text>{{feedback}}</text>
    <text class="muted">{{offlineNotice}}</text>
    <input value="{{answerText}}" placeholder="回答当前检查点" bindinput="onAnswerInput" />
    <button bindtap="openCheckpoint">进入当前检查点</button>
    <button bindtap="submitCheckpointAsCorrect">提交并检查（仅可靠判定正确时升级）</button>
    <button bindtap="submitCheckpointAsUncertain">答错 / 不确定，留在本级</button>
  </view>
</page>

<style>
.page-shell { background: #f4fff4; color: #142014; }
.card { background: #fff; border: 2px solid #40ff5e; border-radius: 14px; margin: 14px; padding: 16px; }
.title { color: #142014; font-size: 22px; font-weight: 700; }
.accent { color: #147a25; display: block; font-size: 18px; font-weight: 700; }
.muted { color: #405040; display: block; margin: 8px 0; }
input { background: #f4fff4; border: 1px solid #147a25; border-radius: 8px; margin-top: 12px; padding: 10px; }
button { background: #40ff5e; border: 2px solid #147a25; border-radius: 12px; color: #102010; margin-top: 10px; min-height: 44px; }
</style>
