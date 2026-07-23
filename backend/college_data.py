# college_data.py – EduQuest AI College Dataset
# 50+ real Indian colleges with cutoff %, city, stream, fees, exams

import json
from pathlib import Path

DATASET_PATH = Path(__file__).with_name('college_dataset.json')

with DATASET_PATH.open(encoding='utf-8') as fh:
    EXTRA_COLLEGES = json.load(fh)

COLLEGES = [
    # ─── TAMIL NADU ───────────────────────────────────────────────
    {
        "id": "iit-madras",
        "name": "Indian Institute of Technology Madras",
        "city": "Chennai",
        "state": "Tamil Nadu",
        "type": "Government (IIT)",
        "streams": ["Engineering", "Science"],
        "exams": ["JEE Advanced"],
        "cutoff_percent": 95,
        "cutoff_rank": 500,
        "cutoff_label": "JEE Advanced Rank < 500",
        "fees_per_year": 220000,
        "nirf_rank": 1,
        "placement_pct": 98,
        "hostel": True,
        "website": "https://www.iitm.ac.in",
        "courses": ["B.Tech CS", "B.Tech EE", "B.Tech Aerospace", "B.S. Data Science"],
        "overview": "India's top-ranked engineering institution with world-class research.",
        "accreditation": "NIRF Rank 1 (Engineering)"
    },
    {
        "id": "anna-univ",
        "name": "Anna University",
        "city": "Chennai",
        "state": "Tamil Nadu",
        "type": "Government (State)",
        "streams": ["Engineering"],
        "exams": ["TNEA"],
        "cutoff_percent": 93,
        "cutoff_rank": None,
        "cutoff_label": "TNEA Cutoff ≥ 196/200",
        "fees_per_year": 55000,
        "nirf_rank": 13,
        "placement_pct": 92,
        "hostel": True,
        "website": "https://www.annauniv.edu",
        "courses": ["B.E. CSE", "B.Tech AI & DS", "B.E. ECE", "B.E. Biomedical"],
        "overview": "Premier state university offering affordable top-tier engineering education.",
        "accreditation": "NAAC A++"
    },
    {
        "id": "srm-ktr",
        "name": "SRM Institute of Science and Technology",
        "city": "Chennai",
        "state": "Tamil Nadu",
        "type": "Private (Deemed)",
        "streams": ["Engineering", "Science", "Commerce"],
        "exams": ["SRMJEEE", "JEE Main"],
        "cutoff_percent": 75,
        "cutoff_rank": None,
        "cutoff_label": "SRMJEEE or 75%+ in PCM",
        "fees_per_year": 390000,
        "nirf_rank": 29,
        "placement_pct": 87,
        "hostel": True,
        "website": "https://www.srmist.edu.in",
        "courses": ["B.Tech CSE", "B.Tech AI & ML", "B.Sc Data Science", "BBA"],
        "overview": "Large private deemed university with strong industry connections.",
        "accreditation": "NAAC A++"
    },
    {
        "id": "vit-vellore",
        "name": "VIT University Vellore",
        "city": "Vellore",
        "state": "Tamil Nadu",
        "type": "Private (Deemed)",
        "streams": ["Engineering"],
        "exams": ["VITEEE"],
        "cutoff_percent": 80,
        "cutoff_rank": None,
        "cutoff_label": "VITEEE Score > 85 or 80%+ in PCM",
        "fees_per_year": 420000,
        "nirf_rank": 11,
        "placement_pct": 90,
        "hostel": True,
        "website": "https://www.vit.ac.in",
        "courses": ["B.Tech CSE", "B.Tech SCOPE", "B.Tech Bioinformatics"],
        "overview": "One of the largest private engineering universities with excellent placements.",
        "accreditation": "NAAC A++"
    },
    {
        "id": "sastra-univ",
        "name": "SASTRA University",
        "city": "Thanjavur",
        "state": "Tamil Nadu",
        "type": "Private (Deemed)",
        "streams": ["Engineering", "Science"],
        "exams": ["SASTRA SAT"],
        "cutoff_percent": 78,
        "cutoff_rank": None,
        "cutoff_label": "SASTRA SAT or 78%+ in PCM",
        "fees_per_year": 210000,
        "nirf_rank": 59,
        "placement_pct": 83,
        "hostel": True,
        "website": "https://www.sastra.edu",
        "courses": ["B.Tech CSE", "B.Tech EEE", "B.Tech Biotechnology"],
        "overview": "Residential university with strong academics and moderate fees.",
        "accreditation": "NAAC A"
    },

    # ─── MAHARASHTRA ──────────────────────────────────────────────
    {
        "id": "iit-bombay",
        "name": "Indian Institute of Technology Bombay",
        "city": "Mumbai",
        "state": "Maharashtra",
        "type": "Government (IIT)",
        "streams": ["Engineering", "Science"],
        "exams": ["JEE Advanced"],
        "cutoff_percent": 96,
        "cutoff_rank": 300,
        "cutoff_label": "JEE Advanced Rank < 300",
        "fees_per_year": 220000,
        "nirf_rank": 3,
        "placement_pct": 99,
        "hostel": True,
        "website": "https://www.iitb.ac.in",
        "courses": ["B.Tech CS", "B.Tech EE", "B.Tech Chemical", "B.S. Economics"],
        "overview": "Top-tier IIT in financial capital of India, world-class research and placements.",
        "accreditation": "NIRF Rank 3"
    },
    {
        "id": "coep-pune",
        "name": "College of Engineering Pune (COEP)",
        "city": "Pune",
        "state": "Maharashtra",
        "type": "Government (Autonomous)",
        "streams": ["Engineering"],
        "exams": ["MHT-CET", "JEE Main"],
        "cutoff_percent": 92,
        "cutoff_rank": None,
        "cutoff_label": "MHT-CET ≥ 98 Percentile or JEE 90%ile",
        "fees_per_year": 95000,
        "nirf_rank": 72,
        "placement_pct": 89,
        "hostel": True,
        "website": "https://www.coep.org.in",
        "courses": ["B.E. CS", "B.E. Mechanical", "B.E. Electronics", "B.E. Civil"],
        "overview": "Historic and prestigious government college in Pune, established 1854.",
        "accreditation": "NAAC A+"
    },
    {
        "id": "mit-pune",
        "name": "MIT World Peace University",
        "city": "Pune",
        "state": "Maharashtra",
        "type": "Private",
        "streams": ["Engineering", "Management"],
        "exams": ["MHT-CET", "JEE Main"],
        "cutoff_percent": 80,
        "cutoff_rank": None,
        "cutoff_label": "MHT-CET 90 Percentile or 80%+ in PCM",
        "fees_per_year": 310000,
        "nirf_rank": 45,
        "placement_pct": 88,
        "hostel": True,
        "website": "https://www.mitwpu.edu.in",
        "courses": ["B.Tech CSE", "B.Tech AI & ML", "B.Tech Cyber Security", "BBA"],
        "overview": "Industry-aligned curriculum with excellent infrastructure.",
        "accreditation": "NBA Accredited"
    },
    {
        "id": "vjti-mumbai",
        "name": "Veermata Jijabai Technological Institute (VJTI)",
        "city": "Mumbai",
        "state": "Maharashtra",
        "type": "Government (Autonomous)",
        "streams": ["Engineering"],
        "exams": ["MHT-CET"],
        "cutoff_percent": 90,
        "cutoff_rank": None,
        "cutoff_label": "MHT-CET ≥ 97 Percentile",
        "fees_per_year": 90000,
        "nirf_rank": 85,
        "placement_pct": 86,
        "hostel": True,
        "website": "https://www.vjti.ac.in",
        "courses": ["B.Tech CS", "B.Tech EE", "B.Tech IT", "B.Tech Mechanical"],
        "overview": "One of Mumbai's oldest and most prestigious engineering colleges.",
        "accreditation": "NAAC A"
    },
    {
        "id": "sp-pune",
        "name": "Savitribai Phule Pune University",
        "city": "Pune",
        "state": "Maharashtra",
        "type": "Government (State University)",
        "streams": ["Science", "Commerce", "Arts"],
        "exams": ["CET for affiliated colleges"],
        "cutoff_percent": 70,
        "cutoff_rank": None,
        "cutoff_label": "70%+ in HSC for BSc",
        "fees_per_year": 35000,
        "nirf_rank": 43,
        "placement_pct": 75,
        "hostel": True,
        "website": "https://www.unipune.ac.in",
        "courses": ["B.Sc CS", "B.Com", "BA Economics", "BBA"],
        "overview": "Large state university with affordable quality education.",
        "accreditation": "NAAC A+"
    },

    # ─── DELHI / NCR ──────────────────────────────────────────────
    {
        "id": "iit-delhi",
        "name": "Indian Institute of Technology Delhi",
        "city": "New Delhi",
        "state": "Delhi",
        "type": "Government (IIT)",
        "streams": ["Engineering", "Science"],
        "exams": ["JEE Advanced"],
        "cutoff_percent": 96,
        "cutoff_rank": 200,
        "cutoff_label": "JEE Advanced Rank < 200",
        "fees_per_year": 220000,
        "nirf_rank": 2,
        "placement_pct": 99,
        "hostel": True,
        "website": "https://www.iitd.ac.in",
        "courses": ["B.Tech CS", "B.Tech EE", "B.Tech Physics", "B.Tech Chemical"],
        "overview": "Second best IIT in India, known for research, innovation, and top placements.",
        "accreditation": "NIRF Rank 2"
    },
    {
        "id": "du-srcc",
        "name": "Shri Ram College of Commerce (SRCC), Delhi University",
        "city": "New Delhi",
        "state": "Delhi",
        "type": "Government (DU Affiliated)",
        "streams": ["Commerce"],
        "exams": ["CUET"],
        "cutoff_percent": 99,
        "cutoff_rank": None,
        "cutoff_label": "CUET Score 99+ (or 99% in Class 12 Commerce)",
        "fees_per_year": 15000,
        "nirf_rank": None,
        "placement_pct": 95,
        "hostel": False,
        "website": "https://www.srcc.edu",
        "courses": ["B.Com (Hons)", "B.A. (Hons) Economics"],
        "overview": "India's most prestigious commerce college under Delhi University.",
        "accreditation": "NAAC A+"
    },
    {
        "id": "du-lsr",
        "name": "Lady Shri Ram College for Women, Delhi University",
        "city": "New Delhi",
        "state": "Delhi",
        "type": "Government (DU Affiliated)",
        "streams": ["Arts", "Commerce", "Science"],
        "exams": ["CUET"],
        "cutoff_percent": 98,
        "cutoff_rank": None,
        "cutoff_label": "CUET Score 98+ (or 98%+ in Class 12)",
        "fees_per_year": 12000,
        "nirf_rank": None,
        "placement_pct": 93,
        "hostel": True,
        "website": "https://www.lsr.edu.in",
        "courses": ["B.A. (Hons) Economics", "B.Com (Hons)", "B.Sc Statistics"],
        "overview": "One of India's premier women's colleges with outstanding academic tradition.",
        "accreditation": "NAAC A++"
    },
    {
        "id": "nit-kurukshetra",
        "name": "National Institute of Technology Kurukshetra",
        "city": "Kurukshetra",
        "state": "Haryana",
        "type": "Government (NIT)",
        "streams": ["Engineering"],
        "exams": ["JEE Main"],
        "cutoff_percent": 88,
        "cutoff_rank": None,
        "cutoff_label": "JEE Main ≥ 94 Percentile",
        "fees_per_year": 145000,
        "nirf_rank": 36,
        "placement_pct": 88,
        "hostel": True,
        "website": "https://www.nitkkr.ac.in",
        "courses": ["B.Tech CSE", "B.Tech ECE", "B.Tech EEE"],
        "overview": "Prestigious NIT near Delhi NCR with strong technical programs.",
        "accreditation": "NAAC A"
    },

    # ─── KARNATAKA ────────────────────────────────────────────────
    {
        "id": "iisc-blr",
        "name": "Indian Institute of Science Bangalore",
        "city": "Bengaluru",
        "state": "Karnataka",
        "type": "Government (Research Institute)",
        "streams": ["Science", "Engineering"],
        "exams": ["JEE Advanced", "KVPY"],
        "cutoff_percent": 97,
        "cutoff_rank": 100,
        "cutoff_label": "JEE Advanced Rank < 100 or KVPY Top 50",
        "fees_per_year": 30000,
        "nirf_rank": 1,
        "placement_pct": 99,
        "hostel": True,
        "website": "https://www.iisc.ac.in",
        "courses": ["B.S. Research (Physics/Chemistry/Maths/CS)"],
        "overview": "India's top research institution; B.S. program for exceptional science students.",
        "accreditation": "NIRF Rank 1 (Overall)"
    },
    {
        "id": "rvce-blr",
        "name": "R.V. College of Engineering",
        "city": "Bengaluru",
        "state": "Karnataka",
        "type": "Private (Autonomous)",
        "streams": ["Engineering"],
        "exams": ["KCET", "COMEDK"],
        "cutoff_percent": 92,
        "cutoff_rank": None,
        "cutoff_label": "KCET Rank < 3000 or COMEDK < 2000",
        "fees_per_year": 185000,
        "nirf_rank": 47,
        "placement_pct": 91,
        "hostel": True,
        "website": "https://www.rvce.edu.in",
        "courses": ["B.E. CSE", "B.E. AI & ML", "B.E. EEE", "B.E. Civil"],
        "overview": "Bengaluru's top private engineering college with exceptional industry ties.",
        "accreditation": "NAAC A+"
    },
    {
        "id": "manipal-univ",
        "name": "Manipal Institute of Technology",
        "city": "Manipal",
        "state": "Karnataka",
        "type": "Private (Deemed)",
        "streams": ["Engineering", "Medicine"],
        "exams": ["MET", "JEE Main"],
        "cutoff_percent": 80,
        "cutoff_rank": None,
        "cutoff_label": "MET Score or 80%+ in PCM",
        "fees_per_year": 450000,
        "nirf_rank": 9,
        "placement_pct": 85,
        "hostel": True,
        "website": "https://www.manipal.edu",
        "courses": ["B.Tech CSE", "B.Tech ECE", "MBBS", "B.Tech Mechatronics"],
        "overview": "Leading private university known for quality and international exposure.",
        "accreditation": "NAAC A++"
    },
    {
        "id": "bms-blr",
        "name": "BMS College of Engineering",
        "city": "Bengaluru",
        "state": "Karnataka",
        "type": "Private (Autonomous)",
        "streams": ["Engineering"],
        "exams": ["KCET", "COMEDK"],
        "cutoff_percent": 90,
        "cutoff_rank": None,
        "cutoff_label": "KCET Rank < 5000 or COMEDK < 3000",
        "fees_per_year": 155000,
        "nirf_rank": 94,
        "placement_pct": 88,
        "hostel": True,
        "website": "https://www.bmsce.ac.in",
        "courses": ["B.E. CSE", "B.E. ECE", "B.E. ISE", "B.E. Mechanical"],
        "overview": "One of Bengaluru's oldest and most respected engineering colleges.",
        "accreditation": "NAAC A+"
    },

    # ─── TELANGANA / ANDHRA PRADESH ───────────────────────────────
    {
        "id": "iit-hyderabad",
        "name": "Indian Institute of Technology Hyderabad",
        "city": "Hyderabad",
        "state": "Telangana",
        "type": "Government (IIT)",
        "streams": ["Engineering", "Science"],
        "exams": ["JEE Advanced"],
        "cutoff_percent": 94,
        "cutoff_rank": 1500,
        "cutoff_label": "JEE Advanced Rank < 1500",
        "fees_per_year": 220000,
        "nirf_rank": 8,
        "placement_pct": 96,
        "hostel": True,
        "website": "https://www.iith.ac.in",
        "courses": ["B.Tech CSE", "B.Tech AI", "B.Tech EE", "B.Tech Chemical"],
        "overview": "Rapidly rising IIT with strong AI and interdisciplinary research programs.",
        "accreditation": "NAAC A"
    },
    {
        "id": "bits-hyd",
        "name": "BITS Pilani – Hyderabad Campus",
        "city": "Hyderabad",
        "state": "Telangana",
        "type": "Private (Deemed)",
        "streams": ["Engineering", "Science"],
        "exams": ["BITSAT"],
        "cutoff_percent": 90,
        "cutoff_rank": None,
        "cutoff_label": "BITSAT Score ≥ 340/450",
        "fees_per_year": 490000,
        "nirf_rank": 25,
        "placement_pct": 94,
        "hostel": True,
        "website": "https://www.bits-pilani.ac.in/hyderabad",
        "courses": ["B.E. CSE", "B.E. ECE", "B.Tech Chemical", "M.Sc Physics"],
        "overview": "One of India's most competitive private institutes with unique dual degree programs.",
        "accreditation": "NIRF Top 30"
    },
    {
        "id": "vit-ap",
        "name": "VIT-AP University",
        "city": "Amaravati",
        "state": "Andhra Pradesh",
        "type": "Private (Deemed)",
        "streams": ["Engineering"],
        "exams": ["VITEEE"],
        "cutoff_percent": 75,
        "cutoff_rank": None,
        "cutoff_label": "VITEEE Rank < 50000 or 75%+ in PCM",
        "fees_per_year": 280000,
        "nirf_rank": None,
        "placement_pct": 78,
        "hostel": True,
        "website": "https://vitap.ac.in",
        "courses": ["B.Tech CSE", "B.Tech ECE", "B.Tech AI & ML"],
        "overview": "Modern campus in Andhra Pradesh with strong tech programs.",
        "accreditation": "NAAC A"
    },

    # ─── WEST BENGAL ──────────────────────────────────────────────
    {
        "id": "jadavpur-univ",
        "name": "Jadavpur University",
        "city": "Kolkata",
        "state": "West Bengal",
        "type": "Government (State)",
        "streams": ["Engineering", "Science", "Arts"],
        "exams": ["WBJEE"],
        "cutoff_percent": 93,
        "cutoff_rank": None,
        "cutoff_label": "WBJEE Rank < 1000",
        "fees_per_year": 40000,
        "nirf_rank": 12,
        "placement_pct": 90,
        "hostel": True,
        "website": "https://jadavpuruniversity.in",
        "courses": ["B.E. CSE", "B.E. EE", "B.Sc Physics", "B.Sc Chemistry"],
        "overview": "West Bengal's top engineering and research university with outstanding alumni.",
        "accreditation": "NAAC A++"
    },
    {
        "id": "iit-kharagpur",
        "name": "Indian Institute of Technology Kharagpur",
        "city": "Kharagpur",
        "state": "West Bengal",
        "type": "Government (IIT)",
        "streams": ["Engineering", "Science"],
        "exams": ["JEE Advanced"],
        "cutoff_percent": 95,
        "cutoff_rank": 800,
        "cutoff_label": "JEE Advanced Rank < 800",
        "fees_per_year": 220000,
        "nirf_rank": 5,
        "placement_pct": 97,
        "hostel": True,
        "website": "https://www.iitkgp.ac.in",
        "courses": ["B.Tech CSE", "B.Tech EE", "B.Tech Mining", "B.Tech Naval Architecture"],
        "overview": "India's first and largest IIT campus spanning 2,100 acres.",
        "accreditation": "NIRF Rank 5"
    },

    # ─── RAJASTHAN ────────────────────────────────────────────────
    {
        "id": "bits-pilani",
        "name": "BITS Pilani – Main Campus",
        "city": "Pilani",
        "state": "Rajasthan",
        "type": "Private (Deemed)",
        "streams": ["Engineering", "Science"],
        "exams": ["BITSAT"],
        "cutoff_percent": 92,
        "cutoff_rank": None,
        "cutoff_label": "BITSAT Score ≥ 360/450",
        "fees_per_year": 490000,
        "nirf_rank": 26,
        "placement_pct": 95,
        "hostel": True,
        "website": "https://www.bits-pilani.ac.in",
        "courses": ["B.E. CS", "B.E. EE", "M.Sc Mathematics", "B.Pharm"],
        "overview": "India's premier private institute known for industry partnerships and flexible programs.",
        "accreditation": "NIRF Top 30"
    },
    {
        "id": "mnit-jaipur",
        "name": "Malaviya National Institute of Technology Jaipur",
        "city": "Jaipur",
        "state": "Rajasthan",
        "type": "Government (NIT)",
        "streams": ["Engineering"],
        "exams": ["JEE Main"],
        "cutoff_percent": 87,
        "cutoff_rank": None,
        "cutoff_label": "JEE Main ≥ 92 Percentile",
        "fees_per_year": 145000,
        "nirf_rank": 53,
        "placement_pct": 84,
        "hostel": True,
        "website": "https://www.mnit.ac.in",
        "courses": ["B.Tech CSE", "B.Tech EE", "B.Tech Mechanical", "B.Tech Chemical"],
        "overview": "One of the top NITs in North India, well-regarded for placements.",
        "accreditation": "NAAC A"
    },

    # ─── GUJARAT ──────────────────────────────────────────────────
    {
        "id": "iit-gandhinagar",
        "name": "Indian Institute of Technology Gandhinagar",
        "city": "Gandhinagar",
        "state": "Gujarat",
        "type": "Government (IIT)",
        "streams": ["Engineering", "Science"],
        "exams": ["JEE Advanced"],
        "cutoff_percent": 93,
        "cutoff_rank": 2000,
        "cutoff_label": "JEE Advanced Rank < 2000",
        "fees_per_year": 220000,
        "nirf_rank": 18,
        "placement_pct": 93,
        "hostel": True,
        "website": "https://www.iitgn.ac.in",
        "courses": ["B.Tech CSE", "B.Tech EE", "B.Tech Chemical", "B.Tech Materials"],
        "overview": "Young IIT known for liberal arts integration and innovative research culture.",
        "accreditation": "NIRF Rank 18"
    },
    {
        "id": "pdpu-ahmedabad",
        "name": "Pandit Deendayal Energy University",
        "city": "Gandhinagar",
        "state": "Gujarat",
        "type": "Government (Deemed)",
        "streams": ["Engineering"],
        "exams": ["GUJCET", "JEE Main"],
        "cutoff_percent": 80,
        "cutoff_rank": None,
        "cutoff_label": "GUJCET 80%ile or 80%+ in PCM",
        "fees_per_year": 120000,
        "nirf_rank": 76,
        "placement_pct": 82,
        "hostel": True,
        "website": "https://www.pdpu.ac.in",
        "courses": ["B.Tech CSE", "B.Tech Petroleum", "B.Tech Solar Energy"],
        "overview": "Specialized university with focus on energy and petroleum sectors.",
        "accreditation": "NAAC A"
    },

    # ─── MADHYA PRADESH ───────────────────────────────────────────
    {
        "id": "iit-indore",
        "name": "Indian Institute of Technology Indore",
        "city": "Indore",
        "state": "Madhya Pradesh",
        "type": "Government (IIT)",
        "streams": ["Engineering", "Science"],
        "exams": ["JEE Advanced"],
        "cutoff_percent": 93,
        "cutoff_rank": 2500,
        "cutoff_label": "JEE Advanced Rank < 2500",
        "fees_per_year": 220000,
        "nirf_rank": 17,
        "placement_pct": 92,
        "hostel": True,
        "website": "https://www.iiti.ac.in",
        "courses": ["B.Tech CSE", "B.Tech EE", "B.Tech ME", "B.S. Mathematics"],
        "overview": "Growing IIT in Madhya Pradesh with strong research programs.",
        "accreditation": "NIRF Top 20"
    },
    {
        "id": "nit-bhopal",
        "name": "Maulana Azad National Institute of Technology Bhopal",
        "city": "Bhopal",
        "state": "Madhya Pradesh",
        "type": "Government (NIT)",
        "streams": ["Engineering"],
        "exams": ["JEE Main"],
        "cutoff_percent": 86,
        "cutoff_rank": None,
        "cutoff_label": "JEE Main ≥ 91 Percentile",
        "fees_per_year": 145000,
        "nirf_rank": 65,
        "placement_pct": 81,
        "hostel": True,
        "website": "https://www.manit.ac.in",
        "courses": ["B.Tech CSE", "B.Tech ECE", "B.Tech Civil", "B.Tech Mechanical"],
        "overview": "One of the older NITs with strong industry connections in central India.",
        "accreditation": "NAAC A"
    },

    # ─── PUNJAB / CHANDIGARH ──────────────────────────────────────
    {
        "id": "pec-chandigarh",
        "name": "PEC (Punjab Engineering College) University of Technology",
        "city": "Chandigarh",
        "state": "Chandigarh",
        "type": "Government (Autonomous)",
        "streams": ["Engineering"],
        "exams": ["JEE Main"],
        "cutoff_percent": 85,
        "cutoff_rank": None,
        "cutoff_label": "JEE Main ≥ 90 Percentile",
        "fees_per_year": 80000,
        "nirf_rank": 90,
        "placement_pct": 80,
        "hostel": True,
        "website": "https://pec.ac.in",
        "courses": ["B.Tech CSE", "B.Tech ECE", "B.Tech Aerospace", "B.Tech Mechanical"],
        "overview": "North India's prestigious government engineering college established in 1921.",
        "accreditation": "NAAC A"
    },
    {
        "id": "thapar-univ",
        "name": "Thapar Institute of Engineering and Technology",
        "city": "Patiala",
        "state": "Punjab",
        "type": "Private (Deemed)",
        "streams": ["Engineering"],
        "exams": ["JEE Main"],
        "cutoff_percent": 85,
        "cutoff_rank": None,
        "cutoff_label": "JEE Main ≥ 88 Percentile or 85%+ in PCM",
        "fees_per_year": 280000,
        "nirf_rank": 31,
        "placement_pct": 86,
        "hostel": True,
        "website": "https://www.thapar.edu",
        "courses": ["B.E. CSE", "B.E. ECE", "B.E. Mechanical", "B.Tech Biotechnology"],
        "overview": "Leading private engineering university in North India with strong placements.",
        "accreditation": "NAAC A"
    },

    # ─── UTTAR PRADESH ────────────────────────────────────────────
    {
        "id": "iit-kanpur",
        "name": "Indian Institute of Technology Kanpur",
        "city": "Kanpur",
        "state": "Uttar Pradesh",
        "type": "Government (IIT)",
        "streams": ["Engineering", "Science"],
        "exams": ["JEE Advanced"],
        "cutoff_percent": 95,
        "cutoff_rank": 400,
        "cutoff_label": "JEE Advanced Rank < 400",
        "fees_per_year": 220000,
        "nirf_rank": 4,
        "placement_pct": 98,
        "hostel": True,
        "website": "https://www.iitk.ac.in",
        "courses": ["B.Tech CSE", "B.Tech Physics", "B.Tech AE", "B.S. Mathematics"],
        "overview": "Pioneer in computing education in India; known for academic freedom and research.",
        "accreditation": "NIRF Rank 4"
    },
    {
        "id": "amity-univ",
        "name": "Amity University Noida",
        "city": "Noida",
        "state": "Uttar Pradesh",
        "type": "Private",
        "streams": ["Engineering", "Management", "Law", "Arts"],
        "exams": ["ASAT"],
        "cutoff_percent": 70,
        "cutoff_rank": None,
        "cutoff_label": "ASAT Score or 70%+ in Class 12",
        "fees_per_year": 350000,
        "nirf_rank": 58,
        "placement_pct": 80,
        "hostel": True,
        "website": "https://www.amity.edu",
        "courses": ["B.Tech CSE", "BBA", "B.Com", "BA Journalism", "LLB"],
        "overview": "Large private university with diverse programs and good corporate connections.",
        "accreditation": "NAAC A+"
    },

    # ─── MEDICAL / NEET COLLEGES ──────────────────────────────────
    {
        "id": "aiims-delhi",
        "name": "All India Institute of Medical Sciences Delhi",
        "city": "New Delhi",
        "state": "Delhi",
        "type": "Government (Central)",
        "streams": ["Medicine"],
        "exams": ["NEET-UG"],
        "cutoff_percent": 98,
        "cutoff_rank": 100,
        "cutoff_label": "NEET Score ≥ 720+ (Rank < 100)",
        "fees_per_year": 5000,
        "nirf_rank": 1,
        "placement_pct": 100,
        "hostel": True,
        "website": "https://www.aiims.edu",
        "courses": ["MBBS", "B.Sc Nursing", "B.Sc (Paramedical)"],
        "overview": "India's most prestigious medical institution. Extremely competitive admission.",
        "accreditation": "NAAC A++ | NIRF Rank 1 Medical"
    },
    {
        "id": "maulana-azad-dental",
        "name": "Maulana Azad Medical College",
        "city": "New Delhi",
        "state": "Delhi",
        "type": "Government (State)",
        "streams": ["Medicine"],
        "exams": ["NEET-UG"],
        "cutoff_percent": 96,
        "cutoff_rank": 500,
        "cutoff_label": "NEET Score ≥ 680 (Rank < 500)",
        "fees_per_year": 28000,
        "nirf_rank": 9,
        "placement_pct": 98,
        "hostel": True,
        "website": "https://www.mamc.ac.in",
        "courses": ["MBBS"],
        "overview": "Top government medical college in Delhi with excellent infrastructure.",
        "accreditation": "NAAC A+"
    },
    {
        "id": "jipmer-puducherry",
        "name": "JIPMER Puducherry",
        "city": "Puducherry",
        "state": "Puducherry",
        "type": "Government (Central)",
        "streams": ["Medicine"],
        "exams": ["NEET-UG"],
        "cutoff_percent": 97,
        "cutoff_rank": 200,
        "cutoff_label": "NEET Score ≥ 700 (Rank < 200)",
        "fees_per_year": 10000,
        "nirf_rank": 3,
        "placement_pct": 99,
        "hostel": True,
        "website": "https://jipmer.edu.in",
        "courses": ["MBBS", "B.Sc Nursing"],
        "overview": "One of India's premier medical institutions with central government funding.",
        "accreditation": "NAAC A+"
    },
    {
        "id": "kasturba-medical",
        "name": "Kasturba Medical College Manipal",
        "city": "Manipal",
        "state": "Karnataka",
        "type": "Private (Deemed)",
        "streams": ["Medicine"],
        "exams": ["NEET-UG", "MET"],
        "cutoff_percent": 90,
        "cutoff_rank": 5000,
        "cutoff_label": "NEET Score ≥ 640 (Rank < 5000)",
        "fees_per_year": 2200000,
        "nirf_rank": 4,
        "placement_pct": 99,
        "hostel": True,
        "website": "https://www.manipal.edu/kmc",
        "courses": ["MBBS", "BDS"],
        "overview": "Top-ranked private medical college with excellent facilities and research.",
        "accreditation": "NAAC A++"
    },

    # ─── COMMERCE / MANAGEMENT ────────────────────────────────────
    {
        "id": "iim-ahmedabad",
        "name": "Indian Institute of Management Ahmedabad",
        "city": "Ahmedabad",
        "state": "Gujarat",
        "type": "Government (IIM)",
        "streams": ["Management"],
        "exams": ["CAT (Post-Graduation)"],
        "cutoff_percent": 95,
        "cutoff_rank": None,
        "cutoff_label": "CAT 99+ percentile (Post-graduation pathway)",
        "fees_per_year": 1100000,
        "nirf_rank": 1,
        "placement_pct": 100,
        "hostel": True,
        "website": "https://www.iima.ac.in",
        "courses": ["PGP MBA", "PGPX", "Ph.D."],
        "overview": "World's top management school — career goal for commerce/economics students.",
        "accreditation": "AACSB & AMBA Accredited"
    },
    {
        "id": "hr-college-mumbai",
        "name": "H.R. College of Commerce and Economics",
        "city": "Mumbai",
        "state": "Maharashtra",
        "type": "Government (Autonomous)",
        "streams": ["Commerce"],
        "exams": ["MHT CET for BMS"],
        "cutoff_percent": 92,
        "cutoff_rank": None,
        "cutoff_label": "92%+ in Class 12 Commerce for merit list",
        "fees_per_year": 25000,
        "nirf_rank": None,
        "placement_pct": 90,
        "hostel": False,
        "website": "https://hrcollege.edu",
        "courses": ["B.Com", "BMS", "BAF", "B.Sc IT"],
        "overview": "Mumbai's top commerce college with exceptional alumni network.",
        "accreditation": "NAAC A+"
    },

    # ─── ARTS & DESIGN ────────────────────────────────────────────
    {
        "id": "nid-ahmedabad",
        "name": "National Institute of Design Ahmedabad",
        "city": "Ahmedabad",
        "state": "Gujarat",
        "type": "Government (Autonomous)",
        "streams": ["Design", "Arts"],
        "exams": ["NID DAT"],
        "cutoff_percent": 85,
        "cutoff_rank": None,
        "cutoff_label": "NID DAT (Design Aptitude Test) — portfolio-based",
        "fees_per_year": 130000,
        "nirf_rank": 1,
        "placement_pct": 95,
        "hostel": True,
        "website": "https://www.nid.edu",
        "courses": ["B.Des Product Design", "B.Des Communication Design", "B.Des Textile Design"],
        "overview": "India's premier design institution, globally recognized for creative excellence.",
        "accreditation": "NIRF Rank 1 (Design)"
    },
    {
        "id": "ft-mumbai",
        "name": "Sophia College for Women",
        "city": "Mumbai",
        "state": "Maharashtra",
        "type": "Private (Autonomous)",
        "streams": ["Arts", "Science", "Commerce"],
        "exams": ["Merit-based"],
        "cutoff_percent": 88,
        "cutoff_rank": None,
        "cutoff_label": "88%+ in Class 12 for merit list",
        "fees_per_year": 45000,
        "nirf_rank": None,
        "placement_pct": 85,
        "hostel": True,
        "website": "https://sophiacollege.edu.in",
        "courses": ["BA English", "B.Sc Psychology", "B.Com", "BA Mass Communication"],
        "overview": "One of Mumbai's most respected women's colleges with a rich academic tradition.",
        "accreditation": "NAAC A+"
    },
]

