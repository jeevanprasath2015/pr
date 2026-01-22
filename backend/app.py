import os
import json
import uuid
import threading
from functools import wraps
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
import pkgutil
import importlib.util

# Backfill for Python environments where pkgutil.get_loader was removed
if not hasattr(pkgutil, 'get_loader'):
    def _get_loader(name):
        spec = importlib.util.find_spec(name)
        if spec is None:
            return None
        class _Loader:
            def __init__(self, spec):
                self._spec = spec
                self.archive = getattr(spec.loader, 'archive', None)
            def get_filename(self, fullname):
                return self._spec.origin
        return _Loader(spec)
    pkgutil.get_loader = _get_loader

CWD = os.path.dirname(__file__)
# Use a simple import_name to avoid pkgutil.get_loader issues in this environment
app = Flask('pr2_backend', root_path=CWD)
CORS(app)

# Config
app.config["DATA_DIR"] = os.environ.get("DATA_DIR", os.path.join(os.path.dirname(__file__), "data"))
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev_secret")

os.makedirs(app.config["DATA_DIR"], exist_ok=True)

_lock = threading.Lock()

def _path(name):
    return os.path.join(app.config["DATA_DIR"], f"{name}.json")

def load_data(name):
    p = _path(name)
    if not os.path.exists(p):
        return []
    with open(p, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except Exception:
            return []

def save_data(name, data):
    p = _path(name)
    with _lock:
        with open(p, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)

def find_by_id(name, _id):
    arr = load_data(name)
    for item in arr:
        if item.get("id") == _id:
            return item
    return None


def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if "Authorization" in request.headers:
            auth = request.headers.get("Authorization")
            parts = auth.split()
            if len(parts) == 2 and parts[0].lower() == "bearer":
                token = parts[1]
        if not token:
            return jsonify({"error": "Token is missing"}), 401
        try:
            data = jwt.decode(token, app.config["SECRET_KEY"], algorithms=["HS256"])
            current_user = find_by_id("users", data.get("user_id"))
        except Exception:
            return jsonify({"error": "Token is invalid"}), 401
        return f(current_user, *args, **kwargs)
    return decorated

# Bootstrap admin user if none exist
def _ensure_admin():
    users = load_data("users")
    if not any(u.get("is_admin") for u in users):
        admin = {
            "id": str(uuid.uuid4()),
            "username": "jeeva",
            "email": "jeeva@example.com",
            "password": generate_password_hash("1234"),
            "is_admin": True,
            "role": "admin"
        }
        users.append(admin)
        save_data("users", users)

_ensure_admin()

# Health
@app.route("/api/health")
def health():
    return jsonify({"status": "ok"})

# Products
@app.route("/api/products", methods=["GET"])
def list_products():
    prods = load_data("products")
    return jsonify(prods)

@app.route("/api/products", methods=["POST"])
def create_product():
    data = request.json or {}
    required = ["title", "price"]
    for r in required:
        if r not in data:
            return jsonify({"error": f"Missing {r}"}), 400
    prod = {
        "id": str(uuid.uuid4()),
        "title": data.get("title"),
        "description": data.get("description", ""),
        "price": float(data.get("price", 0)),
        "image": data.get("image", "")
    }
    arr = load_data("products")
    arr.append(prod)
    save_data("products", arr)
    return jsonify(prod), 201


@app.route("/api/products/<prod_id>", methods=["PUT"])
@token_required
def update_product(current_user, prod_id):
    if not current_user or not current_user.get("is_admin"):
        return jsonify({"error": "admin required"}), 403
    data = request.json or {}
    prods = load_data("products")
    for i, p in enumerate(prods):
        if p.get("id") == prod_id:
            p["title"] = data.get("title", p.get("title"))
            p["description"] = data.get("description", p.get("description", ""))
            p["price"] = float(data.get("price", p.get("price", 0)))
            p["image"] = data.get("image", p.get("image", ""))
            prods[i] = p
            save_data("products", prods)
            return jsonify(p)
    return jsonify({"error": "not found"}), 404


@app.route("/api/products/<prod_id>", methods=["DELETE"])
@token_required
def delete_product(current_user, prod_id):
    if not current_user or not current_user.get("is_admin"):
        return jsonify({"error": "admin required"}), 403
    prods = load_data("products")
    new = [p for p in prods if p.get("id") != prod_id]
    if len(new) == len(prods):
        return jsonify({"error": "not found"}), 404
    save_data("products", new)
    return jsonify({"status": "deleted"})

# Auth
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.json or {}
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    if not (username and email and password):
        return jsonify({"error": "username, email and password required"}), 400
    users = load_data("users")
    if any(u for u in users if u.get("email") == email):
        return jsonify({"error": "Email already registered"}), 400
    role = data.get("role", "customer")
    user = {
        "id": str(uuid.uuid4()),
        "username": username,
        "email": email,
        "password": generate_password_hash(password),
        "role": role,
        "is_admin": True if role == 'admin' else False
    }
    users.append(user)
    save_data("users", users)
    user_out = {"id": user["id"], "username": username, "email": email}
    return jsonify(user_out), 201

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.json or {}
    email = data.get("email")
    password = data.get("password")
    if not (email and password):
        return jsonify({"error": "email and password required"}), 400
    users = load_data("users")
    user = next((u for u in users if u.get("email") == email), None)
    if not user:
        return jsonify({"error": "Invalid credentials"}), 401
    if not check_password_hash(user.get("password", ""), password):
        return jsonify({"error": "Invalid credentials"}), 401
    token = jwt.encode({
        "user_id": user["id"],
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, app.config["SECRET_KEY"], algorithm="HS256")
    return jsonify({"token": token})


@app.route("/api/users", methods=["GET"])
@token_required
def list_users(current_user):
    if not current_user or not current_user.get("is_admin"):
        return jsonify({"error": "admin required"}), 403
    users = load_data("users")
    out = [{k: v for k, v in u.items() if k != 'password'} for u in users]
    return jsonify(out)

# Example protected route
@app.route("/api/me", methods=["GET"])
@token_required
def me(current_user):
    if not current_user:
        return jsonify({}), 404
    user_out = {k: v for k, v in current_user.items() if k != "password"}
    return jsonify(user_out)


# Orders
@app.route("/api/orders", methods=["GET"])
@token_required
def list_orders(current_user):
    orders = load_data("orders")
    if current_user and current_user.get("is_admin"):
        return jsonify(orders)
    if not current_user:
        return jsonify({"error": "auth required"}), 401
    user_orders = [o for o in orders if o.get("user_id") == current_user.get("id")]
    return jsonify(user_orders)


@app.route("/api/orders", methods=["POST"])
@token_required
def create_order(current_user):
    if not current_user:
        return jsonify({"error": "auth required"}), 401
    data = request.json or {}
    items = data.get("items", [])
    total = float(data.get("total", sum((float(i.get('price',0)) for i in items))))
    order = {
        "id": str(uuid.uuid4()),
        "user_id": current_user.get("id"),
        "items": items,
        "total": total,
        "status": "created",
        "created_at": datetime.datetime.utcnow().isoformat() + 'Z'
    }
    arr = load_data("orders")
    arr.append(order)
    save_data("orders", arr)
    return jsonify(order), 201


@app.route("/api/orders/<order_id>", methods=["GET"])
@token_required
def get_order(current_user, order_id):
    orders = load_data("orders")
    order = next((o for o in orders if o.get('id') == order_id), None)
    if not order:
        return jsonify({}), 404
    if current_user and (current_user.get('is_admin') or order.get('user_id') == current_user.get('id')):
        return jsonify(order)
    return jsonify({"error": "forbidden"}), 403

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
