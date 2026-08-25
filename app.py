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
        "confidence": round(confidence, 4),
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