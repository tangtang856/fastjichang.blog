(function () {
  "use strict";

  var matcherMap = {
    under10: [
      { name: "#1 微风网络", slug: "breezenet", meta: "¥8/月 (200GB 纯月付)" },
      { name: "#3 飞猫云", slug: "feimaoyun", meta: "¥7/月起 (年付折算)" },
      { name: "#7 萤火虫", slug: "firefly", meta: "¥8/月起 (年付折算)" },
      { name: "#10 飞V", slug: "feiv", meta: "¥4.9/月 (100GB)" }
    ],
    iplc: [
      { name: "#1 微风网络", slug: "breezenet", meta: "IEPL/IPLC · ¥8/月起" },
      { name: "#4 无忧", slug: "wuyou", meta: "IPLC · ¥19/月起" },
      { name: "#6 闪跃 FlashLeap", slug: "flashleap", meta: "IPLC纯专线 · HK 960Mbps" },
      { name: "#9 隐形人", slug: "yinxingren", meta: "IEPL纯专线 · HK 991Mbps" }
    ],
    multi8: [
      { name: "#9 隐形人", slug: "yinxingren", meta: "5–8 台设备 · Hysteria2" },
      { name: "#12 浪网 WaveNet", slug: "wavenet", meta: "5–8 台设备 · HK 995Mbps" },
      { name: "#1 微风网络", slug: "breezenet", meta: "进阶版 6 台设备 · 500GB" }
    ],
    backup: [
      { name: "#10 飞V 不限时版", slug: "feiv", meta: "¥29 / 200GB 永久不清零" },
      { name: "#1 微风网络", slug: "breezenet", meta: "¥8/月 (200GB) 低成本主力" },
      { name: "#14 全球云", slug: "quanqiuyun", meta: "¥20/月 (120GB) 中转补充" }
    ]
  };

  var pills = document.getElementById("hero-matcher-pills");
  var resBox = document.getElementById("hero-matcher-results");
  if (pills && resBox) {
    pills.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-match");
        pills.querySelectorAll("button").forEach(function (b) {
          b.className = b === btn ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
        });
        var list = matcherMap[key] || [];
        resBox.innerHTML = "";
        list.forEach(function (item) {
          var row = document.createElement("div");
          row.className = "matcher-result-item";

          var left = document.createElement("div");
          var link1 = document.createElement("a");
          link1.href = "review/" + item.slug + "/index.html";
          var strong = document.createElement("strong");
          strong.textContent = item.name;
          link1.appendChild(strong);
          left.appendChild(link1);
          left.appendChild(document.createTextNode(" · " + item.meta));

          var link2 = document.createElement("a");
          link2.href = "review/" + item.slug + "/index.html";
          link2.textContent = "查看 →";

          row.appendChild(left);
          row.appendChild(link2);
          resBox.appendChild(row);
        });
      });
    });
  }

  var masterBtns = document.querySelectorAll("#featured-master-list .master-btn");
  var detailPanes = document.querySelectorAll("#featured-detail-container .detail-pane");
  masterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var idx = btn.getAttribute("data-tab-idx");
      masterBtns.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      detailPanes.forEach(function (p) {
        p.style.display = p.getAttribute("data-panel-idx") === idx ? "block" : "none";
      });
    });
  });

  var ctrl = document.getElementById("home-table-controls");
  var tbody = document.querySelector("#home-ranking-table tbody");
  if (ctrl && tbody) {
    var rows = Array.prototype.slice.call(tbody.querySelectorAll("tr"));
    ctrl.querySelectorAll("[data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        ctrl.querySelectorAll("[data-filter]").forEach(function (b) {
          b.className = b === btn ? "btn btn-dark btn-sm" : "btn btn-secondary btn-sm";
        });
        rows.forEach(function (r) {
          if (f === "all") r.style.display = "";
          else if (f === "iplc") r.style.display = r.getAttribute("data-iplc") === "true" ? "" : "none";
          else if (f === "budget") r.style.display = r.getAttribute("data-budget") === "true" ? "" : "none";
        });
      });
    });
    ctrl.querySelectorAll("[data-sort]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var s = btn.getAttribute("data-sort");
        ctrl.querySelectorAll("[data-sort]").forEach(function (b) {
          b.className = b === btn ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
        });
        rows.sort(function (a, b) {
          if (s === "price") return Number(a.getAttribute("data-price")) - Number(b.getAttribute("data-price"));
          if (s === "speed") return Number(b.getAttribute("data-speed")) - Number(a.getAttribute("data-speed"));
          return Number(a.getAttribute("data-order")) - Number(b.getAttribute("data-order"));
        });
        rows.forEach(function (r) {
          tbody.appendChild(r);
        });
      });
    });
  }
})();
