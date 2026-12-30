// Tela: contador, mensagens e idioma. Usa I18n, SaveReader e Crystal.
(() => {
  const GOAL = 400;
  const STAGGER_GOAL = 1000;
  const STORAGE_KEY = "ffr-resonance-v1";
  const { t } = I18n;
  const $ = (id) => document.getElementById(id);

  let current = null;
  let message = null;

  // Formatação

  const formatNumber = (value) => value.toLocaleString(t("locale"), { useGrouping: "always" });

  function formatHours(seconds) {
    const minutes = Math.round(seconds / 60);
    return `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, "0")}`;
  }

  // O save guarda a hora local; UTC aqui evita converter de novo.
  function formatDate(ms) {
    const month = t("locale") === "pt-BR" ? "2-digit" : "short";
    const options = { day: "2-digit", month, hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
    return new Date(ms).toLocaleString(t("locale"), { timeZone: "UTC", ...options });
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

  function remainingText(count) {
    const left = GOAL - count;
    if (left <= 0) return t("done");
    return left === 1 ? t("remainingOne") : t("remaining", { count: formatNumber(left) });
  }

  function renderTexts() {
    $("total").hidden = !current;
    if (current) {
      $("n").textContent = formatNumber(current.res);
      $("left").textContent = remainingText(current.res);
      $("meta").textContent = t("details", {
        slot: slotName(current.file),
        date: formatDate(current.saved),
        hours: formatHours(current.play),
        staggers: formatNumber(current.stag),
        goal: formatNumber(STAGGER_GOAL),
      });
    }
    $("msg").hidden = !message;
    $("msg").textContent = message ? t(message.key, message.values) : "";
  }

  function show(save, options) {
    current = save;
    Crystal.paint($("crystal"), Math.min(save ? save.res : 0, GOAL), options);
    renderTexts();
  }

  // Ações

  function showMessage(key, values) {
    message = key ? { key, values } : null;
    renderTexts();
  }

  async function openFile(files) {
    if (!files.length) return;
    if (files.length > 1) return showMessage("oneFile");
    const [file] = files;
    try {
      const save = await SaveReader.readSave(file);
      showMessage(save.known ? null : "noCounter", { file: file.name });
      storeSave(save);
      show(save);
    } catch (error) {
      // O último save válido continua na tela.
      showMessage(error.message, { file: file.name });
    }
  }

  async function copyPath({ currentTarget: button }) {
    try {
      await navigator.clipboard.writeText($("path").textContent);
      button.textContent = t("copied");
    } catch {
      getSelection().selectAllChildren($("path"));
      button.textContent = t("copyManually");
    }
    setTimeout(() => (button.textContent = t("copy")), 2000);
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

  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => {
      I18n.setLanguage(button.dataset.lang);
      renderTexts();
    });
  });

  I18n.apply();
  Crystal.mount($("crystal"));
  show(loadSave(), { animate: false }); // ao voltar ao site, mostra o total direto
})();
