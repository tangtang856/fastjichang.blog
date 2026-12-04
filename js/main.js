(function () {
  "use strict";

  var menuToggle = document.getElementById("menu-toggle");
  var siteNav = document.getElementById("site-nav");
  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", function () {
      var expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      siteNav.classList.toggle("is-open", !expanded);
    });
  }

  var basePrefix = document.body.getAttribute("data-base-prefix") || "";
  var searchModal = document.getElementById("search-modal");
  var searchOpenBtn = document.getElementById("search-open-btn");
  var searchCloseBtn = document.getElementById("search-close-btn");
  var searchInput = document.getElementById("search-input");
  var searchResults = document.getElementById("search-results");

  function renderSearch(query) {
    if (!searchResults) return;
    var index = window.FASTJICHANG_SEARCH_INDEX || [];
    var q = (query || "").trim().toLowerCase();
    var matched = index.filter(function (item) {
      if (!q) return true;
      return (
        item.title.toLowerCase().indexOf(q) !== -1 ||
        item.desc.toLowerCase().indexOf(q) !== -1 ||
        item.category.toLowerCase().indexOf(q) !== -1
      );
    });

    if (matched.length === 0) {
      searchResults.innerHTML =
        '<p style="padding: 1rem; color: #64748b; margin: 0;">未找到匹配的页面，请尝试“机场推荐”、“性价比”、“WireGuard”或“教程”等关键词。</p>';
      return;
    }

    searchResults.innerHTML = matched
      .slice(0, 12)
      .map(function (item) {
        return (
          '<a class="search-result-item" href="' +
          basePrefix +
          item.url +
          '">' +
          '<span class="search-result-title">[' +
          item.category +
          "] " +
          item.title +
          "</span>" +
          '<span class="search-result-desc">' +
          item.desc +
          "</span></a>"
        );
      })
      .join("");
  }

  function openSearch() {
    if (!searchModal) return;
    searchModal.classList.add("is-open");
    renderSearch(searchInput ? searchInput.value : "");
    if (searchInput) searchInput.focus();
  }

  function closeSearch() {
    if (!searchModal) return;
    searchModal.classList.remove("is-open");
  }

  if (searchOpenBtn) {
    searchOpenBtn.addEventListener("click", openSearch);
  }
  if (searchCloseBtn) {
    searchCloseBtn.addEventListener("click", closeSearch);
  }
  if (searchModal) {
    searchModal.addEventListener("click", function (e) {
      if (e.target === searchModal) closeSearch();
    });
  }
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      renderSearch(searchInput.value);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeSearch();
      closeContact();
    }
  });

  // Contact Us modal & clipboard copy
  var contactModal = document.getElementById("contact-modal");
  var contactOpenBtn = document.getElementById("contact-open-btn");
  var contactCloseBtn = document.getElementById("contact-close-btn");

  function openContact() {
    if (!contactModal) return;
    closeSearch();
    contactModal.classList.add("is-open");
  }

  function closeContact() {
    if (!contactModal) return;
    contactModal.classList.remove("is-open");
  }

  if (contactOpenBtn) {
    contactOpenBtn.addEventListener("click", openContact);
  }
  if (contactCloseBtn) {
    contactCloseBtn.addEventListener("click", closeContact);
  }
  if (contactModal) {
    contactModal.addEventListener("click", function (e) {
      if (e.target === contactModal) closeContact();
    });
  }

  function copyText(text, btn) {
    function markDone() {
      var orig = btn.getAttribute("data-orig-label") || btn.textContent;
      btn.setAttribute("data-orig-label", orig);
      btn.textContent = "已复制 ✓";
      btn.classList.add("is-copied");
      setTimeout(function () {
        btn.textContent = orig;
        btn.classList.remove("is-copied");
      }, 1800);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markDone).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        markDone();
      } catch (err) {}
      document.body.removeChild(ta);
    }
  }

  var copyButtons = document.querySelectorAll(".contact-copy-btn");
  for (var i = 0; i < copyButtons.length; i++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.getAttribute("data-copy");
        if (text) copyText(text, btn);
      });
    })(copyButtons[i]);
  }

  // Back-to-top button for long browsing sessions
  var topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.className = "back-to-top";
  topBtn.setAttribute("aria-label", "返回顶部");
  topBtn.textContent = "↑ 返回顶部";
  document.body.appendChild(topBtn);

  window.addEventListener(
    "scroll",
    function () {
      topBtn.classList.toggle("is-visible", window.scrollY > 420);
    },
    { passive: true }
  );

  topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
})();
