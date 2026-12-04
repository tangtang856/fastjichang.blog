(function () {
  "use strict";

  var data = window.FASTJICHANG_AIRPORTS || [];
  var selectEl = document.getElementById("compare-add-select");
  var chipsEl = document.getElementById("compare-selected-chips");
  var resetBtn = document.getElementById("compare-reset-btn");
  var emptyStateEl = document.getElementById("compare-empty-state");
  var tableWrapEl = document.getElementById("compare-table-wrap");
  var theadEl = document.getElementById("compare-thead");
  var tbodyEl = document.getElementById("compare-tbody");

  if (!data.length || !selectEl || !theadEl || !tbodyEl) return;

  var selectedSlugs = data.slice(0, 3).map(function (item) {
    return item.slug;
  });

  function currencySym(c) {
    if (c === "EUR") return "€";
    if (c === "CNY") return "¥";
    return "$";
  }

  function formatCostPerGB(a) {
    var first = a.plans && a.plans[0];
    if (!first) return "尚未核实";
    if (first.trafficGB === null) return "不限流量";
    var basePrice = first.effectiveMonthlyPrice !== null ? first.effectiveMonthlyPrice : first.price;
    var mult = first.multiplier && first.multiplier > 0 ? first.multiplier : 1;
    var usable = first.trafficGB / mult;
    if (!usable) return "尚未核实";
    var unit = (basePrice / usable).toFixed(3);
    var suffix = first.billingCycle === "yearly" ? "（年付折算·按1x估算）" : "（按1x估算）";
    return currencySym(first.currency) + unit + "/GB " + suffix;
  }

  function formatStarting(a) {
    if (a.startingPrice === undefined || a.startingPrice === null) return "尚未核实";
    var first = a.plans && a.plans[0];
    var suffix = first && first.billingCycle === "yearly" ? "/月起（年付折算）" : "/月起";
    return currencySym(a.currency) + a.startingPrice + suffix;
  }

  function formatPlansSummary(a) {
    if (!a.plans || !a.plans.length) return "尚未核实";
    return a.plans
      .map(function (p) {
        var t =
          p.trafficGB === null
            ? "不限流量"
            : p.billingCycle === "one-time"
            ? p.trafficGB + "GB 不限时"
            : p.trafficGB + "GB/月";
        var bw = p.bandwidth ? " / " + p.bandwidth : "";
        return p.name + "：" + currencySym(p.currency) + p.price + "（" + t + bw + "）";
      })
      .join("<br>");
  }

  function refreshSelect() {
    var html = '<option value="">-- 选择要添加的服务商 --</option>';
    data.forEach(function (item) {
      if (selectedSlugs.indexOf(item.slug) === -1) {
        html += '<option value="' + item.slug + '">' + item.name + "</option>";
      }
    });
    selectEl.innerHTML = html;
    selectEl.disabled = selectedSlugs.length >= 4 || selectedSlugs.length >= data.length;
  }

  function renderChips() {
    chipsEl.innerHTML = selectedSlugs
      .map(function (slug) {
        var item = data.find(function (d) {
          return d.slug === slug;
        });
        if (!item) return "";
        return (
          '<span class="compare-chip">' +
          item.name +
          '<button type="button" data-remove-slug="' +
          slug +
          '" aria-label="移除 ' +
          item.name +
          '">×</button></span>'
        );
      })
      .join("");

    chipsEl.querySelectorAll("[data-remove-slug]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-remove-slug");
        selectedSlugs = selectedSlugs.filter(function (s) {
          return s !== target;
        });
        render();
      });
    });
  }

  function renderTable() {
    var selected = selectedSlugs
      .map(function (slug) {
        return data.find(function (d) {
          return d.slug === slug;
        });
      })
      .filter(Boolean);

    if (selected.length < 2) {
      emptyStateEl.style.display = "block";
      tableWrapEl.style.display = "none";
      return;
    }

    emptyStateEl.style.display = "none";
    tableWrapEl.style.display = "block";

    theadEl.innerHTML =
      "<tr><th>对比维度</th>" +
      selected
        .map(function (a) {
          return (
            '<th><a href="../review/' +
            a.slug +
            '/index.html">' +
            a.name +
            "</a></th>"
          );
        })
        .join("") +
      "</tr>";

    var rows = [
      {
        label: "线路类型",
        fn: function (a) {
          return a.lineType || "尚未核实";
        }
      },
      { label: "起步价格", fn: formatStarting },
      { label: "主要套餐与流量", fn: formatPlansSummary },
      { label: "入门档每 GB 成本", fn: formatCostPerGB },
      {
        label: "参考测速基准（香港 HK）",
        fn: function (a) {
          var hk = a.speedtests && a.speedtests[0];
          if (!hk) return "尚未核实";
          return "延迟 " + hk.ping + " / 丢包 " + hk.loss + " / 峰值 " + hk.peakMbps;
        }
      },
      {
        label: "参考优惠码",
        fn: function (a) {
          return a.couponCode ? "<code>" + a.couponCode + "</code>" : "无";
        }
      },
      {
        label: "节点地区",
        fn: function (a) {
          return (a.regions || ["尚未核实"]).join("、");
        }
      },
      {
        label: "支持协议",
        fn: function (a) {
          return (a.protocols || ["尚未核实"]).join("、");
        }
      },
      {
        label: "设备数量限制",
        fn: function (a) {
          return a.deviceLimit || "尚未核实";
        }
      },
      {
        label: "AI 服务支持",
        fn: function (a) {
          return (a.aiSupport || ["尚未核实"]).join("；");
        }
      },
      {
        label: "流媒体支持",
        fn: function (a) {
          return (a.streamingSupport || ["尚未核实"]).join("；");
        }
      },
      {
        label: "核心优点",
        fn: function (a) {
          return "<ul>" + a.advantages.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
        }
      },
      {
        label: "主要缺点与注意",
        fn: function (a) {
          return "<ul>" + a.disadvantages.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
        }
      },
      {
        label: "官网推广入口",
        fn: function (a) {
          return a.affiliateUrl
            ? '<a class="btn btn-primary btn-sm" href="' +
                a.affiliateUrl +
                '" rel="nofollow sponsored noopener noreferrer" target="_blank">访问官网</a>'
            : "尚未核实";
        }
      },
      {
        label: "最后核验日期",
        fn: function (a) {
          return a.lastVerified || "尚未核实";
        }
      }
    ];

    tbodyEl.innerHTML = rows
      .map(function (row) {
        return (
          "<tr><th>" +
          row.label +
          "</th>" +
          selected
            .map(function (a) {
              return "<td>" + row.fn(a) + "</td>";
            })
            .join("") +
          "</tr>"
        );
      })
      .join("");
  }

  function render() {
    refreshSelect();
    renderChips();
    renderTable();
  }

  selectEl.addEventListener("change", function () {
    var val = selectEl.value;
    if (!val || selectedSlugs.length >= 4) return;
    if (selectedSlugs.indexOf(val) === -1) {
      selectedSlugs.push(val);
      render();
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      selectedSlugs = data.slice(0, 3).map(function (item) {
        return item.slug;
      });
      render();
    });
  }

  render();
})();
