import json, os, secrets
from functools import wraps
from flask import Flask, render_template, request, session, redirect, url_for, send_from_directory, abort

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
KATA_RAHASIA = os.environ.get("KATA_RAHASIA", "nelumbo nucifera")

def isi():
    with open(os.path.join(app.root_path, "data.json"), encoding="utf-8") as f:
        return json.load(f)

def terkunci(fn):
    @wraps(fn)
    def cek(*a, **k):
        if not session.get("masuk"):
            abort(403)
        return fn(*a, **k)
    return cek

@app.route("/", methods=["GET", "POST"])
def pintu():
    salah = False
    if request.method == "POST":
        if secrets.compare_digest(request.form.get("kata", "").strip().lower().encode(), KATA_RAHASIA.lower().encode()):
            session["masuk"] = True
            return redirect(url_for("cerita"))
        salah = True
    return render_template("index.html", terbuka=False, salah=salah, d=isi())

@app.route("/cerita")
def cerita():
    if not session.get("masuk"):
        return redirect(url_for("pintu"))
    return render_template("index.html", terbuka=True, d=isi())

@app.route("/foto/<path:nama>")
@terkunci
def foto(nama):
    return send_from_directory("foto", nama)

@app.route("/tutup")
def tutup():
    session.clear()
    return redirect(url_for("pintu"))

if __name__ == "__main__":
    app.run(port=5000)