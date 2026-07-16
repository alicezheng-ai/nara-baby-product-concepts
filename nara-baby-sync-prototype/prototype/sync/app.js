(() => {
  "use strict";

  const CLIENTS = {
    alice: { name: "Alice" },
    theo: { name: "Theo" },
  };

  const DEMO_TIME = {
    startedAt: "3:07 AM",
    canonicalEnd: "5:02 AM",
    staleEnd: "5:08 AM",
  };

  const initialClientState = () => ({
    online: true,
    localSession: null,
    queuedFinalize: null,
    message: "Ready to start.",
  });

  let state = createInitialState();
  let demoRunning = false;
  let toastTimer = null;
  let conflictClientId = null;

  const elements = {
    runOnlineDemo: document.querySelector("#run-online-demo"),
    runOfflineDemo: document.querySelector("#run-offline-demo"),
    resetDemo: document.querySelector("#reset-demo"),
    clearLog: document.querySelector("#clear-log"),
    eventLog: document.querySelector("#event-log"),
    modal: document.querySelector("#conflict-modal"),
    conflictMessage: document.querySelector("#conflict-message"),
    canonicalEndTime: document.querySelector("#canonical-end-time"),
    keepCanonical: document.querySelector("#keep-canonical"),
    editCanonical: document.querySelector("#edit-canonical"),
    toast: document.querySelector("#toast"),
  };

  function createInitialState() {
    return {
      serverSession: null,
      clients: {
        alice: initialClientState(),
        theo: initialClientState(),
      },
      history: [],
      log: [],
      sequence: 0,
    };
  }

  function cloneSession(session) {
    return session ? JSON.parse(JSON.stringify(session)) : null;
  }

  function nextRequestId(prefix) {
    state.sequence += 1;
    return `${prefix}_${String(state.sequence).padStart(3, "0")}`;
  }

  function addLog(message) {
    const item = {
      id: nextRequestId("event"),
      time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" }),
      message,
    };
    state.log.unshift(item);
    renderLog();
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    elements.toast.textContent = message;
    elements.toast.hidden = false;
    toastTimer = window.setTimeout(() => {
      elements.toast.hidden = true;
    }, 3400);
  }

  function setDemoControlsDisabled(disabled) {
    demoRunning = disabled;
    elements.runOnlineDemo.disabled = disabled;
    elements.runOfflineDemo.disabled = disabled;
    elements.resetDemo.disabled = disabled;
  }

  function pulseClient(clientId) {
    const phone = document.querySelector(`.phone[data-client="${clientId}"]`);
    phone.classList.remove("is-pulsing");
    window.requestAnimationFrame(() => phone.classList.add("is-pulsing"));
    window.setTimeout(() => phone.classList.remove("is-pulsing"), 900);
  }

  function startSession(clientId) {
    const actor = CLIENTS[clientId].name;
    const client = state.clients[clientId];

    if (!client.online) {
      client.message = "Reconnect before starting a shared session.";
      showToast(`${actor}'s phone is offline.`);
      render();
      return;
    }

    if (state.serverSession) {
      client.message = "A shared sleep session already exists.";
      syncClientFromServer(clientId, "Existing session loaded from the server.");
      render();
      return;
    }

    state.serverSession = {
      sessionId: "sleep_demo_01JABC123",
      activityType: "sleep",
      status: "active",
      startedAt: DEMO_TIME.startedAt,
      endedAt: null,
      version: 1,
      startedBy: actor,
      finalizedBy: null,
      editedBy: null,
      lastRequestId: nextRequestId("start"),
    };

    state.history.push({
      type: "started",
      by: actor,
      value: DEMO_TIME.startedAt,
      version: 1,
    });

    addLog(`${actor} started one shared sleep session at ${DEMO_TIME.startedAt}.`);
    syncAllOnlineClients(`${actor} started the shared sleep session.`);
    pulseClient(clientId);
    showToast("One session ID is now shared across both online devices.");
    render();
  }

  function finalizeSession(clientId, endTime = DEMO_TIME.canonicalEnd) {
    const client = state.clients[clientId];
    const actor = CLIENTS[clientId].name;
    const local = client.localSession;

    if (!local || local.status !== "active") {
      client.message = "There is no active local session to end.";
      render();
      return;
    }

    const request = {
      requestId: nextRequestId("finalize"),
      sessionId: local.sessionId,
      expectedVersion: local.version,
      endedAt: endTime,
      actor,
    };

    if (!client.online) {
      client.queuedFinalize = request;
      client.message = `Finalize queued offline for ${endTime}. It will reconcile on reconnect.`;
      addLog(`${actor}'s offline phone queued a finalize request for ${endTime}.`);
      showToast("Action queued locally. The server has not accepted it.");
      render();
      return;
    }

    processFinalizeRequest(clientId, request);
  }

  function processFinalizeRequest(clientId, request) {
    const server = state.serverSession;
    const client = state.clients[clientId];
    const actor = CLIENTS[clientId].name;

    if (!server || request.sessionId !== server.sessionId) {
      client.message = "The local session no longer matches the shared record.";
      addLog(`${actor}'s request was rejected because the session identity did not match.`);
      render();
      return;
    }

    if (server.status === "finalized") {
      client.localSession = cloneSession(server);
      client.queuedFinalize = null;
      client.message = `${server.finalizedBy} already finalized this session at ${server.endedAt}.`;
      addLog(`${actor}'s stale finalize request was not applied. The canonical version ${server.version} was returned.`);
      openConflictModal(clientId);
      render();
      return;
    }

    if (request.expectedVersion !== server.version) {
      client.localSession = cloneSession(server);
      client.queuedFinalize = null;
      client.message = `This device had version ${request.expectedVersion}; the server returned version ${server.version}.`;
      addLog(`${actor}'s stale version was rejected and reconciled to the canonical record.`);
      openConflictModal(clientId);
      render();
      return;
    }

    server.status = "finalized";
    server.endedAt = request.endedAt;
    server.finalizedBy = actor;
    server.version += 1;
    server.lastRequestId = request.requestId;

    state.history.push({
      type: "finalized",
      by: actor,
      value: request.endedAt,
      version: server.version,
    });

    addLog(`${actor} finalized the session at ${request.endedAt}. Server version is now ${server.version}.`);
    syncAllOnlineClients(`${actor} saved the session at ${request.endedAt}. The timer closed on this device.`);
    pulseClient(clientId);
    showToast(`Saved once by ${actor}. Every online device now shows the finalized record.`);
    render();
  }

  function editCanonicalRecord(clientId, endTime) {
    const server = state.serverSession;
    if (!server || server.status !== "finalized") {
      return;
    }

    const actor = CLIENTS[clientId].name;
    const previousEnd = server.endedAt;
    server.endedAt = endTime;
    server.editedBy = actor;
    server.version += 1;
    server.lastRequestId = nextRequestId("edit");

    state.history.push({
      type: "edited",
      by: actor,
      from: previousEnd,
      value: endTime,
      version: server.version,
    });

    addLog(`${actor} explicitly edited the saved end time from ${previousEnd} to ${endTime}. Version ${server.version}.`);
    syncAllOnlineClients(`${actor} intentionally edited the finalized end time to ${endTime}.`);
    closeConflictModal();
    showToast("The time changed through an explicit edit, not a second finalization.");
    render();
  }

  function syncClientFromServer(clientId, message) {
    const client = state.clients[clientId];
    if (!client.online) {
      return;
    }
    client.localSession = cloneSession(state.serverSession);
    client.message = message || "Synced with the canonical record.";
  }

  function syncAllOnlineClients(message) {
    Object.keys(state.clients).forEach((clientId) => {
      const client = state.clients[clientId];
      if (client.online) {
        client.localSession = cloneSession(state.serverSession);
        client.queuedFinalize = null;
        client.message = message;
        pulseClient(clientId);
      }
    });
  }

  function toggleConnection(clientId) {
    const client = state.clients[clientId];
    const actor = CLIENTS[clientId].name;
    client.online = !client.online;

    if (!client.online) {
      client.message = "Offline. This device may become stale while another caregiver continues.";
      addLog(`${actor}'s phone went offline.`);
      showToast(`${actor}'s phone is now offline.`);
      render();
      return;
    }

    addLog(`${actor}'s phone reconnected.`);

    if (client.queuedFinalize) {
      const queued = { ...client.queuedFinalize };
      client.queuedFinalize = null;
      client.message = "Reconnected. Reconciling the queued action…";
      render();
      window.setTimeout(() => processFinalizeRequest(clientId, queued), 260);
      return;
    }

    syncClientFromServer(clientId, "Reconnected and refreshed from the canonical record.");
    showToast(`${actor}'s phone refreshed from the server.`);
    render();
  }

  function refreshClient(clientId) {
    const client = state.clients[clientId];
    const actor = CLIENTS[clientId].name;

    if (!client.online) {
      client.message = "Cannot refresh while offline.";
      showToast(`${actor}'s phone is offline.`);
      render();
      return;
    }

    syncClientFromServer(clientId, "Manually refreshed from the canonical record.");
    addLog(`${actor} manually refreshed the shared session.`);
    pulseClient(clientId);
    render();
  }

  function openConflictModal(clientId) {
    const server = state.serverSession;
    conflictClientId = clientId;
    elements.conflictMessage.textContent = `${server.finalizedBy} finalized the shared session at ${server.endedAt}. The server returned that canonical record instead of accepting a second save from ${CLIENTS[clientId].name}.`;
    elements.canonicalEndTime.textContent = server.endedAt;
    elements.editCanonical.textContent = `Edit to ${DEMO_TIME.staleEnd}`;
    elements.modal.hidden = false;
    elements.keepCanonical.focus();
  }

  function closeConflictModal() {
    elements.modal.hidden = true;
    conflictClientId = null;
  }

  function resetState({ logReset = true } = {}) {
    state = createInitialState();
    closeConflictModal();
    if (!logReset) {
      addLog("Prototype reset.");
    }
    render();
  }

  function wait(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  async function runOnlineDemo() {
    setDemoControlsDisabled(true);
    resetState();
    addLog("Online sync demo started.");
    await wait(450);
    startSession("alice");
    await wait(1050);
    finalizeSession("theo", DEMO_TIME.canonicalEnd);
    await wait(650);
    showToast("Result: both online phones show the same finalized version.");
    setDemoControlsDisabled(false);
  }

  async function runOfflineDemo() {
    setDemoControlsDisabled(true);
    resetState();
    addLog("Offline recovery demo started.");
    await wait(400);
    startSession("alice");
    await wait(750);
    toggleConnection("alice");
    await wait(750);
    finalizeSession("theo", DEMO_TIME.canonicalEnd);
    await wait(900);
    finalizeSession("alice", DEMO_TIME.staleEnd);
    await wait(900);
    toggleConnection("alice");
    await wait(550);
    setDemoControlsDisabled(false);
  }

  function render() {
    renderClient("alice");
    renderClient("theo");
    renderServer();
    renderLog();
  }

  function renderClient(clientId) {
    const client = state.clients[clientId];
    const phone = document.querySelector(`.phone[data-client="${clientId}"]`);
    const session = client.localSession;

    phone.dataset.online = String(client.online);
    phone.querySelector(".connection-text").textContent = client.online ? "Online" : "Offline";

    const status = phone.querySelector('[data-field="status"]');
    const time = phone.querySelector('[data-field="time"]');
    const sessionId = phone.querySelector('[data-field="session-id"]');
    const version = phone.querySelector('[data-field="version"]');
    const message = phone.querySelector('[data-field="message"]');
    const localState = phone.querySelector('[data-field="local-state"]');
    const startButton = phone.querySelector('[data-action="start"]');
    const finalizeButton = phone.querySelector('[data-action="finalize"]');

    if (!session) {
      status.textContent = "No active session";
      time.textContent = "—";
      sessionId.textContent = "—";
      version.textContent = "—";
      localState.textContent = client.online ? "Empty · Online" : "Empty · Offline";
      startButton.disabled = demoRunning || !client.online || Boolean(state.serverSession);
      finalizeButton.disabled = true;
    } else {
      const pending = Boolean(client.queuedFinalize);
      const isActive = session.status === "active";
      status.textContent = pending
        ? "Finalize queued locally"
        : isActive
          ? "Active shared session"
          : `Finalized by ${session.finalizedBy}`;
      time.textContent = isActive
        ? `${session.startedAt} → running`
        : `${session.startedAt} → ${session.endedAt}`;
      sessionId.textContent = session.sessionId;
      version.textContent = `v${session.version}`;
      localState.textContent = `${pending ? "Pending" : session.status} · v${session.version} · ${client.online ? "Online" : "Offline"}`;
      startButton.disabled = true;
      finalizeButton.disabled = demoRunning || !isActive || pending;
    }

    message.textContent = client.message;
  }

  function renderServer() {
    const session = state.serverSession;
    const status = document.querySelector('[data-server-field="status"]');

    if (!session) {
      status.textContent = "Empty";
      status.dataset.status = "empty";
      setServerField("session-id", "—");
      setServerField("started-at", "—");
      setServerField("ended-at", "—");
      setServerField("finalized-by", "—");
      setServerField("version", "—");
      setServerField("invariant", "No session yet");
      return;
    }

    status.textContent = session.status;
    status.dataset.status = session.status;
    setServerField("session-id", session.sessionId);
    setServerField("started-at", session.startedAt);
    setServerField("ended-at", session.endedAt || "Still active");
    setServerField("finalized-by", session.finalizedBy || "Not yet");
    setServerField("version", `v${session.version}`);
    setServerField(
      "invariant",
      session.status === "active"
        ? "One active session identity is shared across devices."
        : `One finalized record: ${session.endedAt}, version ${session.version}.`
    );
  }

  function setServerField(field, value) {
    document.querySelector(`[data-server-field="${field}"]`).textContent = value;
  }

  function renderLog() {
    if (!elements.eventLog) {
      return;
    }

    elements.eventLog.innerHTML = "";
    if (state.log.length === 0) {
      const empty = document.createElement("li");
      empty.className = "event-log__empty";
      empty.textContent = "Actions will appear here.";
      elements.eventLog.appendChild(empty);
      return;
    }

    state.log.forEach((entry) => {
      const item = document.createElement("li");
      const time = document.createElement("time");
      time.textContent = entry.time;
      const text = document.createElement("span");
      text.textContent = entry.message;
      item.append(time, text);
      elements.eventLog.appendChild(item);
    });
  }

  document.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton || demoRunning) {
      return;
    }

    const { action, client } = actionButton.dataset;
    if (!client) {
      return;
    }

    if (action === "start") startSession(client);
    if (action === "finalize") finalizeSession(client, DEMO_TIME.canonicalEnd);
    if (action === "toggle-connection") toggleConnection(client);
    if (action === "refresh") refreshClient(client);
  });

  elements.runOnlineDemo.addEventListener("click", runOnlineDemo);
  elements.runOfflineDemo.addEventListener("click", runOfflineDemo);
  elements.resetDemo.addEventListener("click", () => resetState({ logReset: false }));
  elements.clearLog.addEventListener("click", () => {
    state.log = [];
    renderLog();
  });

  elements.keepCanonical.addEventListener("click", () => {
    const clientId = conflictClientId;
    if (clientId) {
      state.clients[clientId].localSession = cloneSession(state.serverSession);
      state.clients[clientId].message = `Using ${state.serverSession.finalizedBy}'s saved record at ${state.serverSession.endedAt}.`;
      addLog(`${CLIENTS[clientId].name} accepted the canonical finalized record.`);
    }
    closeConflictModal();
    showToast("The stale timer was replaced by the saved record.");
    render();
  });

  elements.editCanonical.addEventListener("click", () => {
    if (conflictClientId) {
      editCanonicalRecord(conflictClientId, DEMO_TIME.staleEnd);
    }
  });

  elements.modal.addEventListener("click", (event) => {
    if (event.target === elements.modal) {
      closeConflictModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !elements.modal.hidden) {
      closeConflictModal();
    }
  });

  render();
})();
