import './styles.css';
import { FairytaleAudio } from './audio.js';
import { FairytaleSnowGlobe } from './globeScene.js';
import { saveKeepsakePostcard } from './postcard.js';

const DEFAULT_WISHES = [
  '愿雪落满枝头时，总有一盏暖灯为你亮着',
  '小白兔提着灯笼，正替你把冬夜照得暖暖的',
  '小熊热好了棉花糖可可，祝你圣诞平安喜乐',
  '小火车载着一整年的好运，正朝你叮当开来'
];

const DEFAULT_LETTER_BODY =
  '雪花落在松枝上的时候，\n' +
  '树屋的小暖灯也刚好亮了起来。\n' +
  '小白兔提着灯笼在雪地里等你，\n' +
  '小熊端着刚热好的棉花糖可可，\n' +
  '红色小火车载着一整年的好运气，\n' +
  '正绕着圣诞树叮当向你开来。\n\n' +
  '愿这个冬天有人陪你踩雪、听风、喝热饮，\n' +
  '愿所有温柔的小确幸，都轻轻落进你的怀里。';

const INTERACT_MESSAGES = {
  'white-bunny': [
    '小白兔提着小灯笼跳起来向你挥手啦 ✨',
    '小白兔竖起耳朵听见了你的圣诞心愿 🐰',
    '软萌小白兔脸红红地祝你圣诞快乐！'
  ],
  'brown-bunny': [
    '焦糖小棕兔从礼物堆后面探出头蹦了蹦 🎁',
    '小棕兔偷偷替你藏了一份圣诞惊喜！'
  ],
  'teddy-bear': [
    '蜂蜜小熊举起棉花糖热可可和你干杯 ☕',
    '戴红毛线帽的小熊祝你这个冬天暖呼呼的 🧸'
  ],
  chimney: [
    '红砖烟囱噗噗吐出了一串暖呼呼的爱心云 ☁️',
    '壁炉烧得正旺，满满的幸福冒出烟囱啦！'
  ],
  'steam-train': [
    '呜呜——童话小火车鸣笛加速出发！🚂',
    '载满圣诞礼物的小火车正在绕树巡游 ✨'
  ],
  'tree-star': [
    '树梢的金色星星亮起来啦，快许个愿吧 ⭐'
  ],
  'wind-key': [
    '咔哒咔哒——黄铜发条上紧了，八音盒响起啦 🎵'
  ],
  'fairy-door': [
    '树屋小木门轻轻推开了，飞出一封火漆信笺 💌'
  ]
};

// Parse URL personalization params (?to=...&msg=...&from=...)
const params = new URLSearchParams(window.location.search);
const customState = {
  to: (params.get('to') || '').trim(),
  msg: (params.get('msg') || '').trim(),
  from: (params.get('from') || '').trim()
};

// DOM elements
const canvas = document.getElementById('stage');
const pullCord = document.getElementById('pull-cord');
const cordTag = document.getElementById('cord-tag');
const recipientBadge = document.getElementById('recipient-badge');
const wishLine = document.getElementById('wish-line');
const callout = document.getElementById('callout');
const guidePill = document.getElementById('guide-pill');

const btnWind = document.getElementById('btn-wind');
const windFill = document.getElementById('wind-fill');
const btnShake = document.getElementById('btn-shake');
const btnLetter = document.getElementById('btn-letter');
const btnPostcard = document.getElementById('btn-postcard');
const btnAudio = document.getElementById('btn-audio');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');

const letterModal = document.getElementById('letter-modal');
const letterClose = document.getElementById('letter-close');
const letterHeading = document.getElementById('letter-heading');
const letterBody = document.getElementById('letter-body');
const letterFrom = document.getElementById('letter-from');
const btnToggleCustom = document.getElementById('btn-toggle-custom');
const btnLetterPostcard = document.getElementById('btn-letter-postcard');
const customForm = document.getElementById('custom-form');
const inputTo = document.getElementById('input-to');
const inputMsg = document.getElementById('input-msg');
const inputFrom = document.getElementById('input-from');
const copyStatus = document.getElementById('copy-status');

