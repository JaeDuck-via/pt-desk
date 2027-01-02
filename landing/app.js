(() => {
  const siteHeader = document.getElementById("siteHeader");
  const trainerSection = document.getElementById("trainer");

  // 1. Sticky Header Dark Mode Transition over #trainer
  if (siteHeader && trainerSection && "IntersectionObserver" in window) {
    const headerObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          siteHeader.classList.toggle("is-dark", entry.isIntersecting);
        });
      },
      { rootMargin: "-60px 0px -85% 0px", threshold: 0 }
    );
    headerObserver.observe(trainerSection);
  }

  // 2. Scroll Reveal Observer
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 3. Subtle Hero Parallax
  const parallaxCards = document.querySelectorAll("[data-parallax]");
  if (parallaxCards.length && window.innerWidth > 900) {
    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        if (y > 900) return;
        parallaxCards.forEach((card) => {
          const speed = parseFloat(card.dataset.parallax || "0");
          const base = card.classList.contains("fc-meal")
            ? 18
            : card.classList.contains("fc-inbody")
            ? -10
            : 0;
          card.style.transform = `translateY(${base + y * speed}px)`;
        });
      },
      { passive: true }
    );
  }

  // 4. Member Story ①: Coaching Tone Toggle + Interactive Homework Checklist
  const toneBtns = document.querySelectorAll(".tone-btn");
  const toneToastText = document.getElementById("toneToastText");
  const TONE_COPY = {
    tight: "“탄·단·지 체크 완료 · 다음 끼니 단백질만 +10g 채워봐요!”",
    cheer: "“잘 챙겨 드셨네요! 이 리듬 그대로 이어가요 👍”",
    autonomous: "“기록 완료 · 궁금한 점 있을 때 편하게 물어보세요.”",
  };
  toneBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      toneBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const tone = btn.dataset.tone;
      if (toneToastText && TONE_COPY[tone]) {
        toneToastText.textContent = TONE_COPY[tone];
      }
    });
  });

  const hwItems = document.querySelectorAll(".hw-item");
  const hwCount = document.getElementById("hwCount");
  function updateHwCount() {
    const done = document.querySelectorAll(".hw-item.checked").length;
    if (hwCount) hwCount.textContent = `${done} / ${hwItems.length}`;
  }
  hwItems.forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.toggle("checked");
      const circle = btn.querySelector(".hw-circle");
      if (circle) {
        circle.textContent = btn.classList.contains("checked") ? "✓" : "";
      }
      updateHwCount();
    });
  });

  // 5. Member Story ②: Animated Session Counter (0 -> 12) + Proposal Button
  const counterEl = document.getElementById("sessionCounter");
  if (counterEl && "IntersectionObserver" in window) {
    const target = parseInt(counterEl.dataset.target || "12", 10);
    let animated = false;
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || animated) return;
          animated = true;
          const start = performance.now();
          const duration = 850;
          function tick(now) {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            counterEl.textContent = String(Math.round(eased * target));
            if (t < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 }
    );
    countObserver.observe(counterEl);
  }

  const proposeBtn = document.getElementById("proposeBtn");
  if (proposeBtn) {
    let proposed = false;
    proposeBtn.addEventListener("click", () => {
      proposed = !proposed;
      proposeBtn.classList.toggle("is-done", proposed);
      proposeBtn.textContent = proposed
        ? "제안 완료 · 코치 확인 중"
        : "19:00 시간 제안하기";
    });
  }

  // 6. Member Story ③: Interactive InBody Chart (stroke-dashoffset draw)
  const METRICS = {
    weight: {
      label: "1차 → 4차 체중 변화",
      delta: "-2.4 kg",
      values: ["58.6", "57.9", "57.1", "56.2"],
      ys: [36, 60, 88, 118],
    },
    muscle: {
      label: "1차 → 4차 골격근량 변화",
      delta: "+0.8 kg",
      values: ["22.1", "22.4", "22.6", "22.9"],
      ys: [112, 84, 62, 36],
    },
    fat: {
      label: "1차 → 4차 체지방률 변화",
      delta: "-3.6 %",
      values: ["28.4", "27.2", "26.0", "24.8"],
      ys: [34, 62, 90, 118],
    },
  };

  const xs = [36, 126, 216, 304];
  const chartPath = document.getElementById("chartPath");
  const chartPoints = document.getElementById("chartPoints");
  const inbodyLabel = document.getElementById("inbodyLabel");
  const inbodyDelta = document.getElementById("inbodyDelta");
  const metricBtns = document.querySelectorAll(".mt-btn");

  function drawChart(key, animate = true) {
    const m = METRICS[key];
    if (!m || !chartPath || !chartPoints) return;

    inbodyLabel.textContent = m.label;
    inbodyDelta.textContent = m.delta;

    const d = m.ys.map((y, i) => `${i === 0 ? "M" : "L"}${xs[i]},${y}`).join(" ");
    chartPath.setAttribute("d", d);

    if (animate && typeof chartPath.getTotalLength === "function") {
      const len = chartPath.getTotalLength();
      chartPath.style.transition = "none";
      chartPath.style.strokeDasharray = `${len}`;
      chartPath.style.strokeDashoffset = `${len}`;
      requestAnimationFrame(() => {
        chartPath.style.transition = "stroke-dashoffset 680ms cubic-bezier(0.22, 1, 0.36, 1)";
        chartPath.style.strokeDashoffset = "0";
      });
    }

    chartPoints.innerHTML = m.ys
      .map(
        (y, i) => `
          <circle class="chart-dot" cx="${xs[i]}" cy="${y}" r="5"></circle>
          <text class="chart-val num" x="${xs[i]}" y="${y - 12}">${m.values[i]}</text>
        `
      )
      .join("");
  }

  metricBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      metricBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      drawChart(btn.dataset.metric, true);
    });
  });

  const inbodyDemo = document.getElementById("inbodyDemo");
  if (inbodyDemo && "IntersectionObserver" in window) {
    let drawn = false;
    const chartObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || drawn) return;
          drawn = true;
          drawChart("weight", true);
        });
      },
      { threshold: 0.3 }
    );
    chartObserver.observe(inbodyDemo);
  } else {
    drawChart("weight", false);
  }

  // 7. Trainer Interactive Dark Cards
  const copyBtn = document.getElementById("copyInviteBtn");
  const copyHint = document.getElementById("copyHint");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("PTD-4829");
      } catch (_) {}
      copyBtn.classList.add("is-done");
      copyBtn.textContent = "복사됨 ✓";
      if (copyHint) copyHint.textContent = "초대 코드가 클립보드에 복사되었어요";
      setTimeout(() => {
        copyBtn.classList.remove("is-done");
        copyBtn.textContent = "복사";
      }, 2200);
    });
  }

  const reviewBtn = document.getElementById("reviewBtn");
  const reviewBadge = document.getElementById("reviewBadge");
  if (reviewBtn && reviewBadge) {
    let checked = false;
    reviewBtn.addEventListener("click", () => {
      checked = !checked;
      reviewBtn.classList.toggle("is-done", checked);
      reviewBtn.textContent = checked ? "👍 잘했어요 · 확인 완료" : "🌿 괜찮아요, 내일 다시!";
      reviewBadge.classList.toggle("is-done", checked);
      reviewBadge.textContent = checked ? "미확인 0" : "미확인 1";
    });
  }

  const checkinBtn = document.getElementById("checkinBtn");
  const memberCount = document.getElementById("memberCount");
  const memberStatus = document.getElementById("memberStatus");
  const workoutSummaryTag = document.getElementById("workoutSummaryTag");
  if (checkinBtn && memberCount && memberStatus) {
    let remaining = 4;
    checkinBtn.addEventListener("click", () => {
      if (remaining <= 0) {
        remaining = 4;
        checkinBtn.textContent = "출석 -1회";
        memberCount.textContent = "4회";
        memberCount.classList.remove("is-warn");
        memberStatus.textContent = "정상 이용 중";
        memberStatus.classList.remove("is-warn");
        if (workoutSummaryTag) workoutSummaryTag.textContent = "하체 · 스쿼트 5세트";
        return;
      }
      remaining -= 1;
      memberCount.textContent = `${remaining}회`;
      if (workoutSummaryTag) workoutSummaryTag.textContent = "요약 전송됨 · 하체 5세트";
      if (remaining <= 3) {
        memberCount.classList.add("is-warn");
        memberStatus.textContent = "재등록 임박";
        memberStatus.classList.add("is-warn");
      }
      checkinBtn.textContent = remaining === 0 ? "다시 체험하기" : "출석 -1회";
    });
  }
})();
