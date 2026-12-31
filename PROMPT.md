Build Rokid AIUI agent project 《耳边精讲》 in this directory, ready to import into AIUI Studio/Editor and submit for review (except user login/Agent ID).

Context: proposal at ../revision/proposal-v2.md chapter 8 architecture; backend at ../../competitions-2027/rokid/backend/ (Node zero-dep, 13 APIs, 31 cases/24 practice/31 pitfalls, README there). NOTE backend data is actually politics demo bank, proposal says quantum/physics - do NOT fabricate; in README flag this mismatch clearly, keep agent subject-agnostic (题库辅导).

AIUI facts (official open.rokid.com/aiui, crawled 2026-12-30): project = AGENTS.md + app.json + app.js + app.wxss + package.json; pages/*.ink, widgets, agentWorkers in app.json e.g. {"agentWorkers":[{"name":"shared-state","script":"workers/shared-state.js","trigger":{"type":"open"},"lifetime":"foreground"}]}; Worker no UI no fetch, network from Page/Widget via fetch/wx.request, localStorage/wx.getStorageSync available, wx.speech.startRecognition/playTTS; .ink = <page><view><text>{{}}</text><button bindtap></button></view></page> + script setup + style; Green monochrome display #40FF5E, NO dark navy/blue backgrounds anywhere; AIX CLI: aix check/preview/pack.

Deliver:
1. AGENTS.md behavior constraints (3-level hints, checkpoint gate, never direct final answer, honest out-of-bank).
2. app.json pages home/tutor/mistakes, widget review-card 1x2 overlay, agentWorker foreground. Mark schema fields needing scaffold verification in README.
3. pages home/tutor/mistakes index.ink, widgets/review-card/index.ink, workers/session-sync.js, services/api.js (configurable BASE_URL placeholder, fetch with timeout, offline fallback with embedded sample cases so demo works without server), services/tutor-flow.js (pure state machine L1->checkpoint->L2->checkpoint->L3, illegal transitions rejected, unit-testable in Node), services/session-store.js.
4. tests/tutor-flow.test.mjs node --test covering upgrade only on correct, wrong stays, no skip to L3, out-of-bank honest.
5. README.md: import to AIUI Studio/Editor steps, aix check/preview/pack,真机 install via Rokid AI App, 提审资料清单, Agent ID获取步骤 (progress page field), 卡点 list, backend deploy need + data mismatch flag.
6. listing/ 提审文案: name/tagline/description/permissions declaration/privacy, screenshot checklist. Light background only.
Run node --test yourself, fix failures. No npm installs (sandbox no network). Report files + test result.