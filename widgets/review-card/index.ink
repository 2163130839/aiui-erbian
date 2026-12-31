<script setup>
let title = '今日卡点复习';
let prompt = '先说出你记得的条件，再解释上次卡住的关系。';

function openReview() {
  wx.navigateTo({ url: '/pages/mistakes/index' });
}
</script>

<page class="review-card">
  <view>
    <text class="title">{{title}}</text>
    <text class="prompt">{{prompt}}</text>
    <button bindtap="openReview">开始复习</button>
  </view>
</page>

<style>
.review-card { background: #f4fff4; border: 2px solid #40ff5e; border-radius: 14px; color: #142014; padding: 14px; }
.title { color: #147a25; display: block; font-size: 18px; font-weight: 700; }
.prompt { color: #142014; display: block; margin-top: 8px; }
button { background: #40ff5e; border: 2px solid #147a25; border-radius: 10px; color: #102010; margin-top: 10px; min-height: 40px; }
</style>