ALL_COLLEGES = COLLEGES + EXTRA_COLLEGES


def get_nearby_colleges(student_city: str, student_state: str, stream: str = None,
                         marks: float = None, budget: float = None):
    """
    Returns colleges sorted by proximity and fit:
    1. Same city (near_level = 'city')
    2. Same state (near_level = 'state')
    3. National (near_level = 'national')
    
    Also computes a match score based on marks vs cutoff.
    """
    results = []
    city_lower = (student_city or '').strip().lower()
    state_lower = (student_state or '').strip().lower()

    for col in ALL_COLLEGES:
        col_city = col['city'].lower()
        col_state = col['state'].lower()

        # Proximity level
        if city_lower and city_lower in col_city:
            near_level = 'city'
            proximity_score = 100
        elif state_lower and state_lower in col_state:
            near_level = 'state'
            proximity_score = 60
        else:
            near_level = 'national'
            proximity_score = 20

        # Stream filter
        if stream:
            stream_lower = stream.lower()
            col_streams = [s.lower() for s in col['streams']]
            if not any(stream_lower in s or s in stream_lower for s in col_streams):
                # Partial match check
                if not any(word in ' '.join(col_streams) for word in stream_lower.split()):
                    continue

        # Budget filter (if provided and not 0)
        if budget and budget > 0:
            budget_inr = budget * 100000  # convert lakhs
            if col['fees_per_year'] > budget_inr * 1.5:  # allow 50% over budget
                continue

        # Marks match score
        cutoff = col.get('cutoff_percent', 0) or 0
        if marks and marks > 0:
            if marks >= cutoff:
                marks_gap = marks - cutoff
                match_pct = min(99, int(75 + min(marks_gap * 2, 24)))
            else:
                gap = cutoff - marks
                if gap > 20:
                    continue  # Too far below cutoff
                match_pct = max(40, int(75 - gap * 3))
        else:
            match_pct = 70

        results.append({
            **col,
            'near_level': near_level,
            'proximity_score': proximity_score,
            'match_pct': match_pct,
        })

    # Sort: city first, then by match%, then state, national
    level_order = {'city': 0, 'state': 1, 'national': 2}
    results.sort(key=lambda c: (level_order[c['near_level']], -c['match_pct']))
    return results
