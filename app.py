from keigo.engine import load
from flask import Flask, jsonify, render_template, request
from keigo.engine import PROFILES, SAMPLES, RULES, analyze
from keigo.evaluation import evaluate

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 128 * 1024
app.json.ensure_ascii = False


@app.get("/")
def home():
    return render_template("index.html", rule_count=len(RULES))


@app.get("/api/config")
def config():
    return jsonify(
        profiles=PROFILES,
        samples=SAMPLES,
        verbs=load("verbs.json"),
        templates=load("templates.json"),
        rules=[r for r, p in RULES],
    )


@app.post("/api/analyze")
def review():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error="Send a JSON object."), 400
    try:
        return jsonify(
            analyze(
                payload.get("text"),
                payload.get("recipient"),
                payload.get("mode", "email"),
                payload.get("context"),
            )
        )
    except ValueError as exc:
        return jsonify(error=str(exc)), 400


@app.get("/api/evaluate")
def benchmark():
    return jsonify(
        evaluate(
            request.args.get("set")
            if request.args.get("set") in ("pairs", "challenge")
            else "benchmark"
        )
    )


@app.errorhandler(413)
def too_large(_):
    return jsonify(error="Request is too large."), 413


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
