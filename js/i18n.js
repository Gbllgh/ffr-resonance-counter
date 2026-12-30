// Textos do site em português, inglês e espanhol. Para mudar uma frase, altere aqui.
const I18n = (() => {
  const STORAGE_KEY = "ffr-resonance-lang";

  const TEXTS = {
    pt: {
      locale: "pt-BR",
      title: "Contador de Resonances",
      languages: "Idioma",
      openSave: "Abrir save",
      dropHint: "ou arraste o arquivo GameSaveData até aqui",
      where: "Em seu explorador de arquivos, cole este caminho e entre na pasta:",
      copy: "Copiar",
      copied: "Copiado",
      copyManually: "Use Ctrl+C",
      crystal: "Cristal que se preenche conforme as Resonances usadas",
      remaining: "Faltam {count} Resonances.",
      remainingOne: "Falta 1 Resonance.",
      done: "Conquista alcançada!",
      details: "{slot}, salvo em {date}, com {hours} de jogo. Staggers: {staggers} de {goal}.",
      howTo:
        "GameSaveData0 é o autosave; os outros são os slots manuais. " +
        "Para atualizar o número, salve no jogo e abra o arquivo no site de novo.",
      creditsStart:
        "O save é lido no seu navegador, sem envio e sem alteração. " +
        "Este site só foi possível graças aos projetos",
      creditsAnd: "e",
      creditsInspired: ", que mostram como ler o save do jogo. A ideia foi inspirada no",
      creditsEnd: ". Projeto de fã, sem ligação com a Square Enix.",
      oneFile: "Abra um arquivo de save por vez.",
      noCounter: "{file}: o save não traz o contador, então mostro 0.",
      notSave: "{file}: não é um save do Final Fantasy Resonance.",
      incomplete: "{file}: o arquivo está incompleto.",
      corrupted: "{file}: o arquivo está corrompido ou foi copiado durante o salvamento. Tente de novo.",
      noPlayer: "{file}: não encontrei os dados do jogador.",
      badFormat: "{file}: formato diferente do esperado. O jogo pode ter mudado com uma atualização.",
    },
    en: {
      locale: "en-US",
      title: "Resonance Counter",
      languages: "Language",
      openSave: "Open save",
      dropHint: "or drag your GameSaveData file here",
      where: "In your file explorer, paste this path and open the folder:",
      copy: "Copy",
      copied: "Copied",
      copyManually: "Use Ctrl+C",
      crystal: "Crystal that fills up as Resonances are used",
      remaining: "{count} Resonances to go.",
      remainingOne: "1 Resonance to go.",
      done: "Achievement unlocked!",
      details: "{slot}, saved on {date}, with {hours} of playtime. Staggers: {staggers} of {goal}.",
      howTo:
        "GameSaveData0 is the autosave; the others are the manual slots. " +
        "To update the number, save in the game and open the file here again.",
      creditsStart:
        "Your save is read in your browser. It is never uploaded or changed. " +
        "This site was only possible thanks to",
      creditsAnd: "and",
      creditsInspired: ", which show how to read the game's save. The idea was inspired by",
      creditsEnd: ". Fan project, not affiliated with Square Enix.",
      oneFile: "Open one save file at a time.",
      noCounter: "{file}: this save has no counter, so 0 is shown.",
      notSave: "{file}: this is not a Final Fantasy Resonance save.",
      incomplete: "{file}: the file is incomplete.",
      corrupted: "{file}: the file is corrupted or was copied while the game was saving. Try again.",
      noPlayer: "{file}: the player data was not found.",
      badFormat: "{file}: unexpected format. A game update may have changed it.",
    },
    es: {
      locale: "es",
      title: "Contador de Resonances",
      languages: "Idioma",
      openSave: "Abrir save",
      dropHint: "o arrastra el archivo GameSaveData hasta aquí",
      where: "En tu explorador de archivos, pega esta ruta y entra en la carpeta:",
      copy: "Copiar",
      copied: "Copiado",
      copyManually: "Usa Ctrl+C",
      crystal: "Cristal que se llena según las Resonances usadas",
      remaining: "Faltan {count} Resonances.",
      remainingOne: "Falta 1 Resonance.",
      done: "¡Logro desbloqueado!",
      details: "{slot}, guardado el {date}, con {hours} de juego. Staggers: {staggers} de {goal}.",
      howTo:
        "GameSaveData0 es el autosave; los demás son los slots manuales. " +
        "Para actualizar el número, guarda en el juego y vuelve a abrir el archivo aquí.",
      creditsStart:
        "El save se lee en tu navegador, sin enviarse ni modificarse. " +
        "Este sitio solo fue posible gracias a los proyectos",
      creditsAnd: "y",
      creditsInspired: ", que muestran cómo leer el save del juego. La idea se inspiró en",
      creditsEnd: ". Proyecto de fans, sin relación con Square Enix.",
      oneFile: "Abre un solo archivo de save a la vez.",
      noCounter: "{file}: el save no incluye el contador, así que se muestra 0.",
      notSave: "{file}: no es un save de Final Fantasy Resonance.",
      incomplete: "{file}: el archivo está incompleto.",
      corrupted: "{file}: el archivo está dañado o se copió mientras el juego guardaba. Inténtalo de nuevo.",
      noPlayer: "{file}: no se encontraron los datos del jugador.",
      badFormat: "{file}: formato inesperado. Puede que una actualización del juego lo haya cambiado.",
    },
  };

  let language = initialLanguage();

  // Vale a última escolha; sem ela, o idioma do navegador (inglês se ele não for um dos três).
  function initialLanguage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (Object.hasOwn(TEXTS, saved)) return saved;
    } catch {
      // Sem armazenamento, segue pelo navegador.
    }
    const preferred = navigator.language.slice(0, 2).toLowerCase();
    return Object.hasOwn(TEXTS, preferred) ? preferred : "en";
  }

  /** Texto no idioma atual, com os {campos} preenchidos. Um erro desconhecido vira "badFormat". */
  function t(key, values = {}) {
    const text = TEXTS[language][key] ?? TEXTS[language].badFormat;
    return text.replace(/\{(\w+)\}/g, (_, name) => values[name]);
  }

  /** Escreve os textos fixos da página: data-i18n no conteúdo, data-i18n-label no aria-label. */
  function apply() {
    document.documentElement.lang = t("locale");
    document.title = t("title");
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-label]").forEach((element) => {
      element.setAttribute("aria-label", t(element.dataset.i18nLabel));
    });
    document.querySelectorAll("[data-lang]").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.lang === language);
    });
  }

  function setLanguage(next) {
    language = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Sem armazenamento, a escolha vale só até fechar a página.
    }
    apply();
  }

  return { t, apply, setLanguage };
})();
