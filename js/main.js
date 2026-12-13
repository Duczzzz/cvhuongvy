/* ==========================================================================
   HỒ THỊ HƯƠNG VỸ — INTERACTIVE PORTFOLIO & RECRUITER UX
   ========================================================================== */

(function () {
  "use strict";

  var THEME_KEY = "huongvy_blue_theme";
  var VALID_THEMES = { sapphire: true, ocean: true, celestial: true };
  var toastTimer = null;

  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 3200);
  }

  /* 1. Blue Ambience Theme Switcher */
  function applyTheme(theme, persist) {
    if (!VALID_THEMES[theme]) theme = "sapphire";
    document.documentElement.setAttribute("data-theme", theme);

    var themeBtns = document.querySelectorAll(".theme-btn[data-theme-value]");
    for (var i = 0; i < themeBtns.length; i++) {
      var btn = themeBtns[i];
      var active = btn.getAttribute("data-theme-value") === theme;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    }

    if (window.LuminousBG && typeof window.LuminousBG.setTheme === "function") {
      window.LuminousBG.setTheme(theme);
    }

    if (persist) {
      try {
        window.localStorage.setItem(THEME_KEY, theme);
      } catch (err) {
        /* Safe ignore when storage is unavailable */
      }
    }
  }

  function initThemeSwitcher() {
    var savedTheme = "sapphire";
    try {
      var stored = window.localStorage.getItem(THEME_KEY);
      if (stored && VALID_THEMES[stored]) savedTheme = stored;
    } catch (err) {
      savedTheme = "sapphire";
    }
    applyTheme(savedTheme, false);

    var buttons = document.querySelectorAll(".theme-btn[data-theme-value]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function () {
        var next = this.getAttribute("data-theme-value");
        applyTheme(next, true);
        var labelMap = {
          sapphire: "Sắc xanh Sapphire Hoàng Gia",
          ocean: "Sắc xanh Đại Dương Pha Lê",
          celestial: "Sắc xanh Ngân Hà Lung Linh",
        };
        showToast("Đã chuyển sang: " + (labelMap[next] || next));
      });
    }
  }

  /* 2. Scroll Progress & Active Nav Tracking */
  function initScrollTracking() {
    var progressBar = document.getElementById("scroll-progress");

    function updateProgress() {
      if (!progressBar) return;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
      progressBar.style.width = Math.min(100, Math.max(0, ratio)).toFixed(2) + "%";
    }

    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    var sections = document.querySelectorAll("main section[id]");
    var navLinks = document.querySelectorAll(".main-nav .nav-link");
    if ("IntersectionObserver" in window && sections.length && navLinks.length) {
      var navObserver = new IntersectionObserver(
        function (entries) {
          for (var i = 0; i < entries.length; i++) {
            var entry = entries[i];
            if (!entry.isIntersecting) continue;
            var id = "#" + entry.target.id;
            for (var j = 0; j < navLinks.length; j++) {
              navLinks[j].classList.toggle("is-active", navLinks[j].getAttribute("href") === id);
            }
          }
        },
        { rootMargin: "-38% 0px -50% 0px", threshold: 0.02 }
      );

      for (var s = 0; s < sections.length; s++) {
        navObserver.observe(sections[s]);
      }
    }
  }

  /* 3. Staggered Scroll Reveals */
  function initScrollReveals() {
    var revealEls = document.querySelectorAll(".reveal");
    if (!revealEls.length) return;

    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < revealEls.length; i++) {
        revealEls[i].classList.add("is-visible");
      }
      return;
    }

    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          if (!entry.isIntersecting) continue;
          var delay = parseInt(entry.target.getAttribute("data-delay") || "0", 10);
          entry.target.style.transitionDelay = delay + "ms";
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.06 }
    );

    for (var j = 0; j < revealEls.length; j++) {
      revealObserver.observe(revealEls[j]);
    }
  }

  /* 4. Cursor-Tracking Specular Glass Highlight */
  function initGlassSpecular() {
    var cards = document.querySelectorAll(".glass-card");
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        card.addEventListener(
          "pointermove",
          function (e) {
            if (e.pointerType === "touch") return;
            var rect = card.getBoundingClientRect();
            card.style.setProperty("--mx", e.clientX - rect.left + "px");
            card.style.setProperty("--my", e.clientY - rect.top + "px");
          },
          { passive: true }
        );
      })(cards[i]);
    }
  }

  /* 5. Subtle 3D Tilt on Portrait Stage */
  function initPortraitTilt() {
    var stage = document.getElementById("portrait-stage");
    if (!stage) return;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    stage.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch" || window.innerWidth < 940) return;
      var rect = stage.getBoundingClientRect();
      var xRatio = (e.clientX - rect.left) / rect.width - 0.5;
      var yRatio = (e.clientY - rect.top) / rect.height - 0.5;
      var rotY = xRatio * 9;
      var rotX = -yRatio * 8;
      stage.style.transform = "perspective(950px) rotateX(" + rotX.toFixed(2) + "deg) rotateY(" + rotY.toFixed(2) + "deg)";
    });

    stage.addEventListener("pointerleave", function () {
      stage.style.transform = "";
    });
  }

  /* 6. Experience Timeline Filtering */
  function initExperienceFilter() {
    var filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
    var items = document.querySelectorAll("#experience-timeline .timeline-item");
    if (!filterBtns.length || !items.length) return;

    for (var i = 0; i < filterBtns.length; i++) {
      filterBtns[i].addEventListener("click", function () {
        var filter = this.getAttribute("data-filter");
        for (var b = 0; b < filterBtns.length; b++) {
          filterBtns[b].classList.toggle("is-active", filterBtns[b] === this);
        }

        for (var j = 0; j < items.length; j++) {
          var tags = (items[j].getAttribute("data-tags") || "").split(/\s+/);
          var match = filter === "all" || tags.indexOf(filter) !== -1;
          items[j].classList.toggle("is-hidden", !match);
          if (match) {
            items[j].classList.add("is-visible");
          }
        }
      });
    }
  }

  /* 7. Clipboard Helper & Copy Buttons */
  function copyText(text, successMsg) {
    function fallbackCopy() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(ta);
      showToast(ok ? successMsg : "Không thể tự động sao chép, vui lòng sao chép thủ công.");
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(successMsg);
        },
        fallbackCopy
      );
    } else {
      fallbackCopy();
    }
  }

  function initCopyButtons() {
    var copyBtns = document.querySelectorAll(".copy-btn[data-copy]");
    for (var i = 0; i < copyBtns.length; i++) {
      copyBtns[i].addEventListener("click", function () {
        var val = this.getAttribute("data-copy");
        var label = this.getAttribute("data-label") || "thông tin";
        copyText(val, "Đã sao chép " + label + ": " + val);
      });
    }

    var printBtn = document.getElementById("print-cv-btn");
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }
  }

  /* 8. Recruiter Quick Interview Invitation Builder */
  function initInterviewBuilder() {
    var form = document.getElementById("interview-form");
    var copyInviteBtn = document.getElementById("copy-invite-btn");
    if (!form) return;

    function buildInvitation() {
      var company = (document.getElementById("company-input").value || "").trim() || "Quý Công ty / Nha khoa";
      var schedule = (document.getElementById("schedule-input").value || "").trim() || "theo thời gian thuận tiện";
      var note = (document.getElementById("note-input").value || "").trim();

      var subject = "[" + company + "] Thư mời phỏng vấn - Vị trí Nhân viên Chăm sóc Khách hàng";
      var bodyLines = [
        "Chào Hồ Thị Hương Vỹ,",
        "",
        "Chúng tôi đến từ " + company + " đã xem qua hồ sơ ứng tuyển vị trí Nhân viên Chăm sóc khách hàng của bạn.",
        "Trân trọng mời bạn tham gia buổi trao đổi phỏng vấn dự kiến vào: " + schedule + ".",
      ];
      if (note) {
        bodyLines.push("", "Thông tin thêm: " + note);
      }
      bodyLines.push(
        "",
        "Vui lòng phản hồi email này hoặc liên hệ lại để xác nhận lịch hẹn.",
        "Trân trọng,",
        company
      );

      return {
        subject: subject,
        body: bodyLines.join("\n"),
      };
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var invite = buildInvitation();
      var mailtoUrl =
        "mailto:xoaixoai2012@gmail.com?subject=" +
        encodeURIComponent(invite.subject) +
        "&body=" +
        encodeURIComponent(invite.body);
      window.location.href = mailtoUrl;
      showToast("Đang mở ứng dụng Email với nội dung thư mời sẵn...");
    });

    if (copyInviteBtn) {
      copyInviteBtn.addEventListener("click", function () {
        var invite = buildInvitation();
        var fullText = "Tiêu đề: " + invite.subject + "\n\n" + invite.body;
        copyText(fullText, "Đã sao chép mẫu thư mời phỏng vấn vào bộ nhớ tạm.");
      });
    }
  }

  /* 9. Mobile Drawer Menu */
  function initMobileMenu() {
    var toggle = document.getElementById("menu-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      drawer.hidden = !open;
    }

    toggle.addEventListener("click", function () {
      var isExpanded = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isExpanded);
    });

    var links = drawer.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener("click", function () {
        setOpen(false);
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* Initialize Everything */
  initThemeSwitcher();
  initScrollTracking();
  initScrollReveals();
  initGlassSpecular();
  initPortraitTilt();
  initExperienceFilter();
  initCopyButtons();
  initInterviewBuilder();
  initMobileMenu();
})();
