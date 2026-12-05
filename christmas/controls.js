/* Compatible with the Franklin Chapel lower-third and scripture control docks. */

const fitScripture = () => {
      const verse = document.getElementById("verse");
      verse.classList.toggle("verse-long", verse.textContent.length > 150);
      verse.classList.toggle("verse-extra-long", verse.textContent.length > 260);
    };
    fitScripture();

if (sceneName === "scripture" && "BroadcastChannel" in window) {
      const scriptureBus = new BroadcastChannel("franklin-chapel-scripture-v1");
      scriptureBus.addEventListener("message", event => {
        if (!["update","show"].includes(event.data?.action)) return;
        if (event.data.text) document.getElementById("verse").textContent = event.data.text;
        if (event.data.reference) document.getElementById("reference").textContent = event.data.reference;
        fitScripture();
      });
      scriptureBus.postMessage({action:"requestCurrent",sentAt:Date.now()});
    }

    if (sceneName === "live") {
      const lowerChannel = "franklin-chapel-lower-thirds-v1";
      const lowerStorage = "franklin-chapel-lower-third-command-v1";
      const scriptureChannel = "franklin-chapel-scripture-v1";
      const scriptureStorage = "franklin-chapel-scripture-command-v1";
      const liveLower = document.querySelector(".live-lower-third");
      const liveScripture = document.querySelector(".live-scripture-overlay");
      let lowerSentAt = 0;
      let scriptureSentAt = 0;
      let lowerTimer;
      let lowerLoopTimer;
      let lowerActiveId = null;

      const syncLiveStack = () => {
        document.body.classList.toggle("live-overlays-stacked", liveLower.classList.contains("show") && liveScripture.classList.contains("show"));
        document.body.classList.toggle("live-scripture-visible", liveScripture.classList.contains("show"));
      };
      const hideLiveLower = () => {
        clearTimeout(lowerTimer);
        clearTimeout(lowerLoopTimer);
        lowerActiveId = null;
        liveLower.classList.remove("show");
        syncLiveStack();
      };
      const applyLiveLower = message => {
        if (!message?.action || (message.sentAt && message.sentAt <= lowerSentAt)) return;
        lowerSentAt = message.sentAt || Date.now();
        if (message.action === "hide" || message.action === "hideAll") return hideLiveLower();
        if (message.action !== "show") return;
        document.querySelector("#live-lt-kicker").textContent = message.kicker || "";
        document.querySelector("#live-lt-primary").textContent = message.primary || "";
        document.querySelector("#live-lt-secondary").textContent = message.secondary || "";
        clearTimeout(lowerTimer);
        clearTimeout(lowerLoopTimer);
        lowerActiveId = message.id;
        const reveal = () => {
          if (lowerActiveId !== message.id) return;
          liveLower.classList.remove("show");
          requestAnimationFrame(() => requestAnimationFrame(() => {
            liveLower.classList.add("show");
            syncLiveStack();
          }));
          if (message.duration) lowerTimer = setTimeout(() => {
            liveLower.classList.remove("show");
            syncLiveStack();
            if (message.loop && lowerActiveId === message.id) {
              lowerLoopTimer = setTimeout(reveal, Math.max(1, message.interval - message.duration) * 1000);
            } else {
              lowerActiveId = null;
            }
          }, message.duration * 1000);
        };
        reveal();
      };
      const fitLiveScripture = () => {
        const text = document.querySelector("#live-scripture-text");
        text.classList.toggle("long", text.textContent.length > 145);
        text.classList.toggle("extra-long", text.textContent.length > 250);
      };
      const applyLiveScripture = message => {
        if (!message?.action || (message.sentAt && message.sentAt <= scriptureSentAt)) return;
        scriptureSentAt = message.sentAt || Date.now();
        if (message.reference) document.querySelector("#live-scripture-reference").textContent = message.reference;
        if (message.text) document.querySelector("#live-scripture-text").textContent = message.text;
        fitLiveScripture();
        if (message.action === "hide") liveScripture.classList.remove("show");
        if (message.action === "show") {
          liveScripture.classList.remove("show");
          requestAnimationFrame(() => requestAnimationFrame(() => {
            liveScripture.classList.add("show");
            syncLiveStack();
          }));
        }
        syncLiveStack();
      };
      const readCommand = (key, apply) => {
        try { apply(JSON.parse(localStorage.getItem(key))); } catch {}
      };
      if ("BroadcastChannel" in window) {
        const lowerBus = new BroadcastChannel(lowerChannel);
        const scriptureBus = new BroadcastChannel(scriptureChannel);
        lowerBus.addEventListener("message", event => applyLiveLower(event.data));
        scriptureBus.addEventListener("message", event => applyLiveScripture(event.data));
        scriptureBus.postMessage({action:"requestCurrent",sentAt:Date.now()});
      }
      window.addEventListener("storage", event => {
        if (event.key === lowerStorage && event.newValue) { try { applyLiveLower(JSON.parse(event.newValue)); } catch {} }
        if (event.key === scriptureStorage && event.newValue) { try { applyLiveScripture(JSON.parse(event.newValue)); } catch {} }
      });
      readCommand(lowerStorage, applyLiveLower);
      readCommand(scriptureStorage, applyLiveScripture);
      setInterval(() => {
        readCommand(lowerStorage, applyLiveLower);
        readCommand(scriptureStorage, applyLiveScripture);
      }, 500);
    }

if (sceneName === "sermon" && "BroadcastChannel" in window) {
      const channel = new BroadcastChannel("franklin-chapel-lower-thirds-v1");
      const storageKey = "franklin-chapel-lower-third-command-v1";
      const card = document.querySelector("#sermonCard");
      const applySermon = command => {
        if (!command) return;
        if (command.action === "hideAll" || (command.action === "hide" && command.id === 1)) {
          card.classList.add("hidden");
          return;
        }
        if (command.action !== "show" || command.id !== 1) return;
        const map = {
          messageKicker: command.kicker,
          messageTitle: command.primary,
          messageSpeaker: command.secondary
        };
        for (const [id,value] of Object.entries(map)) {
          if (value) document.getElementById(id).textContent = value;
        }
        card.classList.remove("hidden","refresh");
        void card.offsetWidth;
        card.classList.add("refresh");
      };
      channel.addEventListener("message", event => applySermon(event.data));
      addEventListener("storage", event => {
        if (event.key === storageKey && event.newValue) {
          try { applySermon(JSON.parse(event.newValue)); } catch {}
        }
      });
      try { applySermon(JSON.parse(localStorage.getItem(storageKey))); } catch {}
    }