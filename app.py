from flask import Flask, render_template, jsonify, request
from datetime import datetime

app = Flask(__name__)

# In-memory stats (simple for beginner project)
stats = {
    "plastic": 0,
    "paper": 0,
    "glass": 0,
    "metal": 0,
    "organic": 0,
    "other": 0
}

history = []

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/save_prediction", methods=["POST"])
def save_prediction():
    data = request.get_json()
    category = str(data.get("category", "other")).lower()
    confidence = float(data.get("confidence", 0))

    if category not in stats:
        category = "other"

    stats[category] += 1
    history.append({
        "category": category,
        "confidence": round(confidence, 4),<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>EcoVision AI</title>

  <!-- GitHub Pages paths -->
  <link rel="icon" type="image/png" href="./static/icons/logo.png" />
  <link rel="stylesheet" href="./static/style.css" />
</head>
<body>
  <header class="hero">
    <div class="hero-content">
      <img src="./static/icons/logo.png" alt="EcoVision Logo" class="logo" />
      <div>
        <h1>EcoVision AI</h1>
        <p>Intelligent Waste Segregation & Recycling Assistant</p>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="card">
      <h2>Upload Waste Image</h2>
      <input type="file" id="imageInput" accept="image/*" />
      <div class="btn-row">
        <button id="predictBtn">Predict</button>
      </div>
      <img id="preview" alt="Preview" style="display:none; max-width:100%; margin-top:12px; border-radius:10px;" />
      <p id="result" class="result-text"></p>
    </section>

    <section class="card">
      <h2>Use Camera</h2>
      <div class="btn-row">
        <button id="startCamera">Start Camera</button>
        <button id="captureImage" style="display:none;">Capture</button>
      </div>

      <video id="video" autoplay playsinline muted style="display:none; width:100%; max-height:320px; border-radius:10px; margin-top:12px;"></video>
      <canvas id="canvas" style="display:none;"></canvas>
      <img id="capturedPreview" alt="Captured Preview" style="display:none; width:100%; max-height:320px; object-fit:cover; border-radius:10px; margin-top:12px;" />
    </section>
  </main>

  <script src="./static/script.js"></script>
</body>
</html>
        "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    })

    return jsonify({"message": "Saved successfully"})

@app.route("/api/stats")
def get_stats():
    return jsonify(stats)

@app.route("/api/history")
def get_history():
    return jsonify(history[-20:][::-1])  # latest 20

if __name__ == "__main__":
    app.run(debug=True)
