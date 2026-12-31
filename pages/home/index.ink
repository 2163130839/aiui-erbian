<script setup>
function startTutor() {
  wx.navigateTo({ url: '/pages/tutor/index' });
}

function openMistakes() {
  wx.navigateTo({ url: '/pages/mistakes/index' });
}
</script>

<page class="page-shell">
  <view class="card">
    <text class="title">耳边精讲</text>
    <text class="subtitle">题库辅导 · 先想一步，再过检查点</text>
  </view>
  <view class="card">
    <text>说出题目或主题。系统先确认题库匹配，再按三级提示引导。</text>
    <text class="muted">题库范围以当前接入数据为准；题库外不猜答案。</text>
    <button bindtap="startTutor">开始辅导</button>
    <button bindtap="openMistakes">查看错题与卡点</button>
  </view>
</page>

<style>
.page-shell { background: #f4fff4; color: #142014; }
.card { background: #fff; border: 2px solid #40ff5e; border-radius: 14px; margin: 16px; padding: 18px; }
.title { color: #142014; font-size: 24px; font-weight: 700; }
.subtitle { color: #147a25; display: block; margin-top: 8px; }
.muted { color: #405040; display: block; margin-top: 10px; }
button { background: #40ff5e; border: 2px solid #147a25; border-radius: 12px; color: #102010; margin-top: 12px; min-height: 44px; }
</style>
