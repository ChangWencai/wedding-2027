/**
 * 婚礼电子请柬配置文件
 * 如需修改文案、流程时间、音乐或接入在线回执接口，只需编辑本文件。
 */
window.WEDDING_CONFIG = {
  // 基础信息
  issue: "NO. 01",
  groom: { name: "常文才", en: "WenCai", short: "常" },
  bride: { name: "刘馨怡", en: "XinYi", short: "刘" },
  dateDisplay: "2027.01.01",
  dateFull: "2027 年 1 月 1 日",
  weekday: "星期五",
  lunarDate: "丙午年 · 冬月廿四",
  timePeriod: "午宴",
  // 倒计时目标时间（东八区）
  targetISO: "2027-01-01T12:00:00+08:00",
  // 日历文件起止时间（东八区）
  calendarStart: "20270101T110800",
  calendarEnd: "20270101T143000",

  // 地点信息
  venue: {
    name: "望江开元名庭大酒店",
    fullName: "安徽省安庆市望江开元名庭大酒店",
    address: "安徽省安庆市望江县望江大道88号",
    hallNote: "午宴厅 · 详见当日酒店大堂指引",
    mapQuery: "安徽省安庆市望江县望江大道88号望江开元名庭大酒店",
  },

  // 可选：填入自有 MP3 路径或 URL（留空则使用内置 Web Audio 轻柔氛围钢琴）
  bgmUrl: "",

  // 可选：接入在线回执表单接口（POST JSON），留空则保存在当前设备 localStorage
  rsvpWebhookUrl: "",

  // 封面图与卷首语
  coverPhoto: "assets/photos/studio-05-cover.webp",

  // 爱情故事（可按真实日期与故事随时修改）
  stories: [
    {
      index: "01",
      chapter: "初见",
      en: "THE FIRST GLANCE",
      title: "在刚好的一刻遇见你",
      text: "时间从来不喧哗，它只是在最普通的某一天，让两个原本平行的人，自然而然地走进了彼此的目光里。",
      photo: "greenhouse-01-arch",
    },
    {
      index: "02",
      chapter: "相守",
      en: "EVERYDAY WARMTH",
      title: "把日常酿成笃定的温柔",
      text: "一起看过很多个清晨与黄昏，也收藏了许多不必言说的小默契。原来所谓偏爱，是你在身旁时，连风都变得很轻。",
      photo: "greenhouse-02-sofa",
    },
    {
      index: "03",
      chapter: "默契",
      en: "SHARED LAUGHTER",
      title: "郑重其事，也永远轻松",
      text: "我们可以在镜头前并肩而立，也可以在转身后笑成一团。往后的漫长岁月，愿我们依然保有彼此眼里的少年感。",
      photo: "studio-04-playful",
    },
    {
      index: "04",
      chapter: "新章",
      en: "THE NEW CHAPTER",
      title: "2027 年的第一天，共赴一生",
      text: "岁序更替，万象伊始。我们想在这个全新的起点，邀请生命中最重要的人们，一同见证我们的下一程。",
      photo: "forest-05-autumn-path",
    },
  ],

  // 婚礼流程（中午午宴默认时间轴，可按实际安排微调）
  schedule: [
    {
      time: "11:08",
      title: "迎宾签到",
      en: "ARRIVAL & GREETING",
      desc: "雅席签到，与新人合影留念",
    },
    {
      time: "11:58",
      title: "婚礼仪式",
      en: "THE CEREMONY",
      desc: "执手誓约，互换信物，礼成新程",
    },
    {
      time: "12:28",
      title: "午宴开席",
      en: "WEDDING BANQUET",
      desc: "佳肴佐欢，与至亲挚友举杯同庆",
    },
    {
      time: "13:08",
      title: "敬酒答谢",
      en: "TOAST & GRATITUDE",
      desc: "逐席致谢，珍藏这一日的温暖记忆",
    },
  ],

  // 全部 18 张婚纱照元数据（原图比例严格匹配，保留原始色彩与清晰度）
  photos: [
    // 白棚极简高定（8 张）
    {
      id: "studio-05-cover",
      src: "assets/photos/studio-05-cover.webp",
      w: 1200,
      h: 1800,
      series: "studio",
      seriesLabel: "白棚高定",
      caption: "静默凝望 · 封面",
      focal: "50% 42%",
    },
    {
      id: "studio-01-bouquet",
      src: "assets/photos/studio-01-bouquet.webp",
      w: 1600,
      h: 1066,
      series: "studio",
      seriesLabel: "白棚高定",
      caption: "白花与侧影",
      focal: "50% 24%",
    },
    {
      id: "studio-02-classic",
      src: "assets/photos/studio-02-classic.webp",
      w: 1066,
      h: 1600,
      series: "studio",
      seriesLabel: "白棚高定",
      caption: "黑与白的经典肖像",
      focal: "50% 22%",
    },
    {
      id: "studio-03-eyes",
      src: "assets/photos/studio-03-eyes.webp",
      w: 1600,
      h: 1066,
      series: "studio",
      seriesLabel: "白棚高定",
      caption: "目光交汇处",
      focal: "50% 25%",
    },
    {
      id: "studio-04-playful",
      src: "assets/photos/studio-04-playful.webp",
      w: 1600,
      h: 1066,
      series: "studio",
      seriesLabel: "白棚高定",
      caption: "恰如其分的笑意",
      focal: "42% 28%",
    },
    {
      id: "studio-06-bride",
      src: "assets/photos/studio-06-bride.webp",
      w: 1066,
      h: 1600,
      series: "studio",
      seriesLabel: "白棚高定",
      caption: "轻纱与晨光",
      focal: "42% 18%",
    },
    {
      id: "studio-07-handkiss",
      src: "assets/photos/studio-07-handkiss.webp",
      w: 1600,
      h: 1066,
      series: "studio",
      seriesLabel: "白棚高定",
      caption: "一吻定情",
      focal: "38% 24%",
    },
    {
      id: "studio-08-rings",
      src: "assets/photos/studio-08-rings.webp",
      w: 1800,
      h: 1200,
      series: "studio",
      seriesLabel: "白棚高定",
      caption: "指尖誓约",
      focal: "50% 28%",
    },

    // 东方新中式 · 墨金绛红（2 张）
    {
      id: "chinese-01-standing",
      src: "assets/photos/chinese-01-standing.webp",
      w: 1142,
      h: 1800,
      series: "chinese",
      seriesLabel: "东方新中式",
      caption: "墨壁绛裳 · 佳期",
      focal: "50% 34%",
    },
    {
      id: "chinese-02-seated",
      src: "assets/photos/chinese-02-seated.webp",
      w: 1175,
      h: 1800,
      series: "chinese",
      seriesLabel: "东方新中式",
      caption: "青花红果 · 喜宴",
      focal: "50% 42%",
    },

    // 复古温室花房（2 张）
    {
      id: "greenhouse-01-arch",
      src: "assets/photos/greenhouse-01-arch.webp",
      w: 1032,
      h: 1600,
      series: "greenhouse",
      seriesLabel: "温室花房",
      caption: "拱窗绿意 · 初见",
      focal: "50% 36%",
    },
    {
      id: "greenhouse-02-sofa",
      src: "assets/photos/greenhouse-02-sofa.webp",
      w: 1035,
      h: 1600,
      series: "greenhouse",
      seriesLabel: "温室花房",
      caption: "旧时光里的温柔",
      focal: "50% 28%",
    },

    // 日光森林草坪（6 张）
    {
      id: "forest-01-lawn-portrait",
      src: "assets/photos/forest-01-lawn-portrait.webp",
      w: 1066,
      h: 1600,
      series: "forest",
      seriesLabel: "日光森林",
      caption: "高树晴空",
      focal: "48% 58%",
    },
    {
      id: "forest-02-gaze",
      src: "assets/photos/forest-02-gaze.webp",
      w: 1600,
      h: 1066,
      series: "forest",
      seriesLabel: "日光森林",
      caption: "林间对视",
      focal: "35% 24%",
    },
    {
      id: "forest-03-lift",
      src: "assets/photos/forest-03-lift.webp",
      w: 1600,
      h: 1066,
      series: "forest",
      seriesLabel: "日光森林",
      caption: "把花束举向晴天",
      focal: "36% 28%",
    },
    {
      id: "forest-04-kiss",
      src: "assets/photos/forest-04-kiss.webp",
      w: 1600,
      h: 1066,
      series: "forest",
      seriesLabel: "日光森林",
      caption: "微风与拥吻",
      focal: "42% 28%",
    },
    {
      id: "forest-05-autumn-path",
      src: "assets/photos/forest-05-autumn-path.webp",
      w: 1066,
      h: 1600,
      series: "forest",
      seriesLabel: "日光森林",
      caption: "金秋小径",
      focal: "48% 56%",
    },
    {
      id: "forest-06-closeup",
      src: "assets/photos/forest-06-closeup.webp",
      w: 1066,
      h: 1600,
      series: "forest",
      seriesLabel: "日光森林",
      caption: "逆光里的呼吸",
      focal: "50% 35%",
    },
  ],

  // 默认寄语墙内容（真实的新人致意，避免虚构宾客姓名）
  seedWishes: [
    {
      name: "常文才 · 新郎",
      status: "host",
      message: "很高兴在 2027 年的第一天，与你携手翻开人生新的一页。诚邀各位亲友莅临共饮。",
      time: "致宾客",
    },
    {
      name: "刘馨怡 · 新娘",
      status: "host",
      message: "所有的期待与美好，都将在这一天如期而至。期待在望江与大家温暖相聚。",
      time: "致宾客",
    },
  ],
};
