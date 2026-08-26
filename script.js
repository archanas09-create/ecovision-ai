// static/script.js
const MODEL_URL = "https://teachablemachine.withgoogle.com/models/IgQcDHOgn/
"; // e.g. "https://teachablemachine.withgoogle.com/models/abcd1234/"

const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const predictBtn = document.getElementById("predictBtn");
const result = document.getElementById("result");

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const capturedPreview = document.getElementById("capturedPreview");
const startCameraBtn = document.getElementById("startCamera");
const captureImageBtn = document.getElementById("captureImage");

let cameraStream = null;
let selectedImageFile = null;
let model = null;
let maxPredictions = 0;

// Load Teachable Machine model if link provided
async function loadModelIfProvided() {
  if (!MODEL_URL || MODEL_URL.includes("PASTE_YOUR")) return;
  if (typeof tmImage === "undefined") {
    console.warn("Teachable Machine library not found. Add <script src=\"https://cdn.jsdelivr.net/npm/@teachablemachine/image@latest\"></script> in HTML.");
    return;
  }
  try {
    const modelURL = MODEL_URL + "model.json";
    const metadataURL = MODEL_URL + "metadata.json";
    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();
    console.log("Model loaded:", maxPredictions, "classes");
  } catch (e) {
    console.error("Failed to load model:", e);
  }
}

// Helpers
function enable(el, on = true) { el.disabled = !on; }
function show(el, yes = true) { el.style.display = yes ? "" : "none"; }

// Upload preview
imageInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  selectedImageFile = file;
  const reader = new FileReader();
  reader.onload = (ev) => {
    preview.src = ev.target.result;
    show(preview, true);
    show(capturedPreview, false);
    result.textContent = "";
  };
  reader.readAsDataURL(file);
});

// Prediction handler (uses model if loaded, otherwise demo message)
async function predictFromElement(imgEl) {
  if (!imgEl || !imgEl.src) {
    result.textContent = "No image available for prediction.";
    return;
  }
  if (model) {
    try {
      const preds = await model.predict(imgEl);
      preds.sort((a, b) => b.probability - a.probability);
      const top = preds[0];
      result.textContent = `Prediction: ${top.className} (${(top.probability * 100).toFixed(2)}%)`;
      return;
    } catch (e) {
      console.error("Prediction error:", e);
      result.textContent = "Prediction failed. See console.";
      return;
    }
  }
  // Fallback demo
  result.textContent = "Prediction (demo): Recyclable Waste";
}

// Predict button
predictBtn.addEventListener("click", async () => {
  result.textContent = "Processing...";
  if (capturedPreview && capturedPreview.style.display !== "none" && capturedPreview.src) {
    await predictFromElement(capturedPreview);
    return;
  }
  if (preview && preview.style.display !== "none" && preview.src) {
    await predictFromElement(preview);
    return;
  }
  result.textContent = "Please upload or capture an image first.";
});

// Start camera
startCameraBtn.addEventListener("click", async () => {
  // Secure context check: camera requires HTTPS or localhost
  const secureOK = (window.isSecureContext || location.hostname === "localhost" || location.hostname === "127.0.0.1");
  if (!secureOK) {
    alert("Camera requires a secure context (HTTPS) or localhost. On GitHub Pages use the https:// site URL.");
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert("Camera API not supported by this browser.");
    return;
  }

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    video.srcObject = cameraStream;
    await video.play();
    show(video, true);
    show(captureImageBtn, true);
    show(preview, false);
    show(capturedPreview, false);
    result.textContent = "";
  } catch (err) {
    console.error("getUserMedia error:", err);
    alert("Unable to access camera: " + (err.message || err));
  }
});

// Capture image from camera
captureImageBtn.addEventListener("click", () => {
  if (!cameraStream) {
    alert("Start the camera first.");
    return;
  }

  // set canvas size to video
  const vw = video.videoWidth || 640;
  const vh = video.videoHeight || 480;
  canvas.width = vw;
  canvas.height = vh;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0, vw, vh);

  const dataUrl = canvas.toDataURL("image/png");
  capturedPreview.src = dataUrl;
  show(capturedPreview, true);

  // Stop camera tracks to save resources (optional)
  if (cameraStream) {
    cameraStream.getTracks().forEach((t) => t.stop());
    cameraStream = null;
  }
  show(video, false);
  show(captureImageBtn, false);
  result.textContent = "Captured. Click Predict to classify.";
});

// Stop camera when leaving page
window.addEventListener("beforeunload", () => {
  if (cameraStream) {
    cameraStream.getTracks().forEach((t) => t.stop());
  }
});

// Initialize model loader on page load
window.addEventListener("load", () => {
  loadModelIfProvided();
});