// Audio & 3D Scene
const audio = new FairytaleAudio();
let calloutTimer = null;
let currentTheme = 'night';
let hasInteracted = false;

function showCallout(text) {
  callout.textContent = text;
  callout.classList.add('show');
  clearTimeout(calloutTimer);
  calloutTimer = window.setTimeout(() => {
    callout.classList.remove('show');
  }, 2700);
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function dismissGuide() {
  if (!hasInteracted) {
    hasInteracted = true;
    window.setTimeout(() => guidePill.classList.add('fade'), 2200);
  }
}

function updateAudioIcons() {
  iconSoundOn.classList.toggle('hidden', audio.muted);
  iconSoundOff.classList.toggle('hidden', !audio.muted);
}

const globe = new FairytaleSnowGlobe(canvas, {
  onInteract(id) {
    dismissGuide();
    if (id === 'white-bunny' || id === 'brown-bunny') {
      audio.playBunnyChime();
    } else if (id === 'teddy-bear') {
      audio.playBearChime();
    } else if (id === 'chimney') {
      audio.playChimneyPuff();
    } else if (id === 'steam-train') {
      audio.playTrainWhistle();
    } else if (id === 'tree-star') {
      audio.playShake();
    } else if (id === 'wind-key') {
      audio.playWindClick();
      audio.startMusicBox();
      syncWindMeter();
    } else if (id === 'fairy-door') {
      openLetterModal();
    }

    if (INTERACT_MESSAGES[id]) {
      showCallout(pickRandom(INTERACT_MESSAGES[id]));
    }
  }
});

audio.onBeatCallback = () => {
  globe.pulseMusicBeat();
};

function applyPersonalization() {
  if (customState.to) {
    recipientBadge.textContent = `致 ${customState.to} · 圣诞童话八音盒`;
    letterHeading.textContent = `亲爱的 ${customState.to}：`;
    globe.setNameplateText(`To ${customState.to}`);
    inputTo.value = customState.to;
  } else {
    recipientBadge.textContent = '圣诞童话八音盒';
    letterHeading.textContent = '亲爱的你：';
    globe.setNameplateText('Merry Christmas');
  }

  if (customState.msg) {
    letterBody.textContent = customState.msg;
    wishLine.textContent = customState.msg.split('\n')[0].slice(0, 34);
    inputMsg.value = customState.msg;
  } else {
    letterBody.textContent = DEFAULT_LETTER_BODY;
  }

  if (customState.from) {
    letterFrom.textContent = `—— ${customState.from}`;
    inputFrom.value = customState.from;
  } else {
    letterFrom.textContent = '—— 来自雪夜树屋的小兔与小熊';
  }
}

applyPersonalization();

// Gentle rotating subtitle wishes when no custom message overrides it
let wishIdx = 0;
window.setInterval(() => {
  if (customState.msg) return;
  wishIdx = (wishIdx + 1) % DEFAULT_WISHES.length;
  wishLine.style.opacity = '0';
  window.setTimeout(() => {
    wishLine.textContent = DEFAULT_WISHES[wishIdx];
    wishLine.style.opacity = '1';
  }, 500);
}, 7200);

// Sync wind-up bar & music-box tempo continuously
function syncWindMeter() {
  const e = globe.getWindEnergy();
  windFill.style.width = `${Math.round(e * 100)}%`;
  audio.setSpeed(0.78 + e * 0.42);
}
window.setInterval(syncWindMeter, 250);

// === UI Controls ===

// 1. Wind brass key -> play music box + speed train
btnWind.addEventListener('click', () => {
  dismissGuide();
  globe.windUp();
  audio.playWindClick();
  audio.startMusicBox();
  syncWindMeter();
  showCallout('咔哒咔哒——发条上满，八音盒与小火车欢快启动 🎵');
});

// 2. Shake Snow Globe -> 3D vortex blizzard + characters jump
btnShake.addEventListener('click', () => {
  dismissGuide();
  globe.shakeGlobe();
  audio.playShake();
  showCallout('摇一摇水晶球，漫天暖雪飞舞起来啦 ❄️');
});

// 3. Bedside Knitted Pom-Pom Pull Cord -> Dusk Fairy <-> Cozy Fireplace Night
pullCord.addEventListener('click', () => {
  dismissGuide();
  pullCord.classList.remove('pulling');
  void pullCord.offsetWidth;
  pullCord.classList.add('pulling');

  currentTheme = currentTheme === 'night' ? 'dusk' : 'night';
  document.body.setAttribute('data-theme', currentTheme);
  globe.setTheme(currentTheme);
  audio.playCordSwitch(currentTheme === 'dusk');

  if (currentTheme === 'dusk') {
    cordTag.textContent = '粉暮童话';
    showCallout('拉亮暮色晚霞，雪夜染上了温柔桃粉暖光 🌇');
  } else {
    cordTag.textContent = '壁炉暖夜';
    showCallout('回到壁炉暖夜，小灯笼与树屋灯光更明亮啦 🕯️');
  }
});

// 4. Wax-sealed Christmas Letter Modal
function openLetterModal() {
  dismissGuide();
  globe.setDoorOpen(true);
  audio.playDoorLetter();
  letterModal.hidden = false;
}

function closeLetterModal() {
  letterModal.hidden = true;
  globe.setDoorOpen(false);
}

btnLetter.addEventListener('click', openLetterModal);
letterClose.addEventListener('click', closeLetterModal);
letterModal.addEventListener('click', (e) => {
  if (e.target === letterModal) closeLetterModal();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !letterModal.hidden) closeLetterModal();
});

