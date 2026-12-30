// Tela: contador e mensagens. Usa SaveReader e Crystal.
(() => {
  const GOAL = 400;
  const STORAGE_KEY = "ffr-resonance-v1";
  const $ = (id) => document.getElementById(id);

  // Formatação

  const formatNumber = (value) => value.toLocaleString("pt-BR");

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

  // Último save aberto, lembrado entre visitas

  function loadSave() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      // A primeira versão guardava uma lista; nesse caso, basta abrir o save de novo.
      return Array.isArray(stored) ? null : stored;
    } catch {
      return null;
    }
  }

  function storeSave(save) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // Sem armazenamento, o total vale só até fechar a página.
    }
  }

  // Desenho

  function remainingText(current) {
    if (!current) return "";
    const left = GOAL - current.res;
    if (left <= 0) return "Conquista alcançada!";
    return left === 1 ? "Falta 1 Resonance." : `Faltam ${formatNumber(left)} Resonances.`;
  }

  function render(current, options) {
    const count = current ? current.res : 0;
    Crystal.paint($("crystal"), Math.min(count, GOAL), options);
    $("total").hidden = !current;
    $("n").textContent = current ? formatNumber(count) : "–";
    $("left").textContent = remainingText(current);
    $("meta").textContent = current
      ? `${slotName(current.file)}, salvo em ${formatDate(current.saved)}, ` +
        `com ${formatHours(current.play)} de jogo. Staggers: ${formatNumber(current.stag)} de 1.000.`
      : "";
  }

  // Ações

  function showMessage(text) {
    $("msg").hidden = !text;
    $("msg").textContent = text;
  }

  async function openFile(files) {
    if (!files.length) return;
    if (files.length > 1) return showMessage("Abra um arquivo de save por vez.");
    const [file] = files;
    try {
      const save = await SaveReader.readSave(file);
      showMessage(save.known ? "" : `${file.name}: o save não traz o contador, então mostro 0.`);
      storeSave(save);
      render(save);
    } catch (error) {
      // O último save válido continua na tela.
      showMessage(`${file.name}: ${error.message}`);
    }
  }

  async function copyPath({ currentTarget: button }) {
    const label = "Copiar";
    try {
      await navigator.clipboard.writeText($("path").textContent);
      button.textContent = "Copiado";
    } catch {
      getSelection().selectAllChildren($("path"));
      button.textContent = "Use Ctrl+C";
    }
    setTimeout(() => (button.textContent = label), 2000);
  }

  $("save-input").addEventListener("change", async ({ target }) => {
    await openFile(target.files);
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
    openFile(event.dataTransfer.files);
  });
  $("copy").addEventListener("click", copyPath);

  Crystal.mount($("crystal"));
  render(loadSave(), { animate: false }); // ao voltar ao site, mostra o total direto
})();
