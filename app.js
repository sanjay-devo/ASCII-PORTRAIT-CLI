(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const fileInput = $("fileInput");
  const uploadArea = $("uploadArea");
  const sourcePreview = $("sourcePreview");
  const sourceImage = $("sourceImage");
  const convertButton = $("convertButton");
  const emptyState = $("emptyState");
  const resultWrap = $("resultWrap");
  const asciiOutput = $("asciiOutput");
  const resultStatus = $("resultStatus");
  const toast = $("toast");
  const sets = {
    classic: "@#S%?*+;:,. ",
    dense: "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,^'. ",
    simple: "#@%+=-:. ",
    blocks: "█▓▒░ "
  };

  let selectedFile = null;
  let imageUrl = null;
  let currentAscii = "";
  let toastTimer = null;

  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  function setStatus(message) {
    resultStatus.textContent = message;
  }

  function openPicker() {
    fileInput.click();
  }

  uploadArea.addEventListener("click", openPicker);
  $("changeImage").addEventListener("click", openPicker);
  fileInput.addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (file) loadFile(file);
  });

  ["dragenter", "dragover"].forEach((name) => {
    uploadArea.addEventListener(name, (event) => {
      event.preventDefault();
      uploadArea.classList.add("dragover");
    });
  });
  ["dragleave", "drop"].forEach((name) => {
    uploadArea.addEventListener(name, (event) => {
      event.preventDefault();
      uploadArea.classList.remove("dragover");
    });
  });
  uploadArea.addEventListener("drop", (event) => {
    const file = event.dataTransfer && event.dataTransfer.files[0];
    if (file) loadFile(file);
  });

  function loadFile(file) {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      notify("Choose a JPG, PNG or WEBP image.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      notify("This image is larger than 15 MB.");
      return;
    }
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    selectedFile = file;
    imageUrl = URL.createObjectURL(file);
    sourceImage.src = imageUrl;
    $("fileName").textContent = file.name;
    $("fileDetails").textContent = formatBytes(file.size);
    sourcePreview.classList.remove("hidden");
    uploadArea.classList.add("hidden");
    convertButton.disabled = false;
    resultWrap.classList.add("hidden");
    emptyState.classList.remove("hidden");
    currentAscii = "";
    $("characterCount").textContent = "0 characters";
    setStatus("Ready to convert");
    sourceImage.onload = () => notify("Photo ready. Adjust settings and convert.");
    fileInput.value = "";
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function readSettings() {
    return {
      width: Number($("widthRange").value),
      contrast: Number($("contrastRange").value) / 100,
      brightness: Number($("brightnessRange").value) / 100,
      invert: $("invertToggle").checked,
      chars: sets[$("characterSet").value] || sets.classic
    };
  }

  function convertImage() {
    if (!selectedFile || !sourceImage.complete || !sourceImage.naturalWidth) {
      notify("Choose a photo first.");
      return;
    }
    const settings = readSettings();
    convertButton.disabled = true;
    convertButton.querySelector("span").textContent = "Converting…";
    setStatus("Processing locally");

    requestAnimationFrame(() => {
      try {
        const width = settings.width;
        const aspect = sourceImage.naturalHeight / sourceImage.naturalWidth;
        const height = Math.max(1, Math.round(width * aspect * 0.48));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        context.drawImage(sourceImage, 0, 0, width, height);
        const pixels = context.getImageData(0, 0, width, height).data;
        const chars = settings.chars;
        const maxIndex = chars.length - 1;
        const lines = [];

        for (let y = 0; y < height; y++) {
          let line = "";
          for (let x = 0; x < width; x++) {
            const index = (y * width + x) * 4;
            const alpha = pixels[index + 3] / 255;
            let luminance = (0.2126 * pixels[index] + 0.7152 * pixels[index + 1] + 0.0722 * pixels[index + 2]) * alpha + 255 * (1 - alpha);
            luminance = ((luminance - 128) * settings.contrast) + 128;
            luminance = Math.max(0, Math.min(255, luminance * settings.brightness));
            if (settings.invert) luminance = 255 - luminance;
            const charIndex = Math.round((luminance / 255) * maxIndex);
            line += chars[charIndex];
          }
          lines.push(line);
        }

        currentAscii = lines.join("\n");
        asciiOutput.textContent = currentAscii;
        emptyState.classList.add("hidden");
        resultWrap.classList.remove("hidden");
        $("resultDimensions").textContent = width + " × " + height + " characters";
        $("characterCount").textContent = currentAscii.length.toLocaleString() + " characters";
        setStatus("Conversion complete");
        notify("Your ASCII portrait is ready.");
      } catch (error) {
        console.error(error);
        setStatus("Conversion failed");
        notify("Could not process this image. Try another file.");
      } finally {
        convertButton.disabled = !selectedFile;
        convertButton.querySelector("span").textContent = "Convert to ASCII";
      }
    });
  }

  convertButton.addEventListener("click", convertImage);

  ["widthRange", "contrastRange", "brightnessRange"].forEach((id) => {
    $(id).addEventListener("input", () => {
      const valueId = id.replace("Range", "Value");
      const suffix = id === "widthRange" ? "" : "%";
      $(valueId).textContent = $(id).value + suffix;
    });
  });

  $("copyButton").addEventListener("click", async () => {
    if (!currentAscii) return;
    try {
      await navigator.clipboard.writeText(currentAscii);
      notify("ASCII portrait copied.");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(asciiOutput);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notify("Select and copy the highlighted text.");
    }
  });

  $("downloadTxt").addEventListener("click", () => {
    if (!currentAscii) return;
    downloadBlob(new Blob([currentAscii], { type: "text/plain;charset=utf-8" }), "ascii-portrait.txt");
  });

  $("downloadPng").addEventListener("click", () => {
    if (!currentAscii) return;
    const lines = currentAscii.split("\n");
    const fontSize = 8;
    const lineHeight = 9;
    const padding = 24;
    const maxWidth = Math.max(...lines.map((line) => line.length));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, maxWidth * fontSize * 0.61 + padding * 2);
    canvas.height = Math.max(1, lines.length * lineHeight + padding * 2);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#111111";
    ctx.font = fontSize + "px monospace";
    ctx.textBaseline = "top";
    lines.forEach((line, index) => ctx.fillText(line, padding, padding + index * lineHeight));
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, "ascii-portrait.png");
      else notify("PNG export failed.");
    }, "image/png");
  });

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(filename + " downloaded.");
  }

  const themeButton = $("themeToggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(dark, persist) {
    document.body.classList.toggle("dark", dark);
    themeMeta.content = dark ? "#000000" : "#fcfcfc";
    themeButton.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    themeButton.setAttribute("aria-pressed", String(dark));
    if (persist) {
      try { localStorage.setItem("ascii-studio-theme", dark ? "dark" : "light"); } catch { /* Storage may be unavailable. */ }
    }
  }

  let savedTheme = null;
  try { savedTheme = localStorage.getItem("ascii-studio-theme"); } catch { /* Storage may be unavailable. */ }
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme ? savedTheme === "dark" : prefersDark, false);

  themeButton.addEventListener("click", () => {
    applyTheme(!document.body.classList.contains("dark"), true);
  });
})();