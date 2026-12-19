/**
 * 常文才 & 刘馨怡 · 高级杂志风婚礼电子请柬交互引擎
 */
(function () {
  "use strict";

  const CFG = window.WEDDING_CONFIG;
  if (!CFG) return;

  const STORAGE_KEY_WISHES = "wedding_wc_xy_wishes_v1";
  const STORAGE_KEY_RSVP = "wedding_wc_xy_my_rsvp_v1";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const photoMap = new Map(CFG.photos.map((p) => [p.id, p]));

  /* ---------- 工具：轻提示 ---------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 2400);
  }

  /* ---------- 1. 轻柔氛围音乐引擎（支持自定义 MP3 或内置 Web Audio 暖音钢琴） ---------- */
  class AmbientAudio {
    constructor(url) {
      this.url = url;
      this.playing = false;
      this.ctx = null;
      this.masterGain = null;
      this.timer = null;
      this.step = 0;
      this.audioEl = null;
      if (this.url) {
        this.audioEl = new Audio(this.url);
        this.audioEl.loop = true;
        this.audioEl.preload = "auto";
        this.audioEl.volume = 0.5;
      }
    }

    initSynth() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1400;
      filter.Q.value = 0.6;

      // 柔和延迟混响营造空间感
      const delay = this.ctx.createDelay();
      delay.delayTime.value = 0.42;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.28;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.34;

      filter.connect(this.masterGain);
      filter.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.filter = filter;
      return true;
    }

    playNote(freq, duration = 2.6, amp = 0.09) {
      if (!this.ctx || !this.playing) return;
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc1.type = "triangle";
      osc2.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      const g2 = this.ctx.createGain();
      g2.gain.value = 0.16;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(amp, now + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(env);
      osc2.connect(g2);
      g2.connect(env);
      env.connect(this.filter);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    startLoop() {
      // 温暖舒缓的 Fmaj7 -> Em7 -> Dm7 -> Cmaj7 琶音序列
      const chords = [
        [174.61, 220.0, 261.63, 329.63, 440.0],
        [164.81, 196.0, 246.94, 293.66, 392.0],
        [146.83, 174.61, 220.0, 261.63, 349.23],
        [130.81, 196.0, 246.94, 329.63, 392.0],
      ];
      const tick = () => {
        if (!this.playing) return;
        const chordIdx = Math.floor(this.step / 4) % chords.length;
        const notePos = this.step % 4;
        const chord = chords[chordIdx];
        if (notePos === 0) {
          this.playNote(chord[0], 3.8, 0.1);
          this.playNote(chord[4], 3.2, 0.055);
        } else {
          this.playNote(chord[notePos], 2.5, 0.068);
        }
        this.step += 1;
        this.timer = setTimeout(tick, 960);
      };
      tick();
    }

    async toggle(forceOn = false) {
      if (this.audioEl) {
        if (this.playing && !forceOn) {
          this.audioEl.pause();
          this.playing = false;
        } else {
          try {
            await this.audioEl.play();
            this.playing = true;
          } catch (_) {
            this.playing = false;
          }
        }
        return this.playing;
      }

      if (this.playing && !forceOn) {
        this.playing = false;
        clearTimeout(this.timer);
        if (this.masterGain && this.ctx) {
          this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.18);
        }
        return false;
      }

      if (!this.ctx && !this.initSynth()) return false;
      if (this.ctx.state === "suspended") {
        try {
          await this.ctx.resume();
        } catch (_) {
          return false;
        }
      }
      if (!this.playing) {
        this.playing = true;
        this.masterGain.gain.setTargetAtTime(0.45, this.ctx.currentTime, 0.35);
        clearTimeout(this.timer);
        this.startLoop();
      }
      return true;
    }
  }

  const ambient = new AmbientAudio(CFG.bgmUrl);
  const musicBtn = $("#musicToggleBtn");
  const musicLabel = $("#musicLabel");

  function syncMusicUI(isOn) {
    musicBtn.classList.toggle("is-playing", isOn);
    musicBtn.setAttribute("aria-pressed", String(isOn));
    musicLabel.textContent = isOn ? "播放" : "静音";
  }

  musicBtn.addEventListener("click", async () => {
    const isOn = await ambient.toggle();
    syncMusicUI(isOn);
    showToast(isOn ? "背景乐声已开启" : "背景乐声已暂停");
  });

  /* ---------- 2. 开启请柬与封面过渡 ---------- */
  let hasOpened = false;
  const floatingNav = $("#floatingNav");

  async function openInvitation(withAudio = true) {
    if (!hasOpened) {
      hasOpened = true;
      document.body.classList.remove("is-cover-locked");
      floatingNav.classList.add("is-visible");
      if (withAudio) {
        const on = await ambient.toggle(true);
        syncMusicUI(on);
      }
    }
    const target = $("#secLetter");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  $("#openInvitationBtn").addEventListener("click", () => openInvitation(true));

  // 支持在封面上向上滑动直接展开
  let coverTouchStartY = 0;
  const coverStage = $("#coverStage");
  coverStage.addEventListener(
    "touchstart",
    (e) => {
      coverTouchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  coverStage.addEventListener(
    "touchend",
    (e) => {
      if (!hasOpened && coverTouchStartY - e.changedTouches[0].clientY > 45) {
        openInvitation(false);
      }
    },
    { passive: true }
  );

  // 快捷导航
  $("#navTopBtn").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("#backToTopBtn").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("#rsvpQuickBtn").addEventListener("click", () => {
    $("#secRsvp").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ---------- 3. 渲染全部 18 张胶片条带 ---------- */
  let activeSeries = "all";
  let currentLightboxList = [...CFG.photos];
  const filmstripTrack = $("#filmstripTrack");
  const filmstripCounter = $("#filmstripCounter");
  const filmstripProgressBar = $("#filmstripProgressBar");

  function renderFilmstrip(series = "all") {
    activeSeries = series;
    const list = series === "all" ? CFG.photos : CFG.photos.filter((p) => p.series === series);
    currentLightboxList = list;
    filmstripTrack.innerHTML = "";

    list.forEach((p, idx) => {
      const fig = document.createElement("figure");
      fig.className = "filmstrip-item";
      fig.dataset.photoId = p.id;
      const ratio = p.w / p.h;
      const frameH = 270;
      const maxCardW = Math.min(340, Math.round(window.innerWidth - 56));
      const estWidth = Math.min(maxCardW, Math.round(frameH * ratio));
      fig.innerHTML = `
        <div class="filmstrip-item__frame" style="width:${estWidth}px">
          <img src="${p.src}" alt="${p.caption}" loading="eager" decoding="async" style="width:100%;height:100%;object-fit:cover;object-position:${p.focal}" />
        </div>
        <figcaption class="filmstrip-item__meta">
          <span class="filmstrip-item__num">${String(idx + 1).padStart(2, "0")}</span>
          <span>${p.seriesLabel} · ${p.caption}</span>
        </figcaption>
      `;
      fig.addEventListener("click", () => openLightbox(p.id, list));
      filmstripTrack.appendChild(fig);
    });

    filmstripTrack.scrollLeft = 0;
    updateFilmstripProgress(list.length);
  }

  function updateFilmstripProgress(total = currentLightboxList.length) {
    const maxScroll = filmstripTrack.scrollWidth - filmstripTrack.clientWidth;
    const ratio = maxScroll > 0 ? filmstripTrack.scrollLeft / maxScroll : 0;
    const current = Math.min(total, Math.max(1, Math.round(ratio * (total - 1)) + 1));
    filmstripCounter.textContent = `${String(current).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    filmstripProgressBar.style.width = `${Math.max(12, Math.round(((ratio * (total - 1) + 1) / total) * 100))}%`;
  }

  filmstripTrack.addEventListener("scroll", () => updateFilmstripProgress(), { passive: true });

  $$("#galleryTabs .filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$("#galleryTabs .filter-tab").forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      renderFilmstrip(tab.dataset.series);
    });
  });

  renderFilmstrip("all");

  /* ---------- 4. 渲染爱情故事 ---------- */
  const storyList = $("#storyList");
  CFG.stories.forEach((s) => {
    const p = photoMap.get(s.photo);
    const article = document.createElement("article");
    article.className = "story-item reveal";
    article.innerHTML = `
      <div class="story-item__header">
        <span class="story-item__idx">${s.index}</span>
        <div class="story-item__tag">
          <span class="story-item__zh">${s.chapter}</span>
          <span class="story-item__en">${s.en}</span>
        </div>
      </div>
      <h3 class="story-item__title">${s.title}</h3>
      <p class="story-item__text">${s.text}</p>
      ${
        p
          ? `<figure class="photo-card" data-photo-id="${p.id}">
              <div class="photo-frame" style="aspect-ratio:${p.w} / ${p.h}">
                <img src="${p.src}" alt="${p.caption}" loading="lazy" decoding="async" style="object-position:${p.focal}" />
              </div>
              <figcaption class="photo-caption">
                <span>STORY ${s.index}</span>
                <span>${p.caption}</span>
              </figcaption>
            </figure>`
          : ""
      }
    `;
    storyList.appendChild(article);
  });

  /* ---------- 5. 渲染婚礼流程时间轴 ---------- */
  const scheduleList = $("#scheduleList");
  CFG.schedule.forEach((item) => {
    const li = document.createElement("li");
    li.className = "timeline__item reveal";
    li.innerHTML = `
      <span class="timeline__dot" aria-hidden="true"></span>
      <div class="timeline__head">
        <span class="timeline__time">${item.time}</span>
        <h3 class="timeline__title">${item.title}</h3>
      </div>
      <p class="timeline__en">${item.en}</p>
      <p class="timeline__desc">${item.desc}</p>
    `;
    scheduleList.appendChild(li);
  });

  /* ---------- 6. 所有静态画页点击进入高清灯箱 ---------- */
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".photo-card[data-photo-id]");
    if (!card) return;
    openLightbox(card.dataset.photoId, CFG.photos);
  });

  /* ---------- 7. 全屏高清灯箱画廊 ---------- */
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxCounter = $("#lightboxCounter");
  const lightboxSeries = $("#lightboxSeries");
  const lightboxCaption = $("#lightboxCaption");
  let lbList = CFG.photos;
  let lbIndex = 0;

  function renderLightboxImage() {
    const item = lbList[lbIndex];
    if (!item) return;
    lightboxImg.classList.add("is-switching");
    setTimeout(() => {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.caption;
      lightboxCounter.textContent = `${String(lbIndex + 1).padStart(2, "0")} / ${String(lbList.length).padStart(2, "0")}`;
      lightboxSeries.textContent = item.seriesLabel;
      lightboxCaption.textContent = item.caption;
      lightboxImg.onload = () => lightboxImg.classList.remove("is-switching");
      if (lightboxImg.complete) lightboxImg.classList.remove("is-switching");
    }, 110);
  }

  function openLightbox(photoId, list = CFG.photos) {
    lbList = list;
    const found = list.findIndex((p) => p.id === photoId);
    lbIndex = found >= 0 ? found : 0;
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-modal-open");
    renderLightboxImage();
    requestAnimationFrame(() => lightbox.classList.add("is-open"));
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-modal-open");
    setTimeout(() => {
      lightbox.hidden = true;
    }, 280);
  }

  function stepLightbox(delta) {
    lbIndex = (lbIndex + delta + lbList.length) % lbList.length;
    renderLightboxImage();
  }

  $("#lightboxClose").addEventListener("click", closeLightbox);
  $("#lightboxPrev").addEventListener("click", () => stepLightbox(-1));
  $("#lightboxNext").addEventListener("click", () => stepLightbox(1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target === $("#lightboxStage")) closeLightbox();
  });

  // 左右滑动切换大图
  let lbStartX = 0;
  $("#lightboxStage").addEventListener(
    "touchstart",
    (e) => {
      lbStartX = e.touches[0].clientX;
    },
    { passive: true }
  );
  $("#lightboxStage").addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - lbStartX;
      if (Math.abs(dx) > 48) stepLightbox(dx < 0 ? 1 : -1);
    },
    { passive: true }
  );

  // 键盘操作支持
  document.addEventListener("keydown", (e) => {
    if (!lightbox.hidden) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    } else if (!$("#mapSheet").hidden && e.key === "Escape") {
      closeMapSheet();
    }
  });

  /* ---------- 8. 滚动显影、进度条、导航明暗反转 & 时间轴绘制 ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  $$(".reveal").forEach((el) => revealObserver.observe(el));

  const progressBar = $("#progressBar");
  const chapterIndicator = $("#chapterIndicator");
  const timeline = $("#timeline");
  const timelineFill = $("#timelineFill");
  const secDetails = $("#secDetails");
  const chapterSections = $$("[data-chapter]");

  function onScroll() {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
    progressBar.style.width = `${progress}%`;

    // 若用户直接滚出封面，自动解锁顶部导航
    if (!hasOpened && scrollTop > 120) {
      hasOpened = true;
      document.body.classList.remove("is-cover-locked");
      floatingNav.classList.add("is-visible");
    }

    // 导航明暗自适应（进入深色东方篇章或尾页时切换为暗色玻璃栏）
    const navH = 60;
    const inDarkDetails =
      secDetails.getBoundingClientRect().top <= navH &&
      secDetails.getBoundingClientRect().bottom > navH;
    const finaleRect = $("#secFinale").getBoundingClientRect();
    const inFinale = finaleRect.top <= navH;
    floatingNav.classList.toggle("is-dark", inDarkDetails || inFinale);

    // 当前章节指示
    for (let i = chapterSections.length - 1; i >= 0; i--) {
      const rect = chapterSections[i].getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.42) {
        chapterIndicator.textContent = chapterSections[i].dataset.chapter;
        break;
      }
    }

    // 婚礼流程时间轴金线随滚动渐绘
    if (timeline && timelineFill) {
      const tRect = timeline.getBoundingClientRect();
      const start = window.innerHeight * 0.78;
      const ratio = Math.max(0, Math.min(1, (start - tRect.top) / (tRect.height + 60)));
      timelineFill.style.height = `${ratio * 100}%`;
    }
  }

  let rafPending = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(() => {
          onScroll();
          rafPending = false;
        });
      }
    },
    { passive: true }
  );
  onScroll();

  /* ---------- 9. 实时婚礼倒计时 ---------- */
  const targetMs = new Date(CFG.targetISO).getTime();
  function updateCountdown() {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      $("#countdownGrid").hidden = true;
      $("#countdownLabel").textContent = "HAPPILY EVER AFTER";
      $("#countdownDone").hidden = false;
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    $("#cdDays").textContent = String(days).padStart(2, "0");
    $("#cdHours").textContent = String(hours).padStart(2, "0");
    $("#cdMinutes").textContent = String(minutes).padStart(2, "0");
    $("#cdSeconds").textContent = String(seconds).padStart(2, "0");
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------- 10. 地图导航、复制地址与添加日历 (.ics) ---------- */
  const mapQueryEnc = encodeURIComponent(CFG.venue.mapQuery);
  const venueNameEnc = encodeURIComponent(CFG.venue.name);
  $("#amapLink").href = `https://uri.amap.com/search?keyword=${mapQueryEnc}&city=安庆`;
  $("#baiduLink").href = `https://api.map.baidu.com/geocoder?address=${mapQueryEnc}&output=html&src=webapp.wedding`;
  $("#appleLink").href = `https://maps.apple.com/?q=${mapQueryEnc}`;

  const mapSheet = $("#mapSheet");
  function openMapSheet() {
    mapSheet.hidden = false;
    mapSheet.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-modal-open");
    requestAnimationFrame(() => mapSheet.classList.add("is-open"));
  }
  function closeMapSheet() {
    mapSheet.classList.remove("is-open");
    mapSheet.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-modal-open");
    setTimeout(() => (mapSheet.hidden = true), 300);
  }

  $("#openMapSheetBtn").addEventListener("click", openMapSheet);
  $("#mapSheetClose").addEventListener("click", closeMapSheet);
  mapSheet.addEventListener("click", (e) => {
    if (e.target === mapSheet) closeMapSheet();
  });

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(successMsg);
      } catch (__) {
        showToast("请长按手动复制：" + text);
      }
      document.body.removeChild(ta);
    }
  }

  $("#copyAddressBtn").addEventListener("click", () => {
    copyText(CFG.venue.fullName + "（" + CFG.venue.address + "）", "酒店地址已复制");
  });

  $("#addCalendarBtn").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//WenCai XinYi Wedding//CN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `DTSTART;TZID=Asia/Shanghai:${CFG.calendarStart}`,
      `DTEND;TZID=Asia/Shanghai:${CFG.calendarEnd}`,
      `SUMMARY:${CFG.groom.name} & ${CFG.bride.name} 婚礼午宴`,
      `LOCATION:${CFG.venue.fullName}（${CFG.venue.address}）`,
      `DESCRIPTION:诚邀您出席${CFG.groom.name}与${CFG.bride.name}的婚礼午宴，期待在望江与您温暖相聚。`,
      "STATUS:CONFIRMED",
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      `DESCRIPTION:明日午宴：${CFG.groom.name} & ${CFG.bride.name} 婚礼`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "常文才与刘馨怡婚礼-20270101.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("已生成日历提醒文件");
  });

  /* ---------- 11. 宾客回执 & 寄语墙 ---------- */
  const rsvpForm = $("#rsvpForm");
  const rsvpSuccess = $("#rsvpSuccess");
  const rsvpError = $("#rsvpError");
  const countInput = $("#guestCount");
  const countDisplay = $("#countDisplay");
  const countField = $("#guestCountField");
  const wishesList = $("#wishesList");
  const wishesCount = $("#wishesCount");

  if (CFG.rsvpWebhookUrl) {
    $("#rsvpStorageNote").textContent = "* 您的回执与祝福将实时送达新人。";
  }

  function loadWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_WISHES) || "[]");
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (_) {}
    return [...CFG.seedWishes];
  }

  function saveWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY_WISHES, JSON.stringify(list));
    } catch (_) {}
  }

  function renderWishes() {
    const list = loadWishes();
    wishesCount.textContent = `${String(list.length).padStart(2, "0")} 条`;
    wishesList.innerHTML = "";
    list.forEach((w) => {
      const div = document.createElement("div");
      div.className = `wish-item ${w.status === "attend" ? "wish-item--attend" : ""}`;
      const statusText =
        w.status === "host"
          ? w.time || "致宾客"
          : w.status === "attend"
          ? `欣然赴约 · ${w.count || 1} 位`
          : "遥致祝福";
      const safeName = escapeHtml(w.name);
      const safeMsg = escapeHtml(w.message || "祝百年好合，永结同心。");
      div.innerHTML = `
        <div class="wish-item__head">
          <span class="wish-item__name">${safeName}</span>
          <span class="wish-item__tag">${statusText}</span>
        </div>
        <p class="wish-item__msg">${safeMsg}</p>
      `;
      wishesList.appendChild(div);
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // 分段单选交互
  $$('input[name="attendance"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      $$(".segmented__item").forEach((lbl) => {
        lbl.classList.toggle("is-selected", lbl.querySelector("input").checked);
      });
      countField.hidden = radio.value === "decline" && radio.checked;
    });
  });

  // 人数步进器
  function setGuestCount(n) {
    const val = Math.max(1, Math.min(8, n));
    countInput.value = val;
    countDisplay.textContent = `${val} 位`;
  }
  $("#countDec").addEventListener("click", () => setGuestCount(Number(countInput.value) - 1));
  $("#countInc").addEventListener("click", () => setGuestCount(Number(countInput.value) + 1));

  function showSuccessCard(data) {
    rsvpForm.hidden = true;
    rsvpSuccess.hidden = false;
    $("#rsvpSuccessTitle").textContent = `谢谢您，${data.name}`;
    $("#rsvpSuccessDesc").innerHTML =
      data.attendance === "attend"
        ? `我们已记录您 <strong>${data.count} 位</strong> 宾客的出席回执。<br />2027.01.01 午宴，期待在望江开元名庭大酒店相见。`
        : "虽不能亲临现场，但您的祝福我们已珍藏于心。<br />愿彼此安康顺遂，来日再聚。";
  }

  rsvpForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    rsvpError.hidden = true;

    const name = $("#guestName").value.trim();
    const phone = $("#guestPhone").value.trim();
    const attendance = $('input[name="attendance"]:checked').value;
    const count = attendance === "attend" ? Number(countInput.value) : 0;
    const message = $("#guestMessage").value.trim();

    if (!name) {
      rsvpError.textContent = "请先填写您的姓名或称呼。";
      rsvpError.hidden = false;
      $("#guestName").focus();
      return;
    }

    const payload = {
      name,
      phone,
      attendance,
      count,
      message,
      submittedAt: new Date().toISOString(),
    };

    const btn = $("#rsvpSubmitBtn");
    btn.disabled = true;

    if (CFG.rsvpWebhookUrl) {
      try {
        const res = await fetch(CFG.rsvpWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Network error");
      } catch (_) {
        showToast("已保存在本设备，网络接口暂未连通");
      }
    }

    // 写入本地回执与寄语墙
    try {
      localStorage.setItem(STORAGE_KEY_RSVP, JSON.stringify(payload));
    } catch (_) {}

    const list = loadWishes();
    list.unshift({
      name,
      status: attendance,
      count,
      message: message || (attendance === "attend" ? "期待 2027.01.01 欢聚共饮！" : "遥祝新婚快乐，白首不相离。"),
      time: "刚刚",
    });
    saveWishes(list);
    renderWishes();

    btn.disabled = false;
    showSuccessCard(payload);
    showToast("回执已收到，谢谢祝福");
  });

  $("#rsvpEditBtn").addEventListener("click", () => {
    rsvpSuccess.hidden = true;
    rsvpForm.hidden = false;
  });

  renderWishes();

  /* ---------- 12. 分享请柬 ---------- */
  $("#shareInviteBtn").addEventListener("click", async () => {
    const shareData = {
      title: `${CFG.groom.name} & ${CFG.bride.name} · 婚礼邀请函`,
      text: `${CFG.dateFull} ${CFG.timePeriod} · ${CFG.venue.fullName}，诚邀您的光临`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    copyText(window.location.href, "请柬链接已复制，可直接发送给亲友");
  });
})();
