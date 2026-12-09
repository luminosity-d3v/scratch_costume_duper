(() => {
  const buttonId = "scratch-costume-duplicator";
  const addCostumePattern = /choose.*costume/i;
  let enabled = false;
  let selectedCostume;
  let selectedCostumeSignature;
  let duplicating = false;

  function getAddCostumeButton() {
    return [...document.querySelectorAll("[aria-label], [title]")].find((element) => {
      const label = `${element.getAttribute("aria-label") || ""} ${element.getAttribute("title") || ""}`;
      return addCostumePattern.test(label);
    });
  }

  function getSelectedCostume() {
    return document.querySelector(
      '[aria-selected="true"][class*="costume"], [class*="costume-list-item_is-selected"]'
    );
  }

  function getOptionsButton(costume) {
    return [...costume.querySelectorAll("button, [role='button']")].find((element) => {
      const label = `${element.getAttribute("aria-label") || ""} ${element.getAttribute("title") || ""}`;
      return /costume options|more options/i.test(label);
    });
  }

  function getCostumeSignature(costume) {
    return [...costume.querySelectorAll("img")]
      .map((image) => `${image.currentSrc || image.src}|${image.srcset}`)
      .join(";");
  }

  function duplicateSelectedCostume(button, onComplete = () => {}) {
    const costume = getSelectedCostume();
    const optionsButton = costume && getOptionsButton(costume);

    if (!costume || !optionsButton) {
      button.title = "Select a costume before enabling automatic duplication";
      onComplete(false);
      return;
    }

    duplicating = true;
    optionsButton.click();
    requestAnimationFrame(() => {
      const duplicateOption = [...document.querySelectorAll("button, [role='menuitem']")].find(
        (element) => element.textContent.trim().toLowerCase() === "duplicate"
      );

      if (duplicateOption) {
        duplicateOption.click();
        button.title = enabled
          ? "Automatic duplication is on; click to turn it off"
          : "Automatic duplication is off; click to turn it on";
      } else {
        button.title = "Could not find Scratch's Duplicate option";
      }
      window.setTimeout(() => {
        duplicating = false;
        const selected = getSelectedCostume();
        selectedCostume = selected;
        selectedCostumeSignature = selected && getCostumeSignature(selected);
        onComplete(Boolean(duplicateOption));
      }, 250);
    });
  }

  function watchSelectedCostume() {
    if (!enabled || duplicating) return;

    const selected = getSelectedCostume();
    if (!selected) return;
    const signature = getCostumeSignature(selected);

    if (selected !== selectedCostume) {
      selectedCostume = selected;
      selectedCostumeSignature = signature;
      return;
    }

    if (signature !== selectedCostumeSignature) {
      selectedCostumeSignature = signature;
      const button = document.getElementById(buttonId);
      if (button) duplicateSelectedCostume(button);
    }
  }

  function addButton() {
    const addCostumeButton = getAddCostumeButton();
    if (!addCostumeButton || document.getElementById(buttonId)) return;

    const button = document.createElement("button");
    button.id = buttonId;
    button.type = "button";
    button.textContent = "⧉";
    button.title = "Automatically duplicate the selected costume when it changes";
    button.setAttribute("aria-label", "Enable automatic costume duplication");
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      enabled = !enabled;
      button.title = enabled
        ? "Automatic duplication is on; click to turn it off"
        : "Automatic duplication is off; click to turn it on";
      button.setAttribute(
        "aria-label",
        `${enabled ? "Disable" : "Enable"} automatic costume duplication`
      );
      button.setAttribute("aria-pressed", String(enabled));
      button.classList.toggle("scratch-costume-duplicator-on", enabled);
      if (enabled) {
        duplicateSelectedCostume(button);
      } else {
        selectedCostume = undefined;
        selectedCostumeSignature = undefined;
      }
    });
    addCostumeButton.parentElement.insertBefore(button, addCostumeButton.nextSibling);
  }

  new MutationObserver(() => {
    addButton();
    watchSelectedCostume();
  }).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["src", "srcset", "style"]
  });
  addButton();
})();
