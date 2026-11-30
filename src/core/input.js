const PREVENT_CODES = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Space",
]);

export class Input {
  constructor(onAnyKey = () => {}) {
    this.keys = new Set();
    this.justPressed = new Set();

    window.addEventListener("keydown", (event) => {
      if (PREVENT_CODES.has(event.code)) event.preventDefault();
      if (!this.keys.has(event.code)) this.justPressed.add(event.code);
      this.keys.add(event.code);
      onAnyKey();
    }, { passive: false });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
      this.justPressed.clear();
    });
  }

  down(...codes) {
    return codes.some((code) => this.keys.has(code));
  }

  pressed(...codes) {
    return codes.some((code) => this.justPressed.has(code));
  }

  endFrame() {
    this.justPressed.clear();
  }
}
