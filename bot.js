const mineflayer = require('mineflayer');

const CONFIG = {
  host: 'gold.magmanode.com',
  port: 25856,
  username: 'Server_NPC',
  version: '1.20.1',
  auth: 'offline', // Cracked Mode مفعّل
};

let bot;
let reconnectDelay = 5000; // 5 ثواني أول مرة

function createBot() {
  console.log(`[${getTime()}] 🔄 جاري الاتصال بالسيرفر...`);

  bot = mineflayer.createBot(CONFIG);

  // لما يتصل بنجاح
  bot.once('spawn', () => {
    console.log(`[${getTime()}] ✅ البوت اتصل بنجاح كـ "${CONFIG.username}"`);
    reconnectDelay = 5000; // reset delay

    // يتحرك كل 30 ثانية عشان ما يتطرد
    startAFKMovement();
  });

  // لوج إن جاء من السيرفر
  bot.on('message', (msg) => {
    console.log(`[${getTime()}] 💬 ${msg.toString()}`);
  });

  // لما يتقفل الاتصال
  bot.on('end', (reason) => {
    console.log(`[${getTime()}] ❌ انقطع الاتصال: ${reason}`);
    scheduleReconnect();
  });

  // لو صار خطأ
  bot.on('error', (err) => {
    console.log(`[${getTime()}] ⚠️ خطأ: ${err.message}`);
  });

  // لو اتطرد (kicked)
  bot.on('kicked', (reason) => {
    console.log(`[${getTime()}] 🚫 اتطرد: ${reason}`);
    scheduleReconnect();
  });
}

// حركة AFK عشان ما يتطرد
function startAFKMovement() {
  let toggle = false;

  setInterval(() => {
    if (!bot || !bot.entity) return;

    // يدور يمين ويسار بالتناوب
    bot.setControlState('left', toggle);
    bot.setControlState('right', !toggle);

    setTimeout(() => {
      bot.setControlState('left', false);
      bot.setControlState('right', false);
    }, 500);

    toggle = !toggle;
    console.log(`[${getTime()}] 🚶 حركة AFK...`);
  }, 30000); // كل 30 ثانية
}

// إعادة الاتصال بشكل تدريجي
function scheduleReconnect() {
  console.log(`[${getTime()}] ⏳ إعادة الاتصال خلال ${reconnectDelay / 1000} ثانية...`);
  setTimeout(() => {
    createBot();
  }, reconnectDelay);

  // زيادة الوقت تدريجياً (max 60 ثانية)
  reconnectDelay = Math.min(reconnectDelay * 2, 60000);
}

function getTime() {
  return new Date().toLocaleTimeString('ar-EG');
}

// ابدأ البوت
createBot();
