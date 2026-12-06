// accordion.js

/**
 * Универсальный аккордеон.
 *
 * @param {string|HTMLElement} container - селектор или элемент, внутри которого ищем аккордеоны.
 * @param {Object} options - настройки.
 * @param {string} [options.itemSelector='.accordion-item'] - обёртка одного пункта.
 * @param {string} [options.headerSelector='.accordion-header'] - кликабельная шапка.
 * @param {string} [options.contentSelector='.accordion-content'] - скрываемый блок.
 * @param {boolean} [options.single=false] - true: открыт только один пункт за раз.
 * @param {boolean} [options.collapsible=true] - true: открытый пункт можно закрыть повторным кликом.
 * @param {boolean} [options.openFirst=false] - true: первый пункт открыт при инициализации.
 * @param {number} [options.duration=300] - длительность анимации в мс.
 * @param {string} [options.activeClass='is-open'] - класс открытого пункта.
 * @returns {{ destroy: Function, open: Function, close: Function, toggle: Function }}
 */
export function initAccordion(container, options = {}) {
  console.log("скрипт аккордеона в работе");
  const root =
    typeof container === "string"
      ? document.querySelector(container)
      : container;
  if (!root) {
    console.warn("initAccordion: контейнер не найден");
    return null;
  }

  const {
    itemSelector = ".accordion-item",
    headerSelector = ".accordion-header",
    contentSelector = ".accordion-content",
    single = false,
    collapsible = true,
    openFirst = false,
    duration = 300,
    activeClass = "is-open",
  } = options;

  const items = Array.from(root.querySelectorAll(itemSelector));

  // Готовим контент: сбрасываем inline-стили и прячем всё по умолчанию
  items.forEach((item) => {
    const content = item.querySelector(contentSelector);
    if (!content) return;
    content.style.overflow = "hidden";
    content.style.transition = `height ${duration}ms ease`;
    content.style.height = "0px";
  });

  function openItem(item) {
    const content = item.querySelector(contentSelector);
    if (!content || item.classList.contains(activeClass)) return;

    if (single) {
      items.forEach((other) => {
        if (other !== item) closeItem(other);
      });
    }

    item.classList.add(activeClass);
    content.style.height = content.scrollHeight + "px";

    const onEnd = (e) => {
      if (e.target !== content) return;
      content.style.height = "auto"; // чтобы переживал изменение контента
      content.removeEventListener("transitionend", onEnd);
    };
    content.addEventListener("transitionend", onEnd);
  }

  function closeItem(item) {
    const content = item.querySelector(contentSelector);
    if (!content || !item.classList.contains(activeClass)) return;

    content.style.height = content.scrollHeight + "px"; // фиксируем высоту перед анимацией
    requestAnimationFrame(() => {
      content.style.height = "0px";
      item.classList.remove(activeClass);
    });
  }

  function toggleItem(item) {
    if (item.classList.contains(activeClass)) {
      if (collapsible) closeItem(item);
    } else {
      openItem(item);
    }
  }

  // Делегирование клика — работает и с динамически добавленными пунктами
  function onClick(e) {
    const header = e.target.closest(headerSelector);
    if (!header || !root.contains(header)) return;
    const item = header.closest(itemSelector);
    if (item) toggleItem(item);
  }

  root.addEventListener("click", onClick);

  if (openFirst && items[0]) openItem(items[0]);

  // Публичный API
  return {
    destroy() {
      root.removeEventListener("click", onClick);
      items.forEach((item) => {
        const content = item.querySelector(contentSelector);
        if (content) {
          content.style.height = "";
          content.style.overflow = "";
          content.style.transition = "";
        }
        item.classList.remove(activeClass);
      });
    },
    open: openItem,
    close: closeItem,
    toggle: toggleItem,
    get items() {
      return items;
    },
  };
}