// 5. Inline Personalization & Share URL Copy
btnToggleCustom.addEventListener('click', () => {
  customForm.hidden = !customForm.hidden;
  copyStatus.textContent = '';
});

customForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  customState.to = inputTo.value.trim();
  customState.msg = inputMsg.value.trim();
  customState.from = inputFrom.value.trim();
  applyPersonalization();

  const url = new URL(window.location.href);
  url.search = '';
  if (customState.to) url.searchParams.set('to', customState.to);
  if (customState.msg) url.searchParams.set('msg', customState.msg);
  if (customState.from) url.searchParams.set('from', customState.from);
  window.history.replaceState({}, '', url.toString());

  try {
    await navigator.clipboard.writeText(url.toString());
    copyStatus.textContent = '已应用到水晶球铭牌与信笺，专属链接已复制到剪贴板 ✨';
  } catch {
    copyStatus.textContent = '已应用！直接复制浏览器地址栏链接即可送给 TA ✨';
  }
});

// 6. Save High-Res Keepsake Postcard PNG
function handleSavePostcard() {
  dismissGuide();
  globe.renderNow();
  saveKeepsakePostcard(canvas, {
    toName: customState.to,
    message: customState.msg || wishLine.textContent,
    fromName: customState.from,
    theme: currentTheme
  });
  audio.playBunnyChime();
  showCallout('高清圣诞明信片已生成保存，快发给想祝福的人吧 🖼️');
}

btnPostcard.addEventListener('click', handleSavePostcard);
btnLetterPostcard.addEventListener('click', handleSavePostcard);

// 7. Audio Toggle
btnAudio.addEventListener('click', () => {
  const muted = audio.toggleMute();
  if (!muted && !audio.playing) {
    audio.startMusicBox();
  }
  updateAudioIcons();
  showCallout(muted ? '已静音 🔇' : '八音盒音乐已开启 🎵');
});
updateAudioIcons();

// 8. Mobile Device Shake Detection for real-world snow globe shaking!
let lastShakeTime = 0;
if (typeof window.DeviceMotionEvent !== 'undefined') {
  window.addEventListener('devicemotion', (e) => {
    const acc = e.accelerationIncludingGravity;
    if (!acc) return;
    const mag = Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0);
    const now = Date.now();
    if (mag > 22 && now - lastShakeTime > 1200) {
      lastShakeTime = now;
      globe.shakeGlobe();
      audio.playShake();
      showCallout('检测到摇晃！漫天暖雪飞舞起来啦 ❄️');
    }
  });
}
