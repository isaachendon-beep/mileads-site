(function () {
  document.querySelectorAll("[data-compare]").forEach(function (root) {
    var before = root.querySelector("[data-compare-before]");
    var inner = root.querySelector("[data-compare-before-inner]");
    var handle = root.querySelector("[data-compare-handle]");
    var range = root.querySelector("[data-compare-range]");
    if (!before || !range) return;

    function syncInnerWidth() {
      if (inner) inner.style.width = root.clientWidth + "px";
    }

    function setSplit(value) {
      var pct = Math.max(0, Math.min(100, Number(value)));
      before.style.width = pct + "%";
      if (handle) handle.style.left = pct + "%";
      range.value = String(pct);
      syncInnerWidth();
    }

    range.addEventListener("input", function () {
      setSplit(range.value);
    });

    function fromPointer(event) {
      var rect = root.getBoundingClientRect();
      var x = (event.touches ? event.touches[0].clientX : event.clientX) - rect.left;
      setSplit((x / rect.width) * 100);
    }

    root.addEventListener("pointerdown", function (event) {
      root.setPointerCapture(event.pointerId);
      fromPointer(event);
    });
    root.addEventListener("pointermove", function (event) {
      if (event.buttons) fromPointer(event);
    });
    window.addEventListener("resize", syncInnerWidth);

    setSplit(range.value || 50);
  });
})();
