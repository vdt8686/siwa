// Siwa page behaviour. No libraries. Every piece of text that comes from the
// visitor or the server is put on the page with textContent, never as markup.
(function () {
  "use strict";

  var MAX_PROMPT_CHARS = 4000; // matches MAX_PROMPT_CHARS in the Worker config
  var MAX_ANSWERS_CHARS = 2000; // matches MAX_ANSWERS_CHARS
  var SKIP_ANSWER = "(the author chose not to answer; use placeholders)";
  var TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  var MAX_BODY_BYTES = 16 * 1024; // matches MAX_BODY_BYTES in the Worker (site/src/api.js)
  var REQUEST_TIMEOUT_MS = 90000;
  var STATUS_STALE_MS = 60000;

  function byId(id) {
    return document.getElementById(id);
  }

  var el = {
    intro: byId("intro"),
    pool: byId("pool"),
    countNumber: byId("count-number"),
    countOf: byId("count-of"),
    countLabel: byId("count-label"),
    countReset: byId("count-reset"),
    form: byId("form"),
    composeFields: byId("compose-fields"),
    questionFields: byId("question-fields"),
    prompt: byId("prompt"),
    promptCount: byId("prompt-count"),
    answers: byId("answers"),
    answersCount: byId("answers-count"),
    questionsTitle: byId("questions-title"),
    questionList: byId("question-list"),
    slot: byId("turnstile-slot"),
    hint: byId("form-hint"),
    error: byId("form-error"),
    go: byId("go"),
    skip: byId("skip"),
    startOver: byId("start-over"),
    waiting: byId("stage-waiting"),
    waitingTitle: byId("waiting-title"),
    elapsed: byId("elapsed"),
    waitFill: byId("wait-fill"),
    waitSteps: byId("wait-steps"),
    waitingMore: byId("waiting-more"),
    result: byId("stage-result"),
    resultTitle: byId("result-title"),
    resultPrompt: byId("result-prompt"),
    resultNotes: byId("result-notes"),
    notesTitle: byId("notes-title"),
    copy: byId("copy"),
    another: byId("another"),
    edit: byId("edit"),
    closed: byId("stage-closed"),
    closedTitle: byId("closed-title"),
    closedText: byId("closed-text"),
    notice: byId("stage-notice"),
    noticeTitle: byId("notice-title"),
    noticeText: byId("notice-text"),
    retry: byId("retry"),
    announce: byId("announce")
  };

  var state = {
    ready: false, // status has been read and the site is configured
    limit: null,
    remaining: null,
    resetsAt: null, // Date
    sitekey: "",
    turn: "first", // "first" or "final"
    questions: [],
    token: null,
    widgetId: null,
    turnstileState: "idle", // idle | loading | ready | failed
    pendingSkip: null, // null, or true/false while a submit waits for the human check
    busy: false,
    statusAt: 0,
    statusSeq: 0, // only the newest status request may change the page
    statusDue: false, // a status answer was set aside while a prompt was being sent
    resetTimer: null,
    elapsedTimer: null,
    copyTimer: null
  };

  // ---------------------------------------------------------------- helpers

  function setText(node, text) {
    node.textContent = text;
  }

  function show(node, visible) {
    node.hidden = !visible;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function announce(text) {
    // Emptied first so the same sentence is read again if it repeats.
    setText(el.announce, "");
    window.setTimeout(function () {
      setText(el.announce, text);
    }, 50);
  }

  function formatNumber(n) {
    try {
      return n.toLocaleString();
    } catch (e) {
      return String(n);
    }
  }

  function plural(n, one, many) {
    return n === 1 ? one : many;
  }

  // "7:00 pm today" or "7:00 pm tomorrow", in the visitor's own time zone.
  function formatResetTime(date) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return "";
    var time;
    try {
      time = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    } catch (e) {
      time = date.toTimeString().slice(0, 5);
    }
    var now = new Date();
    var sameDay =
      now.getFullYear() === date.getFullYear() && now.getMonth() === date.getMonth() && now.getDate() === date.getDate();
    return time + (sameDay ? " today" : " tomorrow");
  }

  function resetPhrase() {
    return formatResetTime(state.resetsAt) || "midnight UTC";
  }

  // ---------------------------------------------------------------- stages

  var STAGES = ["form", "waiting", "result", "closed", "notice"];

  function showStage(name, focusNode) {
    show(el.form, name === "form");
    show(el.waiting, name === "waiting");
    show(el.result, name === "result");
    show(el.closed, name === "closed");
    show(el.notice, name === "notice");
    if (STAGES.indexOf(name) === -1) return;
    // A send that was waiting for the human check must not go out once the
    // form is no longer on screen (for example, the site closed meanwhile).
    if (name !== "form") state.pendingSkip = null;
    // Outside the first screen the headline steps aside (it stays available to
    // screen readers), so the questions, the wait and the result start at the top.
    var working = name === "waiting" || name === "result" || (name === "form" && state.turn === "final");
    el.intro.classList.toggle("visually-hidden", working);
    if (focusNode) {
      try {
        focusNode.focus({ preventScroll: false });
      } catch (e) {
        focusNode.focus();
      }
    }
  }

  function showNotice(title, text, canRetry, moveFocus) {
    setText(el.noticeTitle, title);
    setText(el.noticeText, text);
    show(el.retry, canRetry);
    showStage("notice", moveFocus ? el.noticeTitle : null);
  }

  function showClosed(moveFocus, lead) {
    var when = resetPhrase();
    setText(el.closedTitle, "Closed until " + when);
    var text = (lead ? lead + " " : "") + "Today\u2019s uses are gone. The count starts again at " + when + ".";
    if (state.limit !== null) {
      text =
        (lead ? lead + " " : "") +
        "All " +
        formatNumber(state.limit) +
        " of today\u2019s uses are gone. The count starts again at " +
        when +
        ".";
    }
    setText(el.closedText, text);
    showStage("closed", moveFocus ? el.closedTitle : null);
  }

  function setFormMode(mode) {
    var questions = mode === "questions";
    show(el.composeFields, !questions);
    show(el.questionFields, questions);
    show(el.skip, questions);
    show(el.startOver, questions);
    setText(el.go, questions ? "Send answers" : "Improve my prompt");
    state.turn = questions ? "final" : "first";
  }

  function showCompose(moveFocus) {
    setError("");
    setHint("");
    if (!state.ready) {
      // The site was found switched off or unreachable since the last screen:
      // read the status again and show whichever notice applies.
      loadStatus(true);
      return;
    }
    if (state.remaining !== null && state.remaining <= 0) {
      showClosed(moveFocus);
      return;
    }
    setFormMode("compose");
    showStage("form", moveFocus ? el.prompt : null);
    ensureTurnstile();
  }

  function showQuestions(list) {
    state.questions = list;
    clear(el.questionList);
    for (var i = 0; i < list.length; i++) {
      var item = document.createElement("li");
      setText(item, list[i]);
      el.questionList.appendChild(item);
    }
    setText(
      el.questionsTitle,
      list.length === 1 ? "One question first" : (list.length === 2 ? "Two" : "Three") + " questions first"
    );
    el.answers.value = "";
    updateCount(el.answers, el.answersCount, MAX_ANSWERS_CHARS);
    setError("");
    setHint("");
    setFormMode("questions");
    showStage("form", el.questionsTitle);
    announce(
      "The model has " + list.length + " " + plural(list.length, "question", "questions") + " for you before it rewrites your prompt."
    );
  }

  function showResult(promptText, notesText) {
    setText(el.resultPrompt, promptText);
    renderNotes(notesText);
    setText(el.copy, "Copy prompt");
    showStage("result", el.resultTitle);
    var left = state.remaining;
    announce(
      "Your improved prompt is ready." +
        (left !== null ? " " + formatNumber(left) + " " + plural(left, "use", "uses") + " left today." : "")
    );
  }

  // Notes arrive as plain text: lines starting with "- " are list items, other
  // lines are short paragraphs. Everything is inserted as text.
  function renderNotes(notesText) {
    clear(el.resultNotes);
    var lines = String(notesText || "").split("\n");
    var list = null;
    var any = false;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (line === "") continue;
      any = true;
      var bullet = /^[-*\u2022]\s+/.exec(line);
      if (bullet) {
        if (list === null) {
          list = document.createElement("ul");
          el.resultNotes.appendChild(list);
        }
        var item = document.createElement("li");
        setText(item, line.slice(bullet[0].length));
        list.appendChild(item);
      } else {
        list = null;
        var para = document.createElement("p");
        setText(para, line);
        if (/^needed from you/i.test(line)) para.className = "notes-needed";
        else if (/^the real test is/i.test(line)) para.className = "notes-closing";
        el.resultNotes.appendChild(para);
      }
    }
    show(el.notesTitle, any);
    show(el.resultNotes, any);
  }

  // ---------------------------------------------------------------- counter

  function renderCounter() {
    var known = state.remaining !== null && state.limit !== null;
    el.pool.classList.toggle("is-unknown", !known);
    el.pool.classList.toggle("is-dry", known && state.remaining <= 0);
    if (!known) return;
    var share = state.limit > 0 ? Math.max(0, Math.min(1, state.remaining / state.limit)) : 0;
    // The bar under the count is as long as the share of today's uses left.
    el.pool.style.setProperty("--fill", share.toFixed(4));
    setText(el.countNumber, formatNumber(state.remaining));
    setText(el.countOf, "of " + formatNumber(state.limit));
    setText(el.countLabel, plural(state.remaining, "use", "uses") + " left today");
    var when = formatResetTime(state.resetsAt);
    setText(el.countReset, when ? (state.remaining <= 0 ? "Opens again at " : "Resets at ") + when : "");
  }

  function setRemaining(n) {
    if (typeof n !== "number" || !isFinite(n) || n < 0 || Math.floor(n) !== n) return;
    state.remaining = n;
    renderCounter();
  }

  function setResetsAt(value) {
    if (typeof value !== "string") return;
    var date = new Date(value);
    if (isNaN(date.getTime())) return;
    state.resetsAt = date;
    if (state.resetTimer !== null) window.clearTimeout(state.resetTimer);
    var wait = date.getTime() - Date.now() + 3000;
    // Read the count again just after it resets, if the page is still open.
    if (wait > 0 && wait < 26 * 60 * 60 * 1000) {
      state.resetTimer = window.setTimeout(function () {
        loadStatus(false);
      }, wait);
    }
    renderCounter();
  }

  function showCounterProblem(label) {
    state.remaining = null;
    el.pool.classList.add("is-unknown");
    el.pool.classList.remove("is-dry");
    setText(el.countNumber, "\u2013");
    setText(el.countOf, "");
    setText(el.countLabel, label);
    setText(el.countReset, "");
  }

  // ---------------------------------------------------------------- status

  function loadStatus(firstLoad) {
    if (firstLoad) showNotice("Checking today\u2019s count", "One moment.", false, false);
    var seq = ++state.statusSeq;
    // An answer is used only if no newer status request and no prompt request
    // has started or finished since this one was sent. Otherwise an old count
    // could overwrite a newer one, or change the screen in the middle of a wait.
    var current = function () {
      if (seq !== state.statusSeq) return false;
      if (state.busy) {
        state.statusDue = true;
        return false;
      }
      return true;
    };
    return fetch("/api/status", { headers: { accept: "application/json" }, cache: "no-store" })
      .then(function (res) {
        return res.json().then(function (body) {
          return { ok: res.ok, body: body };
        });
      })
      .then(function (reply) {
        var body = reply.body;
        if (
          !reply.ok ||
          body === null ||
          typeof body !== "object" ||
          typeof body.remaining !== "number" ||
          typeof body.limit !== "number"
        ) {
          throw new Error("status");
        }
        if (!current()) return;
        applyStatus(body, firstLoad);
      })
      .catch(function () {
        if (!current()) return;
        // A failed refresh in the background leaves the page as it is.
        if (!firstLoad && state.ready) return;
        state.ready = false;
        showCounterProblem("Count not available");
        showNotice(
          "Siwa can\u2019t be reached right now",
          "The page could not read today\u2019s count, so the form is switched off. Check your connection, then check again.",
          true,
          !firstLoad
        );
      });
  }

  function applyStatus(body, firstLoad) {
    state.statusAt = Date.now();
    state.limit = Math.max(0, Math.floor(body.limit));
    state.sitekey = typeof body.sitekey === "string" ? body.sitekey : "";
    state.remaining = Math.max(0, Math.floor(body.remaining));
    setResetsAt(body.resetsAt);
    renderCounter();

    if (body.configured !== true || state.sitekey === "") {
      state.ready = false;
      showCounterProblem("Not open yet");
      // A result already on screen belongs to the visitor: leave it there.
      // Its buttons lead to this notice (see showCompose).
      if (!firstLoad && !el.result.hidden) return;
      showNotice(
        "This site is not open yet.",
        "The person who runs it has not finished setting it up. Come back soon.",
        false,
        false
      );
      return;
    }

    var wasReady = state.ready;
    state.ready = true;
    var closed = body.open !== true || state.remaining <= 0;
    if (closed) state.remaining = 0;
    renderCounter();

    // Only change what is on screen when nothing is in progress.
    var idleForm = !el.form.hidden && state.turn === "first" && !state.busy;
    var onClosed = !el.closed.hidden;
    var onNotice = !el.notice.hidden;
    if (firstLoad || !wasReady || onNotice) {
      if (closed) showClosed(false);
      else showCompose(false);
    } else if (closed && idleForm) {
      showClosed(false);
    } else if (!closed && onClosed) {
      showCompose(false);
      announce("Siwa is open again.");
    } else if (closed && onClosed) {
      showClosed(false);
    }
  }

  // ---------------------------------------------------------------- messages

  function setError(text) {
    setText(el.error, text);
  }

  function setHint(text) {
    setText(el.hint, text);
  }

  var GENERIC_ERROR = "Something went wrong and the request was refused. Reload the page and try again.";

  function messageFor(code) {
    switch (code) {
      case "visitor_limit":
        return "You have reached today\u2019s limit for one visitor. You can use Siwa again after " + resetPhrase() + ".";
      case "human_check_failed":
        return "The check that you are a person did not pass. Wait for the box above the button to finish, then try again.";
      case "bad_request":
        return (
          "The site did not accept that. Make sure your prompt is not empty and is under " +
          formatNumber(MAX_PROMPT_CHARS) +
          " characters, then try again."
        );
      case "model_error":
        return "The AI model did not answer. That attempt still counted as one of today\u2019s uses. Wait a minute, then try again.";
      case "bad_model_output":
        return "The AI model gave a reply this site could not use, so nothing is shown. That attempt still counted as one of today\u2019s uses. Try again, or word your prompt differently.";
      case "unavailable":
        return "Siwa could not check today\u2019s count, so it did not run your prompt. Try again in a few minutes.";
      case "network":
        return "The page could not reach Siwa. Check your connection and try again. Your text is still here.";
      case "timeout":
        return "No answer came back in time. The attempt may still have counted as one of today\u2019s uses. Try again in a minute.";
      default:
        // "forbidden" and any code this page does not know.
        return GENERIC_ERROR;
    }
  }

  // ---------------------------------------------------------------- Turnstile

  function ensureTurnstile() {
    if (state.turnstileState !== "idle" || !state.sitekey) return;
    state.turnstileState = "loading";
    var script = document.createElement("script");
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.addEventListener("load", function () {
      renderTurnstile();
    });
    script.addEventListener("error", function () {
      turnstileFailed();
    });
    document.head.appendChild(script);
  }

  function turnstileFailed() {
    state.turnstileState = "failed";
    state.token = null;
    state.pendingSkip = null;
    setHint("");
    setError(
      "The check that you are a person could not load, so prompts cannot be sent. Turn off any content blocker for this page, then reload it."
    );
  }

  function renderTurnstile() {
    var api = window.turnstile;
    if (!api || typeof api.render !== "function") {
      turnstileFailed();
      return;
    }
    try {
      state.widgetId = api.render(el.slot, {
        sitekey: state.sitekey,
        theme: "dark",
        size: window.innerWidth < 360 ? "compact" : "flexible",
        callback: function (token) {
          state.token = typeof token === "string" && token !== "" ? token : null;
          if (state.token !== null && state.pendingSkip !== null) {
            var skip = state.pendingSkip;
            state.pendingSkip = null;
            setHint("");
            submit(skip);
          }
        },
        "expired-callback": function () {
          state.token = null;
        },
        "timeout-callback": function () {
          state.token = null;
        },
        "unsupported-callback": function () {
          state.token = null;
          state.pendingSkip = null;
          setHint("");
          setError(
            "The check that you are a person does not work in this browser, so prompts cannot be sent from it. Try a current version of Chrome, Edge, Firefox or Safari."
          );
        },
        "error-callback": function () {
          state.token = null;
          if (state.pendingSkip !== null) {
            state.pendingSkip = null;
            setHint("");
            setError(messageFor("human_check_failed"));
          }
          return true;
        }
      });
      state.turnstileState = "ready";
    } catch (e) {
      turnstileFailed();
    }
  }

  // Tokens work once. After every submit the old one is dropped and the widget
  // is asked for a new one.
  function resetTurnstile() {
    state.token = null;
    var api = window.turnstile;
    if (state.turnstileState !== "ready" || !api || typeof api.reset !== "function") return;
    try {
      api.reset(state.widgetId);
    } catch (e) {
      // The widget will report its own problem through error-callback.
    }
  }

  // ---------------------------------------------------------------- waiting

  // The reply usually lands near USUAL_WAIT_S. The bar runs steadily to 80%
  // by then and creeps after it, so it never sits full while nothing arrives.
  var USUAL_WAIT_S = 32;
  var STEP_STARTS_S = [0, 5, 11, 18, 27]; // when each step in the list lights up

  function waitProgress(seconds) {
    if (seconds <= USUAL_WAIT_S) return 0.8 * (seconds / USUAL_WAIT_S);
    return 0.8 + 0.17 * (1 - Math.exp(-(seconds - USUAL_WAIT_S) / 25));
  }

  function paintWait(seconds, done) {
    if (el.waitFill) {
      el.waitFill.classList.toggle("is-done", done);
      el.waitFill.style.transform = "scaleX(" + (done ? 1 : waitProgress(seconds)).toFixed(4) + ")";
    }
    if (!el.waitSteps) return;
    var items = el.waitSteps.children;
    var now = 0;
    for (var i = 0; i < STEP_STARTS_S.length; i++) {
      if (seconds >= STEP_STARTS_S[i]) now = i;
    }
    for (var j = 0; j < items.length; j++) {
      items[j].classList.toggle("is-past", done || j < now);
      items[j].classList.toggle("is-now", !done && j === now);
    }
  }

  function startWaiting(finalTurn) {
    var started = Date.now();
    setText(el.waitingTitle, finalTurn ? "Rewriting your prompt with your answers" : "Improving your prompt");
    setText(el.elapsed, "Usually about 30 seconds");
    setText(el.waitingMore, "");
    paintWait(0, false);
    showStage("waiting", el.waitingTitle);
    announce(finalTurn ? "Rewriting your prompt. This usually takes about 30 seconds." : "Improving your prompt. This usually takes about 30 seconds.");
    stopWaiting();
    state.elapsedTimer = window.setInterval(function () {
      var seconds = Math.round((Date.now() - started) / 1000);
      setText(el.elapsed, seconds + " " + plural(seconds, "second", "seconds") + ". Usually about 30.");
      paintWait(seconds, false);
      var more = "";
      if (seconds >= 60) {
        more = "This is slower than usual. If nothing has arrived by 90 seconds the page will stop waiting and tell you.";
      } else if (seconds >= 40) {
        more = "Still working. Longer prompts take longer.";
      }
      if (more !== "" && el.waitingMore.textContent !== more) {
        setText(el.waitingMore, more);
        announce(more); // said once each, so a screen reader user is not left in silence
      }
    }, 1000);
  }

  function stopWaiting() {
    if (state.elapsedTimer !== null) {
      window.clearInterval(state.elapsedTimer);
      state.elapsedTimer = null;
    }
  }

  // Run the bar to the end and tick every step, then hand over. The short
  // pause lets the eye see the finish before the screen changes.
  function completeWaiting(then) {
    stopWaiting();
    paintWait(0, true);
    var still = false;
    try {
      still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {
      still = false;
    }
    window.setTimeout(then, still ? 0 : 380);
  }

  // ---------------------------------------------------------------- submit

  function submit(skip) {
    if (state.busy || !state.ready || el.form.hidden) return;
    setError("");
    setHint("");

    var finalTurn = state.turn === "final";
    var promptText = el.prompt.value;
    if (promptText.trim() === "") {
      setFormMode("compose");
      setError("Paste or type a prompt first.");
      el.prompt.focus();
      return;
    }
    if (promptText.trim().length > MAX_PROMPT_CHARS) {
      setError("Your prompt is over " + formatNumber(MAX_PROMPT_CHARS) + " characters. Shorten it, then try again.");
      return;
    }
    var answers = null;
    if (finalTurn) {
      answers = skip ? SKIP_ANSWER : el.answers.value.trim();
      if (!skip && answers === "") {
        setError("Type an answer first, or press Skip questions.");
        el.answers.focus();
        return;
      }
    }

    // The Worker refuses any request over 16 KB. Text in scripts that take
    // several bytes per character can reach that before the character limits
    // do, so it is checked here, where the message can say what to do.
    var draft = { prompt: promptText, turnstileToken: "" };
    if (finalTurn) {
      draft.answers = answers;
      draft.questions = state.questions.slice(0, 3);
    }
    // 2,048 is the longest human-check token the Worker accepts.
    if (byteLength(JSON.stringify(draft)) + 2048 > MAX_BODY_BYTES) {
      setError(
        finalTurn
          ? "Your prompt and answers together are too long to send. Shorten your answers, or start over with a shorter prompt."
          : "Your prompt is too long to send. Shorten it, then try again."
      );
      return;
    }

    if (state.turnstileState === "failed") {
      turnstileFailed();
      return;
    }
    if (state.token === null) {
      // The submit goes ahead by itself as soon as the check hands over a token.
      state.pendingSkip = skip === true;
      setHint("Finishing the check that you are a person. If the box above asks you to do something, do it and your prompt will be sent.");
      ensureTurnstile();
      return;
    }

    var payload = { prompt: promptText, turnstileToken: state.token };
    if (finalTurn) {
      payload.answers = answers;
      payload.questions = state.questions.slice(0, 3);
    }

    state.busy = true;
    state.token = null;
    startWaiting(finalTurn);

    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timedOut = false;
    var timer = window.setTimeout(function () {
      timedOut = true;
      if (controller) controller.abort();
    }, REQUEST_TIMEOUT_MS);

    fetch("/api/improve", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        return res
          .json()
          .catch(function () {
            return null;
          })
          .then(function (body) {
            return { status: res.status, body: body };
          });
      })
      .then(
        function (reply) {
          var ok = reply.status === 200 && reply.body !== null;
          if (!ok) {
            finish();
            handleReply(reply.status, reply.body, finalTurn);
            return;
          }
          completeWaiting(function () {
            finish();
            handleReply(reply.status, reply.body, finalTurn);
          });
        },
        function () {
          // After a timeout the use may or may not have been spent: read the count again.
          if (timedOut) state.statusDue = true;
          finish();
          backToForm(messageFor(timedOut ? "timeout" : "network"));
        }
      );

    function finish() {
      window.clearTimeout(timer);
      stopWaiting();
      state.busy = false;
      state.statusSeq++; // any status answer still on its way is older than this reply
      resetTurnstile();
      if (state.statusDue) {
        state.statusDue = false;
        // Runs after the reply has been shown (this function is called first).
        window.setTimeout(function () {
          if (!state.busy) loadStatus(false);
        }, 0);
      }
    }
  }

  function byteLength(text) {
    try {
      return new TextEncoder().encode(text).length;
    } catch (e) {
      return text.length * 3; // the most a UTF-16 unit can take in UTF-8
    }
  }

  function backToForm(errorText) {
    showStage("form", el.go);
    setHint("");
    setError(errorText);
  }

  function handleReply(status, body, finalTurn) {
    if (body === null || typeof body !== "object") {
      backToForm(GENERIC_ERROR);
      return;
    }
    if (typeof body.remaining === "number") setRemaining(body.remaining);
    if (typeof body.resetsAt === "string") setResetsAt(body.resetsAt);

    if (status === 200 && body.mode === "result" && typeof body.prompt === "string" && body.prompt !== "") {
      showResult(body.prompt, typeof body.notes === "string" ? body.notes : "");
      return;
    }

    if (status === 200 && body.mode === "questions" && Array.isArray(body.questions) && !finalTurn) {
      var list = [];
      for (var i = 0; i < body.questions.length && list.length < 3; i++) {
        if (typeof body.questions[i] === "string" && body.questions[i].trim() !== "") list.push(body.questions[i].trim());
      }
      if (list.length > 0) {
        if (state.remaining !== null && state.remaining <= 0) {
          showClosed(true, "The model had questions for you, but the last of today\u2019s uses went while it was asking.");
          return;
        }
        showQuestions(list);
        return;
      }
    }

    var code = typeof body.error === "string" ? body.error : "";

    if (code === "closed") {
      setRemaining(0);
      showClosed(true);
      announce("Siwa is closed until " + resetPhrase() + ".");
      return;
    }
    if (code === "not_configured") {
      state.ready = false;
      showCounterProblem("Not open yet");
      showNotice("This site is not open yet.", "The person who runs it has not finished setting it up. Come back soon.", false, true);
      return;
    }
    if (state.remaining !== null && state.remaining <= 0 && (code === "model_error" || code === "bad_model_output")) {
      showClosed(
        true,
        code === "model_error"
          ? "The AI model did not answer, and there are no uses left today."
          : "The AI model gave a reply this site could not use, and there are no uses left today."
      );
      return;
    }
    backToForm(messageFor(code));
  }

  // ---------------------------------------------------------------- copy

  function copyPrompt() {
    var text = el.resultPrompt.textContent || "";
    var done = function () {
      setText(el.copy, "Copied");
      announce("Prompt copied.");
      if (state.copyTimer !== null) window.clearTimeout(state.copyTimer);
      state.copyTimer = window.setTimeout(function () {
        setText(el.copy, "Copy prompt");
      }, 2500);
    };
    var manual = function () {
      // Select the text so the visitor can copy it with the keyboard or the menu.
      try {
        var range = document.createRange();
        range.selectNodeContents(el.resultPrompt);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      } catch (e) {
        // nothing more to try
      }
      setText(el.copy, "Selected: now copy it");
      announce("The prompt is selected. Copy it with your keyboard or menu.");
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(done, manual);
    } else {
      manual();
    }
  }

  // ---------------------------------------------------------------- counts

  function updateCount(field, node, max) {
    var length = field.value.length;
    setText(node, formatNumber(length) + " of " + formatNumber(max) + " characters");
    node.classList.toggle("is-full", length >= max);
  }

  // ---------------------------------------------------------------- wiring

  el.prompt.addEventListener("input", function () {
    updateCount(el.prompt, el.promptCount, MAX_PROMPT_CHARS);
  });
  el.answers.addEventListener("input", function () {
    updateCount(el.answers, el.answersCount, MAX_ANSWERS_CHARS);
  });

  el.form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(false);
  });
  el.skip.addEventListener("click", function () {
    submit(true);
  });
  el.startOver.addEventListener("click", function () {
    state.pendingSkip = null;
    showCompose(true);
  });
  el.copy.addEventListener("click", copyPrompt);
  el.another.addEventListener("click", function () {
    el.prompt.value = "";
    updateCount(el.prompt, el.promptCount, MAX_PROMPT_CHARS);
    showCompose(true);
  });
  el.edit.addEventListener("click", function () {
    showCompose(true);
  });
  el.retry.addEventListener("click", function () {
    loadStatus(true);
  });

  // The count is shared by everyone, so read it again when the visitor comes
  // back to the tab after a while.
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && !state.busy && Date.now() - state.statusAt > STATUS_STALE_MS) {
      loadStatus(false);
    }
  });

  updateCount(el.prompt, el.promptCount, MAX_PROMPT_CHARS);
  updateCount(el.answers, el.answersCount, MAX_ANSWERS_CHARS);
  loadStatus(true);
})();
