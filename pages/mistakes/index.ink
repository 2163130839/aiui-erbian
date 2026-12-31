<script setup>
import { getReview, getWrongEntries } from '../../services/api.js';

let entries = [];
let status = '正在读取当前服务的复习记录…';

async function refreshMistakes() {
  const [wrong, review] = await Promise.all([getWrongEntries(), getReview()]);
  entries = wrong.entries || [];
  status = wrong.offline
    ? wrong.message || '服务端错题记录不可用；不会伪造或展示其他用户记录。'
    : `待复习 ${review.dueCount || 0} 条`;
}

refreshMistakes();
</script>

<page class="page-shell">
  <view class="card">
    <text class="title">错题与卡点</text>
    <text class="muted">{{status}}</text>
    <text class="muted">当前服务尚未提供登录隔离时，不要把共享错题文件用于真实用户。</text>
    <button bindtap="refreshMistakes">刷新</button>
  </view>
  <view class="card" wx:for="{{entries}}" wx:key="questionId">
    <text class="accent">{{item.subject || '题库条目'}} · {{item.questionId}}</text>
    <text>错因记录 {{item.wrongCount}} 次</text>
    <text class="muted">最近更新：{{item.lastAt}}</text>
  </view>
  <view class="card" wx:if="{{entries.length === 0}}">
    <text>暂无可显示记录。离线状态下不会新增虚构错题。</text>
  </view>
</page>

<style>
.page-shell { background: #f4fff4; color: #142014; }
.card { background: #fff; border: 2px solid #40ff5e; border-radius: 14px; margin: 14px; padding: 16px; }
.title { color: #142014; font-size: 22px; font-weight: 700; }
.accent { color: #147a25; display: block; font-weight: 700; }
.muted { color: #405040; display: block; margin-top: 8px; }
button { background: #40ff5e; border: 2px solid #147a25; border-radius: 12px; color: #102010; margin-top: 12px; min-height: 44px; }
</style>
