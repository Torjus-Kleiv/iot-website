/* OFFICE SECURITY — all interactions, one IIFE, no globals. */
(function () {
  "use strict";

  var $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };
  var $$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  var reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduced = !!(reduceQuery && reduceQuery.matches);

  /* 1 — scroll progress bar */
  var progressBar = $("#progressBar");
  if (progressBar) {
    var progressQueued = false;
    var drawProgress = function () {
      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - window.innerHeight;
      var ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.pageYOffset / scrollable)) : 0;
      progressBar.style.transform = "scaleX(" + ratio + ")";
      progressQueued = false;
    };
    window.addEventListener("scroll", function () {
      if (!progressQueued) {
        progressQueued = true;
        window.requestAnimationFrame(drawProgress);
      }
    }, { passive: true });
    window.addEventListener("resize", drawProgress);
    drawProgress();
  }

  /* 2 — active section in nav */
  var navLinks = $$("[data-nav]");
  if (navLinks.length) {
    var setActiveNav = function (id) {
      navLinks.forEach(function (link) {
        var active = link.getAttribute("data-nav") === id;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };
    if ("IntersectionObserver" in window) {
      var navObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      navLinks.forEach(function (link) {
        var section = document.getElementById(link.getAttribute("data-nav"));
        if (section) {
          navObserver.observe(section);
        }
      });
    }
  }

  /* 3 — mobile menu */
  var menuToggle = $("#menuToggle");
  var mobileNav = $("#mobileNav");
  if (menuToggle && mobileNav) {
    var setMenu = function (open) {
      mobileNav.hidden = !open;
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      menuToggle.textContent = open ? "CLOSE" : "MENU";
      if (open) {
        var firstLink = $("a", mobileNav);
        if (firstLink) {
          firstLink.focus();
        }
      }
    };
    menuToggle.addEventListener("click", function () {
      setMenu(mobileNav.hidden);
    });
    mobileNav.addEventListener("click", function (event) {
      if (event.target && event.target.closest && event.target.closest("a")) {
        setMenu(false);
      }
    });
    document.addEventListener("keydown", function (event) {
      if (mobileNav.hidden) {
        return;
      }
      if (event.key === "Escape") {
        setMenu(false);
        menuToggle.focus();
        return;
      }
      if (event.key === "Tab") {
        var focusables = $$("a, button", mobileNav);
        if (!focusables.length) {
          return;
        }
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* 4 — scroll reveals */
  var reveals = $$(".reveal");
  if (reveals.length) {
    if ("IntersectionObserver" in window && !reduced) {
      var revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
      reveals.forEach(function (element) {
        revealObserver.observe(element);
      });
    } else {
      reveals.forEach(function (element) {
        element.classList.add("in");
      });
    }
  }

  /* 5 — signal path walkthrough */
  var steps = $$(".step[data-step]");
  var flowNodes = $$(".flow__node[data-node]");
  if (steps.length && flowNodes.length) {
    var showStage = function (name) {
      flowNodes.forEach(function (node) {
        var active = node.getAttribute("data-node") === name;
        node.classList.toggle("is-active", active);
        node.setAttribute("aria-pressed", active ? "true" : "false");
      });
      steps.forEach(function (step) {
        var active = step.getAttribute("data-step") === name;
        step.classList.toggle("is-active", active);
        step.hidden = !active;
        if (active) {
          step.classList.add("in");
        }
      });
    };
    flowNodes.forEach(function (node) {
      node.addEventListener("click", function () {
        showStage(node.getAttribute("data-node"));
      });
    });
    showStage(flowNodes[0].getAttribute("data-node"));
  }

  /* 6 — simulated telemetry (labelled SIMULATED FEED in the UI) */
  var tempValue = $("#tempValue");
  var tempAge = $("#tempAge");
  var doorValue = $("#doorValue");
  var doorSub = $("#doorSub");
  var doorDetail = $("#doorDetail");
  var doorBar = $("#doorBar");
  var buttonValue = $("#buttonValue");
  var buttonAge = $("#buttonAge");

  if (!reduced && tempValue && tempAge && doorValue && doorSub && doorDetail && doorBar && buttonValue && buttonAge) {
    var temperature = 22;
    var doorOpen = true;
    var doorSeconds = 10 * 60 + 44;
    var buttonSeconds = 0;
    var measuredSeconds = 0;
    var timers = [];

    var renderTemperature = function () {
      var firstNode = tempValue.firstChild;
      if (firstNode && firstNode.nodeType === 3) {
        firstNode.nodeValue = String(Math.round(temperature)) + " ";
      } else {
        tempValue.textContent = String(Math.round(temperature)) + " °C";
      }
    };
    var pad = function (value) {
      return String(value).padStart(2, "0");
    };
    var renderDoor = function () {
      doorValue.textContent = doorOpen ? "OPEN" : "CLOSED";
      doorSub.textContent = "for " + Math.floor(doorSeconds / 60) + " min " + pad(doorSeconds % 60) + " s";
      doorDetail.textContent = doorOpen ? "IR beam broken" : "IR beam clear";
      doorBar.style.width = doorOpen ? "68%" : "12%";
      doorBar.style.background = doorOpen ? "var(--orange)" : "var(--green)";
    };
    var renderButton = function () {
      buttonValue.textContent = "2 d 0 h";
      buttonAge.textContent = pad(Math.floor(buttonSeconds / 3600)) + ":" + pad(Math.floor(buttonSeconds / 60) % 60) + ":" + pad(buttonSeconds % 60);
    };

    var stopTelemetry = function () {
      timers.forEach(function (timer) {
        window.clearInterval(timer);
      });
      timers = [];
    };
    var startTelemetry = function () {
      if (timers.length) {
        return;
      }
      timers.push(window.setInterval(function () {
        temperature += Math.random() - 0.5;
        temperature = Math.min(23, Math.max(21, temperature));
        measuredSeconds = 0;
        renderTemperature();
      }, 5000));
      timers.push(window.setInterval(function () {
        doorOpen = !doorOpen;
        doorSeconds = 0;
        renderDoor();
      }, 45000));
      timers.push(window.setInterval(function () {
        buttonSeconds += 1;
        doorSeconds += 1;
        measuredSeconds += 1;
        buttonAge.textContent = pad(Math.floor(buttonSeconds / 3600)) + ":" + pad(Math.floor(buttonSeconds / 60) % 60) + ":" + pad(buttonSeconds % 60);
        doorSub.textContent = "for " + Math.floor(doorSeconds / 60) + " min " + pad(doorSeconds % 60) + " s";
        tempAge.textContent = String(measuredSeconds);
      }, 1000));
    };

    renderButton();
    renderDoor();
    startTelemetry();
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopTelemetry();
      } else {
        startTelemetry();
      }
    });
  }

  /* 7 — code tabs */
  var tabs = $$('[role="tab"][data-tab]');
  var panels = $$('[role="tabpanel"][data-panel]');
  if (tabs.length && panels.length) {
    var selectTab = function (tab, moveFocus) {
      var name = tab.getAttribute("data-tab");
      tabs.forEach(function (candidate) {
        var selected = candidate === tab;
        candidate.setAttribute("aria-selected", selected ? "true" : "false");
        candidate.tabIndex = selected ? 0 : -1;
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-panel") !== name;
      });
      if (moveFocus) {
        tab.focus();
      }
    };
    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        selectTab(tab, false);
      });
      tab.addEventListener("keydown", function (event) {
        var target = null;
        if (event.key === "ArrowRight") {
          target = tabs[(index + 1) % tabs.length];
        } else if (event.key === "ArrowLeft") {
          target = tabs[(index - 1 + tabs.length) % tabs.length];
        } else if (event.key === "Home") {
          target = tabs[0];
        } else if (event.key === "End") {
          target = tabs[tabs.length - 1];
        }
        if (target) {
          event.preventDefault();
          selectTab(target, true);
        }
      });
    });
  }

  /* 7b — editor line numbers */
  $$(".code-editor").forEach(function (editor) {
    var code = $("code", editor);
    var gutter = $(".code-editor__gutter", editor);
    if (!code || !gutter) {
      return;
    }
    var lines = code.textContent.replace(/\n$/, "").split("\n").length;
    var fragment = document.createDocumentFragment();
    for (var n = 1; n <= lines; n++) {
      var line = document.createElement("span");
      line.textContent = String(n);
      fragment.appendChild(line);
    }
    gutter.appendChild(fragment);
  });

  /* 7c — syntax highlighting for code blocks and JSON payloads */
  var escapeCode = function (text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  };
  var tokenize = function (source, pattern, classify) {
    var out = "";
    var last = 0;
    var match;
    pattern.lastIndex = 0;
    while ((match = pattern.exec(source))) {
      out += escapeCode(source.slice(last, match.index));
      var kind = classify(match);
      out += kind ? '<span class="tok-' + kind + '">' + escapeCode(match[0]) + "</span>" : escapeCode(match[0]);
      last = match.index + match[0].length;
    }
    return out + escapeCode(source.slice(last));
  };

  var pyKeywords = /^(?:False|None|True|and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)$/;
  var pyPattern = /#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|[rbfuRBFU]{0,2}"(?:\\.|[^"\\\n])*"|[rbfuRBFU]{0,2}'(?:\\.|[^'\\\n])*'|\b(?:False|None|True|and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)\b|\b0[xX][0-9a-fA-F]+\b|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*(?=\s*\()/g;
  var classifyPython = function (match) {
    var text = match[0];
    if (text.charAt(0) === "#") {
      return "com";
    }
    if (/^[rbfuRBFU]{0,2}["']/.test(text)) {
      return "str";
    }
    if (pyKeywords.test(text)) {
      return "kw";
    }
    if (/^\d/.test(text)) {
      return "num";
    }
    return "fn";
  };

  var jsonPattern = /("(?:\\.|[^"\\])*")(?=\s*:)|("(?:\\.|[^"\\])*")|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;
  var classifyJson = function (match) {
    if (match[1]) {
      return "key";
    }
    if (match[2]) {
      return "str";
    }
    if (match[3]) {
      return "lit";
    }
    return "num";
  };

  $$("pre.code code").forEach(function (code) {
    code.innerHTML = tokenize(code.textContent, pyPattern, classifyPython);
  });
  $$(".payload__json").forEach(function (code) {
    code.innerHTML = tokenize(code.textContent, jsonPattern, classifyJson);
  });

  /* 8 — copy buttons with live feedback */
  var copyToast = $("#copyToast");
  var toastTimer = null;
  var announce = function (message) {
    if (!copyToast) {
      return;
    }
    copyToast.textContent = message;
    copyToast.classList.add("is-visible");
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      copyToast.classList.remove("is-visible");
      copyToast.textContent = "";
    }, 2000);
  };
  var legacyCopy = function (text) {
    return new Promise(function (resolve, reject) {
      var previousFocus = document.activeElement;
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "0";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.focus();
      area.select();
      var copied = false;
      try {
        copied = document.execCommand("copy");
      } catch (error) {
        copied = false;
      }
      document.body.removeChild(area);
      if (previousFocus && previousFocus.focus) {
        previousFocus.focus();
      }
      if (copied) {
        resolve();
      } else {
        reject();
      }
    });
  };
  var copyText = function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return legacyCopy(text);
  };
  $$(".copy-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      var source = document.getElementById(button.getAttribute("data-copy"));
      if (!source) {
        return;
      }
      var label = button.getAttribute("data-label") || "code";
      copyText(source.textContent).then(function () {
        announce("Copied " + label);
        var original = button.getAttribute("data-original") || button.textContent;
        button.setAttribute("data-original", original);
        button.textContent = "COPIED";
        button.classList.add("is-done");
        window.setTimeout(function () {
          button.textContent = original;
          button.classList.remove("is-done");
        }, 2000);
      }).catch(function () {
        announce("Copy unavailable — select the text manually");
      });
    });
  });

  /* 9 — security comparison toggle */
  var compare = $("#compare");
  var naiveButton = $("#secNaive");
  var hardenedButton = $("#secHardened");
  var securitySummary = $("#secSummary");
  if (compare && naiveButton && hardenedButton) {
    var compareRows = $$("[data-naive][data-hardened]", compare);
    var setSecurityState = function (state) {
      var isNaive = state === "naive";
      naiveButton.setAttribute("aria-pressed", isNaive ? "true" : "false");
      hardenedButton.setAttribute("aria-pressed", isNaive ? "false" : "true");
      compare.setAttribute("data-state", state);
      compareRows.forEach(function (cell) {
        cell.textContent = cell.getAttribute(isNaive ? "data-naive" : "data-hardened");
      });
      if (securitySummary) {
        securitySummary.textContent = isNaive
          ? "All six baseline weaknesses open."
          : "All six baseline weaknesses closed. The remaining gaps are listed below.";
      }
    };
    naiveButton.addEventListener("click", function () {
      setSecurityState("naive");
    });
    hardenedButton.addEventListener("click", function () {
      setSecurityState("hardened");
    });
  }

  /* 10 — back-to-top visibility */
  var backToTop = $("#backToTop");
  if (backToTop) {
    var updateBackToTop = function () {
      backToTop.classList.toggle("is-visible", window.pageYOffset > 600);
    };
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();
  }

  /* 11 — current year */
  $$("[data-year]").forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });
})();
