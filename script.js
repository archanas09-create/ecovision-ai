const MODEL_URL = "https://teachablemachine.withgoogle.com/models/IgQcDHOgn/"

let model = null;
let chart = null;

const wasteInfo = {
  plastic: { bin: "Blue Dry Waste Bin", type: "Recyclable", tip: "Rinse plastics before recycling." },
  paper: { bin: "Blue Dry Waste Bin", type: "Recyclable", tip: "Keep paper dry and clean." },
  glass: { bin: "Blue Dry Waste Bin", type: "Recyclable", tip: "Wrap broken glass safely." },
  metal: { bin: "Blue Dry Waste Bin", type: "Recyclable", tip: "Crush cans to save space." },
  organic: { bin: "Green Wet Waste Bin", type: "Biodegradable", tip: "Compost organic waste." }
};

const preview = document.getElementById("preview");
const imageUpload = document.getElementById("imageUpload");
const webcam = document.getElementById("webcam");
const resultDiv = document.getElementById("result");
const historyBody = document.getElementById("historyBody");

async function loadModel() {
  try {
    model = await tmImage.load(MODEL_URL + "model.json", MODEL_URL + "metadata.json");
    resultDiv.innerHTML = "✨ Model is ready! Upload an image or use camera.";
  } catch (err) {
    resultDiv.innerHTML = "❌ Model failed to load. Check MODEL_URL in script.js";
  }
}

imageUpload.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  preview.src = URL.createObjectURL(file);
  preview.style.display = "block";
});

document.getElementById("startCamBtn").addEventListener("click", async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    webcam.srcObject = stream;
  } catch {
    resultDiv.innerHTML = "❌ Camera access denied/unavailable.";
  }
});

document.getElementById("predictUploadBtn").addEventListener("click", async () => {
  if (!preview.src) {
    resultDiv.innerHTML = "⚠ Please upload an image first.";
    return;
  }
  await predictElement(preview);
});

document.getElementById("predictCamBtn").addEventListener("click", async () => {
  if (!webcam.srcObject) {
    resultDiv.innerHTML = "⚠ Please start camera first.";
    return;
  }
  await predictElement(webcam);
});

async function predictElement(element) {
  if (!model) {
    resultDiv.innerHTML = "⚠ Model not loaded yet.";
    return;
  }

  const predictions = await model.predict(element);
  predictions.sort((a, b) => b.probability - a.probability);
  const top = predictions[0];
  const label = top.className.toLowerCase().trim();
  const confidencePercent = (top.probability * 100).toFixed(2);

  const info = wasteInfo[label] || {
    bin: "General Waste Bin",
    type: "Check manually",
    tip: "Please verify this item category manually."
  };

  resultDiv.innerHTML = `
    <b>Detected:</b> ${top.className} (${confidencePercent}%)<br>
    <b>Suggested Bin:</b> ${info.bin}<br>
    <b>Type:</b> ${info.type}<br>
    <b>Eco Tip:</b> ${info.tip}
  `;

  loadStats();
  loadHistory();
}

async function loadStats() {
  const ctx = document.getElementById("statsChart");
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["plastic", "paper", "glass", "metal", "organic", "other"],
      datasets: [{
        label: "Detected Waste Items",
        data: [0, 0, 0, 0, 0, 0]
      }]
    }
  });
}

async function loadHistory() {
  historyBody.innerHTML = "";
}

loadModel();
loadStats();
loadHistory();
