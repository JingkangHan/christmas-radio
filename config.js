/**
 * 🎄 圣诞壁炉黑胶私人电台 · 专属配置文件
 * ------------------------------------------------
 * 所有称呼、曲目、信件和彩蛋文案都集中在这里。
 */
window.CHRISTMAS_CONFIG = {
  // 基本称呼与电台信息
  recipientName: "雨儿",
  senderName: "咔咔嘭",
  stationCode: "FM 12.25",
  stationTitle: "平安夜 · 专属私人电台",
  dateLabel: "2026 · CHRISTMAS EVE",

  // 开场信封封面文案
  intro: {
    badge: "A GIFT FOR YOU",
    title: "圣诞夜私人电台",
    subtitle: "窗外正在下雪，壁炉已经生好火了\n戴上耳机，听一听只放给你听的歌单",
    buttonText: "轻触开启 · 点亮壁炉",
    hint: "建议打开手机声音，体验更温暖"
  },

  // 唱片中心封面（留空则展示专属烫金「✦ 雨儿 · 12.25」复古黑胶标）
  vinylCoverImage: "",

  // 频道 / 曲目列表（已全部规范为兼容各平台的纯英文路径，页面展示中文歌名与歌手）
  tracks: [
    {
      id: "love-song",
      channel: "CH 01",
      title: "Love Song",
      artist: "方大同",
      subtitle: "方大同 · 炉火边的简单情歌",
      audioSrc: "./audio/01-love-song.mp3",
      lrcSrc: "./audio/01-love-song.lrc",
      durationSec: 269
    },
    {
      id: "my-only",
      channel: "CH 02",
      title: "麦恩莉",
      artist: "方大同",
      subtitle: "方大同 · My Only Girl",
      audioSrc: "./audio/02-my-only.mp3",
      lrcSrc: "./audio/02-my-only.lrc",
      durationSec: 288
    },
    {
      id: "special-person",
      channel: "CH 03",
      title: "特别的人",
      artist: "方大同",
      subtitle: "方大同 · 刚好遇见你",
      audioSrc: "./audio/03-special-person.mp3",
      lrcSrc: "./audio/03-special-person.lrc",
      durationSec: 259
    },
    {
      id: "love-love-love",
      channel: "CH 04",
      title: "爱爱爱",
      artist: "方大同",
      subtitle: "方大同 · 暖冬灵魂节奏",
      audioSrc: "./audio/04-love-love-love.mp3",
      lrcSrc: "./audio/04-love-love-love.lrc",
      durationSec: 213
    },
    {
      id: "just-love-you",
      channel: "CH 05",
      title: "就是爱你",
      artist: "陶喆",
      subtitle: "陶喆 · 一直都在你身边",
      audioSrc: "./audio/05-just-love-you.mp3",
      lrcSrc: "./audio/05-just-love-you.lrc",
      durationSec: 264
    },
    {
      id: "plum-jam",
      channel: "CH 06",
      title: "乌梅子酱",
      artist: "李荣浩",
      subtitle: "李荣浩 · 甜甜的冬日香气",
      audioSrc: "./audio/06-plum-jam.mp3",
      lrcSrc: "./audio/06-plum-jam.lrc",
      durationSec: 257
    },
    {
      id: "lover",
      channel: "CH 07",
      title: "恋人",
      artist: "李荣浩",
      subtitle: "李荣浩 · 冬夜里的温柔陪伴",
      audioSrc: "./audio/07-lover.mp3",
      lrcSrc: "./audio/07-lover.lrc",
      durationSec: 275
    },
    {
      id: "token-of-heart",
      channel: "CH 08",
      title: "聊表心意",
      artist: "薛之谦 / 刘惜君",
      subtitle: "薛之谦 & 刘惜君 · 对唱心意",
      audioSrc: "./audio/08-token-of-heart.mp3",
      lrcSrc: "./audio/08-token-of-heart.lrc",
      durationSec: 317
    },
    {
      id: "actually",
      channel: "CH 09",
      title: "其实",
      artist: "薛之谦",
      subtitle: "薛之谦 · 深夜壁炉频道",
      audioSrc: "./audio/09-actually.mp3",
      lrcSrc: "./audio/09-actually.lrc",
      durationSec: 242
    }
  ],

  // 点击窗外放烟花/许愿时随机飘出的甜蜜短句
  wishWhispers: [
    "✨ 愿我的雨儿岁岁平安，眼角带笑",
    "❄️ 初雪落肩头，我也想陪你白头",
    "🎄 圣诞老人的口袋里，装满了我对你的偏爱",
    "🔥 外面下雪了，记得把手放进我口袋里",
    "🌟 今晚的每一颗星星，都在替我说想你",
    "🍽️ 圣诞兑换券已备好：随时兑现一顿你点菜的大餐",
    "☕ 想给你递一杯热可可，和一个很长很长的拥抱"
  ],

  // 底部火漆信封里的圣诞手写信（使用暖色调精修后的手写原稿扫描件）
  letter: {
    images: [
      "./assets/letter.jpg"
    ],
    salutation: "雨儿：",
    paragraphs: [
      "圣诞快乐！想着送你一点别样的小礼物，于是悄悄搭了这间只属于你的小屋。窗外的雪、噼啪响的壁炉，还有歌单里那些好听的歌，都是想替我在冬天里先抱抱你。",
      "我不太擅长说多华丽的情话，但就像歌里唱的那样——对我来说，你从来都不是普通人，而是那个让我一眼就偏心的、最特别的人。",
      "圣诞老人的魔法只有平安夜这一晚，但我对你的喜欢不是限定款。新的一年，还想继续牵着你去看更多风景、吃更多热气腾腾的饭，也想一直做你随时可以依靠的避风港。",
      "今晚把所有的疲惫都交给壁炉吧，祝我的雨儿岁岁平安、眼角带笑、万事顺意。"
    ],
    couponTitle: "🎄 圣诞专属兑换券",
    couponText: "凭此截屏可随时兑换：一顿你点菜的大餐（永久有效）",
    closing: "爱你的",
    date: "2026年12月25日"
  }
};
