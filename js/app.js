// Tela: contador, ritmo e histórico. Usa SaveReader, Stats e Crystal.
(() => {
  const GOAL = 400;
  // Mudar a chave ou os campos salvos apaga o histórico de quem já usa o site.
  const STORAGE_KEY = "ffr-resonance-v1";
  const $ = (id) => document.getElementById(id);

  let saves = loadHistory();
  let undoSaves = null;

  // Formatação

  const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt()};`);
  const formatNumber = (value, digits = 0) =>
    value.toLocaleString("pt-BR", { maximumFractionDigits: digits });

  function formatHours(seconds) {
    const minutes = Math.round(seconds / 60);
    return `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, "0")}`;
  }

  // O save guarda a hora local; UTC aqui evita converter de novo.
  function formatDate(ms) {
    const options = { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" };
    return new Date(ms).toLocaleString("pt-BR", { timeZone: "UTC", ...options });
  }

  function slotName(fileName) {
    const match = /GameSaveData(\d+)/i.exec(fileName);
    if (!match) return fileName;
    const slot = Number(match[1]);
    return slot ? `Slot ${slot}` : "Autosave";
  }

  // Histórico

  function loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function setHistory(next, { undoable = false } = {}) {
    undoSaves = undoable ? saves : null;
    saves = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saves));
    } catch {
      // Sem armazenamento, o histórico vale só até fechar a página.
    }
    render();
  }

  // Desenho

  function remainingText(current) {
    if (!current) return "Abra seu save para ver o total.";
    const left = GOAL - current.res;
    if (left <= 0) return `Meta de ${GOAL} alcançada.`;
    return left === 1 ? "Falta 1 Resonance." : `Faltam ${formatNumber(left)} Resonances.`;
  }

  function renderCounter(current) {
    const count = current ? current.res : 0;
    Crystal.paint($("crystal"), Math.min(count, GOAL));
    $("n").textContent = current ? formatNumber(count) : "–";
    $("left").textContent = remainingText(current);
    $("meta").textContent = current
      ? `${slotName(current.file)}, salvo em ${formatDate(current.saved)}, ` +
        `com ${formatHours(current.play)} de jogo. Staggers: ${formatNumber(current.stag)} de 1.000.`
      : "";
  }

  function renderPace(current) {
    const pace = Stats.pace(saves);
    if (!pace) {
      const hint = saves.length
        ? "Abra outro save, mais antigo ou mais novo, para calcular o ritmo."
        : "Histórico vazio.";
      $("facts").innerHTML = `<p class="muted">${hint}</p>`;
      return;
    }
    const facts = [[formatNumber(pace, 1), "Resonances por hora de jogo"]];
    if (current.res < GOAL) {
      const seconds = ((GOAL - current.res) / pace) * 3600;
      facts.push([formatHours(seconds), `de jogo até ${GOAL}, nesse ritmo`]);
    }
    $("facts").innerHTML = facts
      .map(([value, label]) => `<div><b>${value}</b><span>${label}</span></div>`)
      .join("");
  }

  function rowHtml(save, previous) {
    const name = escapeHtml(slotName(save.file));
    const date = formatDate(save.saved);
    const gain = previous ? save.res - previous.res : 0;
    const width = Math.min(100, (save.res / GOAL) * 100);
    return `<li>
      <div>${name}<small>${date}, ${formatHours(save.play)}</small></div>
      <div class="bar"><i style="width:${width}%"></i></div>
      <div class="v">${formatNumber(save.res)}${gain > 0 ? `<small>+${formatNumber(gain)}</small>` : ""}</div>
      <button data-index="${saves.indexOf(save)}" aria-label="Remover ${name} de ${date}">×</button>
    </li>`;
  }

  function renderHistory() {
    const ordered = Stats.byPlayTime(saves);
    $("hist").hidden = !saves.length && !undoSaves;
    $("undo").hidden = !undoSaves;
    $("clear").hidden = !saves.length;
    $("rows").innerHTML = ordered
      .map((save, i) => rowHtml(save, ordered[i - 1]))
      .reverse()
      .join("");
  }

  function render() {
    const current = Stats.latest(saves);
    renderCounter(current);
    renderPace(current);
    renderHistory();
  }

  // Ações

  async function openFiles(files) {
    const messages = [];
    let next = saves;
    for (const file of files) {
      try {
        const save = await SaveReader.readSave(file);
        if (!save.known) messages.push(`${file.name}: o save não traz o contador, então mostro 0.`);
        next = Stats.merge(next, save);
      } catch (error) {
        messages.push(`${file.name}: ${error.message}`);
      }
    }
    $("msg").hidden = !messages.length;
    $("msg").textContent = messages.join("\n");
    setHistory(next);
  }

  async function copyPath({ currentTarget: button }) {
    const label = "Copiar caminho";
    try {
      await navigator.clipboard.writeText($("path").textContent);
      button.textContent = "Copiado";
    } catch {
      getSelection().selectAllChildren($("path"));
      button.textContent = "Selecionado, use Ctrl+C";
    }
    setTimeout(() => (button.textContent = label), 2000);
  }

  $("save-input").addEventListener("change", async ({ target }) => {
    await openFiles([...target.files]);
    target.value = ""; // permite abrir o mesmo arquivo de novo
  });
  addEventListener("dragover", (event) => {
    event.preventDefault();
    $("drop").classList.add("over");
  });
  addEventListener("dragleave", (event) => {
    if (!event.relatedTarget) $("drop").classList.remove("over");
  });
  addEventListener("drop", (event) => {
    event.preventDefault();
    $("drop").classList.remove("over");
    openFiles([...event.dataTransfer.files]);
  });
  $("rows").addEventListener("click", ({ target }) => {
    const button = target.closest("button");
    if (!button) return;
    const index = Number(button.dataset.index);
    setHistory(
      saves.filter((_, i) => i !== index),
      { undoable: true },
    );
  });
  $("clear").addEventListener("click", () => setHistory([], { undoable: true }));
  $("undo").addEventListener("click", () => setHistory(undoSaves));
  $("copy").addEventListener("click", copyPath);

  Crystal.mount($("crystal"));
  render();
})();
