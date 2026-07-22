# auth.py – EduQuest AI simple SQLite-based auth
import sqlite3
import hashlib
import secrets
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'users.db')

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute('''CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        class_level TEXT,
        school_name TEXT,
        city TEXT,
        state TEXT,
        token TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )''')
    conn.execute('''CREATE TABLE IF NOT EXISTS profiles (
        user_id INTEGER PRIMARY KEY,
        class_level TEXT,
        board TEXT,
        state TEXT,
        marks REAL,
        subjects TEXT,
        interests TEXT,
        skills TEXT,
        location TEXT,
        budget REAL,
        medium TEXT,
        career_goal TEXT,
        stream TEXT,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )''')
    conn.commit()
    conn.close()

def _hash_password(password: str, salt: str) -> str:
    return hashlib.sha256(f"{salt}{password}".encode()).hexdigest()

def register_user(name: str, email: str, password: str,
                  class_level: str = None, school_name: str = None,
                  city: str = None, state: str = None):
    conn = get_db()
    try:
        salt = secrets.token_hex(16)
        pw_hash = _hash_password(password, salt)
        stored_hash = f"{salt}:{pw_hash}"
        token = secrets.token_hex(32)
        conn.execute(
            '''INSERT INTO users (name, email, password_hash, class_level, school_name, city, state, token)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
            (name, email, stored_hash, class_level, school_name, city, state, token)
        )
        conn.commit()
        user_id = conn.execute('SELECT id FROM users WHERE email = ?', (email,)).fetchone()['id']
        return {"success": True, "token": token, "user_id": user_id,
                "name": name, "email": email, "class_level": class_level, "city": city}
    except sqlite3.IntegrityError:
        return {"success": False, "error": "Email already registered. Please sign in."}
    finally:
        conn.close()

def login_user(email: str, password: str):
    conn = get_db()
    try:
        row = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
        if not row:
            return {"success": False, "error": "No account found with this email. Please sign up."}
        salt, stored = row['password_hash'].split(':', 1)
        if _hash_password(password, salt) != stored:
            return {"success": False, "error": "Incorrect password."}
        token = secrets.token_hex(32)
        conn.execute('UPDATE users SET token = ? WHERE id = ?', (token, row['id']))
        conn.commit()
        return {"success": True, "token": token, "user_id": row['id'],
                "name": row['name'], "email": row['email'],
                "class_level": row['class_level'], "city": row['city']}
    finally:
        conn.close()

def get_user_by_token(token: str):
    conn = get_db()
    try:
        row = conn.execute('SELECT * FROM users WHERE token = ?', (token,)).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()

def save_profile(user_id: int, profile_data: dict):
    conn = get_db()
    try:
        existing = conn.execute('SELECT user_id FROM profiles WHERE user_id = ?', (user_id,)).fetchone()
        if existing:
            conn.execute('''UPDATE profiles SET class_level=?, board=?, state=?, marks=?,
                subjects=?, interests=?, skills=?, location=?, budget=?, medium=?, career_goal=?, stream=?
                WHERE user_id=?''',
                (profile_data.get('classLevel'), profile_data.get('board'),
                 profile_data.get('state'), profile_data.get('marks'),
                 profile_data.get('subjects'), profile_data.get('interests'),
                 profile_data.get('skills'), profile_data.get('location'),
                 profile_data.get('budget'), profile_data.get('medium'),
                 profile_data.get('careerGoal'), profile_data.get('stream'),
                 user_id))
        else:
            conn.execute('''INSERT INTO profiles (user_id, class_level, board, state, marks,
                subjects, interests, skills, location, budget, medium, career_goal, stream)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)''',
                (user_id, profile_data.get('classLevel'), profile_data.get('board'),
                 profile_data.get('state'), profile_data.get('marks'),
                 profile_data.get('subjects'), profile_data.get('interests'),
                 profile_data.get('skills'), profile_data.get('location'),
                 profile_data.get('budget'), profile_data.get('medium'),
                 profile_data.get('careerGoal'), profile_data.get('stream')))
        conn.commit()
        return {"success": True}
    finally:
        conn.close()

def get_profile(user_id: int):
    conn = get_db()
    try:
        row = conn.execute('SELECT * FROM profiles WHERE user_id = ?', (user_id,)).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()
