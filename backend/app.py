from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import json
from pathlib import Path
import numpy as np

from model_utils import load_model, prepare_features, sync_dataset_on_startup
from college_data import COLLEGES, get_nearby_colleges
from auth import init_db, register_user, login_user, get_user_by_token, save_profile, get_profile

# Initialise DB on startup
init_db()

app = FastAPI(title="EduQuest AI API", version="2.0")

@app.on_event("startup")
async def startup_event():
    # Ensure Supabase tables exist and sync initial dataset
    try:
        sync_dataset_on_startup()
    except Exception as e:
        print(f"Supabase sync failed during startup: {e}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model, vectorizer = load_model()

DATASET_PATH = Path(__file__).with_name('college_dataset.json')

with DATASET_PATH.open(encoding='utf-8') as fh:
    EXTRA_COLLEGES = json.load(fh)

ALL_COLLEGES = COLLEGES + EXTRA_COLLEGES

# ──────────────────────────────────────────────
# MODELS
# ──────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    classLevel: Optional[str] = None
    schoolName: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class Profile(BaseModel):
    classLevel: Optional[str] = None
    board: Optional[str] = None
    state: Optional[str] = None
    marks: Optional[float] = None
    subjects: Optional[str] = None
    interests: Optional[str] = None
    skills: Optional[str] = None
    location: Optional[str] = None
    budget: Optional[float] = None
    medium: Optional[str] = None
    careerGoal: Optional[str] = None
    stream: Optional[str] = None

class ProfileSaveRequest(BaseModel):
    profile: Profile

class ChatRequest(BaseModel):
    message: str
    profile: Profile

# ──────────────────────────────────────────────
# AUTH ENDPOINTS
# ──────────────────────────────────────────────

@app.post("/api/auth/register")
async def register(req: RegisterRequest):
    result = register_user(
        name=req.name,
        email=req.email,
        password=req.password,
        class_level=req.classLevel,
        school_name=req.schoolName,
        city=req.city,
        state=req.state,
    )
    if not result["success"]:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@app.post("/api/auth/login")
async def login(req: LoginRequest):
    result = login_user(email=req.email, password=req.password)
    if not result["success"]:
        raise HTTPException(status_code=401, detail=result["error"])
    return result

@app.get("/api/auth/me")
async def me(authorization: Optional[str] = Header(None)):
    token = (authorization or "").replace("Bearer ", "")
    user = get_user_by_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired session.")
    return {k: user[k] for k in ["id", "name", "email", "class_level", "city", "state"] if k in user}

# ──────────────────────────────────────────────
# PROFILE SAVE / LOAD
# ──────────────────────────────────────────────

@app.post("/api/profile/save")
async def profile_save(req: ProfileSaveRequest, authorization: Optional[str] = Header(None)):
    token = (authorization or "").replace("Bearer ", "")
    user = get_user_by_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Please log in first.")
    result = save_profile(user["id"], req.profile.dict())
    return result

@app.get("/api/profile")
async def profile_load(authorization: Optional[str] = Header(None)):
    token = (authorization or "").replace("Bearer ", "")
    user = get_user_by_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Please log in first.")
    p = get_profile(user["id"])
    return p or {}

# ──────────────────────────────────────────────
# COLLEGE RECOMMENDATIONS
# ──────────────────────────────────────────────

@app.get("/api/colleges")
async def colleges(
    city: Optional[str] = None,
    state: Optional[str] = None,
    stream: Optional[str] = None,
    marks: Optional[float] = None,
    budget: Optional[float] = None,
    limit: int = 30
):
    results = get_nearby_colleges(
        student_city=city or "",
        student_state=state or "",
        stream=stream,
        marks=marks,
        budget=budget
    )
    return {"colleges": results[:limit], "total": len(results)}

@app.get("/api/colleges/all")
async def all_colleges():
    return {"colleges": ALL_COLLEGES, "total": len(ALL_COLLEGES)}

# ──────────────────────────────────────────────
# AI ANALYSIS
# ──────────────────────────────────────────────

@app.post("/api/analyze")
async def analyze(profile: Profile):
    interests = (profile.interests or "").lower()
    career = (profile.careerGoal or "").lower()
    stream = (profile.stream or "").lower()
    marks = profile.marks or 0
    location = profile.location or "your city"
    class_level = profile.classLevel or "10"

    recommendations = []

    # ML model path
    if model is not None and vectorizer is not None:
        try:
            X = prepare_features(vectorizer, profile.dict())
            probs = model.predict_proba(X)[0]
            classes = model.classes_
            idx = np.argsort(probs)[::-1][:3]
            for i in idx:
                recommendations.append({
                    "title": classes[i],
                    "detail": "Personalised prediction from our ML model trained on student outcome data.",
                    "confidence": f"{int(probs[i]*100)}%",
                    "type": "stream"
                })
        except Exception:
            pass

    # Pathway recommendation (fallback / supplement)
    if any(k in interests + career for k in ["ai", "data", "coding", "robot", "ml", "software", "computer"]):
        recommendations.append({
            "title": "🖥️ Computer Science / AI & Data Science",
            "detail": f"As a Class {class_level} student interested in coding and AI, focus on strengthening Maths and Physics. Start learning Python basics now!",
            "confidence": "94%", "type": "stream"
        })
        recommendations.append({
            "title": "📝 Target Exams: JEE Main / JEE Advanced / BITSAT / VITEEE",
            "detail": f"You need 85–98% board marks and strong PCM. Current marks: {marks}%. Keep pushing!",
            "confidence": "92%", "type": "exam"
        })
    elif any(k in interests + career for k in ["bio", "medical", "doctor", "biology", "mbbs", "health", "nurse"]):
        recommendations.append({
            "title": "🏥 Medicine / Biomedical Science",
            "detail": f"Class {class_level} student targeting medicine — you MUST take Biology in Class 11. Focus on NCERT Biology, Chemistry, and Physics.",
            "confidence": "93%", "type": "stream"
        })
        recommendations.append({
            "title": "📝 Target Exam: NEET-UG",
            "detail": f"NEET requires 90%+ in Biology & Chemistry. You need ≥ 640/720 to get into a decent medical college. Start now!",
            "confidence": "95%", "type": "exam"
        })
    elif any(k in interests + career for k in ["commerce", "business", "finance", "ca", "account", "economics", "market"]):
        recommendations.append({
            "title": "💼 Commerce & Business Management",
            "detail": f"A great path! Take Commerce stream in Class 11 with Accountancy, Business Studies, and Economics. Aim for 92%+ for SRCC/HR College.",
            "confidence": "91%", "type": "stream"
        })
        recommendations.append({
            "title": "📝 Target Exams: CUET / IPMAT / SET",
            "detail": "CUET for DU colleges, IPMAT for IIM Indore BBA program. Start with strong 12th boards.",
            "confidence": "89%", "type": "exam"
        })
    elif any(k in interests + career for k in ["design", "art", "fashion", "architecture", "draw", "creative"]):
        recommendations.append({
            "title": "🎨 Design / Architecture / Fine Arts",
            "detail": f"Build a strong portfolio now! Take up drawing, digital art, or design tools. NID, NID-D, NATA for Architecture.",
            "confidence": "88%", "type": "stream"
        })
        recommendations.append({
            "title": "📝 Target Exams: NID DAT / NATA / UCEED",
            "detail": "These are aptitude + portfolio-based exams. Start preparing your creative portfolio from Class 10 itself.",
            "confidence": "87%", "type": "exam"
        })
    else:
        recommendations.append({
            "title": "📚 Science (PCM or PCB) Recommended",
            "detail": f"Based on your profile, a Science stream gives maximum options. You can switch to Commerce or Arts in Class 11 based on clarity.",
            "confidence": "80%", "type": "stream"
        })

    # Nearby college teaser
    nearby = get_nearby_colleges(location, profile.state or "", stream=profile.stream, marks=marks, budget=profile.budget)
    if nearby:
        top3 = nearby[:3]
        names = ", ".join(c["name"].split("(")[0].strip() for c in top3)
        recommendations.append({
            "title": f"🏫 Nearby College Matches for You",
            "detail": f"Top matches near {location}: {names}. Visit the College Explorer for full details, cutoffs, and fees.",
            "confidence": f"{top3[0]['match_pct']}%", "type": "college"
        })

    return {"recommendations": recommendations}

# ──────────────────────────────────────────────
# AI CHAT
# ──────────────────────────────────────────────

@app.post("/api/chat")
async def chat(request: ChatRequest):
    msg = request.message.lower()
    p = request.profile
    interests = (p.interests or "").lower()
    marks = p.marks or 0
    location = p.location or "your area"
    class_level = p.classLevel or "10"
    budget = p.budget or 2

    nearby_colleges = get_nearby_colleges(location, p.state or "", stream=p.stream, marks=marks)

    if any(k in msg for k in ["nearby", "near me", "close", "my city", "local college"]):
        if nearby_colleges:
            city_cols = [c for c in nearby_colleges if c["near_level"] == "city"]
            state_cols = [c for c in nearby_colleges if c["near_level"] == "state"]
            if city_cols:
                names = ", ".join(f"{c['name']} (cutoff: {c['cutoff_percent']}%)" for c in city_cols[:3])
                reply = f"Colleges near {location}: {names}. These match your profile well!"
            elif state_cols:
                names = ", ".join(f"{c['name']} (cutoff: {c['cutoff_percent']}%)" for c in state_cols[:3])
                reply = f"Top colleges in your state: {names}."
            else:
                reply = f"Check our College Explorer section for colleges near {location}."
        else:
            reply = f"Use the College Explorer to filter colleges by your location ({location})."

    elif any(k in msg for k in ["cutoff", "percentage", "marks needed", "how much marks", "eligibility", "score"]):
        if nearby_colleges:
            top = nearby_colleges[0]
            reply = (f"For {top['name']} ({top['city']}), the expected cutoff is "
                     f"{top['cutoff_percent']}% in boards, with exam: {', '.join(top['exams'])}. "
                     f"Your current marks ({marks}%) give you a {top['match_pct']}% match. "
                     f"Explore more in the College Explorer tab!")
        else:
            reply = f"Cutoffs vary: IITs need JEE Advanced (95%+ boards + rank < 1000), NITs need JEE Main 90%ile, NEET colleges need 85%+ in PCB. Share your location for precise matches."

    elif any(k in msg for k in ["exam", "test", "jee", "neet", "entrance", "prepare"]):
        if any(k in interests for k in ["bio", "medical", "doctor"]):
            reply = f"As a Class {class_level} student targeting medicine, NEET-UG is your goal. Study NCERT Biology, Chemistry, and Physics thoroughly. Start from Class 11 with a structured daily plan. You need ≥ 640/720 in NEET."
        elif any(k in interests for k in ["ai", "coding", "cs", "computer"]):
            reply = f"You're eyeing engineering — JEE Main is the gateway. JEE Advanced opens IITs. Start solving NCERT Maths and Physics from now. In Class 11, join a coaching or online platform like Khan Academy / Vedantu."
        else:
            reply = f"As a Class {class_level} student, common exams are: JEE Main (engineering), NEET (medicine), CUET (central universities), BITSAT (BITS campuses), VITEEE (VIT). Choose based on your stream!"

    elif any(k in msg for k in ["fee", "budget", "cost", "fees", "money", "afford"]):
        budget_label = f"₹{budget} Lakhs/year"
        affordable = [c for c in nearby_colleges if c["fees_per_year"] <= budget * 100000]
        if affordable:
            names = ", ".join(c["name"].split("(")[0].strip() for c in affordable[:3])
            reply = f"Within your budget of {budget_label}, consider: {names}. Government colleges are usually ₹50K–₹2L/year. Apply for scholarships like NSP, Post-Matric, or FFE!"
        else:
            reply = f"With {budget_label} budget, government colleges (NITs, IITs, State Universities) are your best bet — fees range ₹50K–₹2.5L/year. Apply for merit scholarships too."

    elif any(k in msg for k in ["stream", "which stream", "pcm", "pcb", "commerce", "arts"]):
        reply = (f"Since you're in Class {class_level}, stream selection (Class 11) is coming up! "
                 f"Based on your interests in {p.interests or 'academics'}: "
                 f"• If you like coding/maths → PCM (Physics, Chemistry, Maths) "
                 f"• If you like biology/medicine → PCB (Physics, Chemistry, Biology) "
                 f"• If you like business → Commerce with Maths "
                 f"• If you love creativity → Arts/Humanities. You can decide in Class 10 final year!")

    elif any(k in msg for k in ["roadmap", "plan", "how to", "steps", "path"]):
        reply = (f"Your personalised roadmap as a Class {class_level} student:\n"
                 f"1. Focus on scoring 90%+ in boards (Class {class_level}→12)\n"
                 f"2. Choose stream in Class 11 based on career goal\n"
                 f"3. Start entrance exam preparation (JEE/NEET/CUET) from Class 11\n"
                 f"4. Give mock tests monthly from Class 12\n"
                 f"5. Apply to colleges via centralised counselling (JoSAA/NEET MCC/CSAB)\n"
                 f"6. Explore scholarships early!")

    elif any(k in msg for k in ["scholarship", "financial aid", "free", "stipend"]):
        reply = ("Scholarships available for school students:\n"
                 "• NSP (National Scholarship Portal) — for 60%+ students\n"
                 "• Post-Matric Scholarship — for SC/ST/OBC students\n"
                 "• Inspire Scholarship — for Science stream (top 1%)\n"
                 "• FFE (Foundation for Excellence) — for engineering aspirants\n"
                 "• KVPY — for research-oriented students\n"
                 "Apply at scholarships.gov.in!")

    else:
        reply = (f"Hi! I'm EduQuest AI 🎓 You're in Class {class_level} — great time to plan ahead! "
                 f"Your interests in '{p.interests or 'studies'}' and skills in '{p.skills or 'academics'}' "
                 f"give you many exciting options. Ask me about nearby colleges, cutoff marks, entrance exams, "
                 f"stream selection, or scholarships!")

    return {"reply": reply}
