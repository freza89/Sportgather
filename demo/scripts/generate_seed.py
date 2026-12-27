"""Generate deterministic demo data for the SportGather demo.

Run: python3 scripts/generate_seed.py  -> writes mock/seed.json
All names, numbers and amounts are fictional demo data.
"""
import json
import random
from datetime import date, timedelta
from pathlib import Path

random.seed(2027)

TODAY = "2027-10-05"            # "hari ini" demo (Selasa, sesuai kalender 2027)
ACUAN = date(2027, 6, 14)       # Liga Pelajar Bandung = acuan utama
KU_RULE = "MAX_N"               # MAX_N: KU-N = usia <= N di tanggal acuan (cocok dgn data di Figma). Alternatif UNDER_N: usia < N. Belum diputuskan klien.

BOYS = ["Ahmad", "Raka", "Fikri", "Dimas", "Bima", "Rafi", "Dio", "Zidan", "Farhan", "Arka", "Naufal", "Rizky",
        "Galih", "Haikal", "Ilham", "Kevin", "Luthfi", "Malik", "Nabil", "Omar", "Pandu", "Qais", "Reza", "Satria",
        "Tegar", "Umar", "Vino", "Wira", "Yusuf", "Zaki", "Akbar", "Bagas", "Daffa", "Fadil", "Gibran", "Hafiz"]
GIRLS = ["Kayla", "Nadia", "Salsa", "Alya", "Citra", "Zahra", "Aisyah", "Bunga", "Dinda", "Elsa", "Fara", "Gita",
         "Hana", "Intan", "Jasmine", "Keisha", "Laras", "Mutia", "Nayla", "Putri", "Rania", "Syifa", "Tiara", "Vania"]
LAST = ["Fauzan", "Pratama", "Hakim", "Saputra", "Rizki", "Firmansyah", "Ramadhan", "Maharani", "Azzahra", "Aulia",
        "Putri", "Nabila", "Hidayat", "Kurniawan", "Santoso", "Wijaya", "Gunawan", "Siregar", "Nugraha", "Permana",
        "Setiawan", "Lestari", "Hermawan", "Utami", "Suryadi", "Prasetyo", "Anggraini", "Wibowo"]
PARENT_F = ["Bu Rina", "Bu Sari", "Bu Lia", "Bu Maya", "Bu Tari", "Bu Dewi", "Bu Yuni", "Bu Wulan", "Bu Fitri", "Bu Ani"]
PARENT_M = ["Pak Hadi", "Pak Dedi", "Pak Hendra", "Pak Agus", "Pak Budi", "Pak Joko", "Pak Iwan", "Pak Rudi", "Pak Yanto"]
POS = ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Center", "Guard", "Forward"]

club = {
    "id": "club_bba", "name": "Belajar Basket Akademi", "sport": "Basket", "city": "Bandung", "founded": 2019,
    # Kontak contoh. Logo sengaja kosong agar unggahnya bisa ditunjukkan.
    "about": "Akademi basket untuk usia 7–16 tahun, dari mini basket sampai tim kompetisi.", "address": "GOR Pajajaran, Jl. Pajajaran, Bandung",
    "phone": "0812-0000-2000", "email": "halo@example.com", "instagram": "@belajarbasket.contoh", "website": "belajarbasket.example", "hours": "Sen–Sab, 09.00–20.00",
    "picName": "Rizky Ramadhan", "picRole": "Ketua klub", "picPhone": "0812-3456-7890", "picEmail": "rizky@example.com",
    "docs": {"Akta pendirian": {"file": "contoh-akta-pendirian.pdf", "number": "CONTOH-001"}},
    "plan": {"name": "Pro", "price": 699000, "maxAthletes": 150, "maxCoaches": 10, "renewsAt": "2028-01-01"},
    "bankAccount": {"bank": "BCA", "number": "0000004821", "last4": "4821", "holder": "Belajar Basket Akademi", "status": "verified"},
    "locations": [
        {"id": "loc_paj", "name": "GOR Pajajaran", "address": "Jl. Pajajaran, Bandung", "courts": 2},
        {"id": "loc_sap", "name": "Lapangan Saparua", "address": "Jl. Banda, Bandung", "courts": 1},
    ],
    "season": {"id": "s2027", "name": "Musim 2027", "start": "2027-01-01", "end": "2027-12-20", "kuRule": KU_RULE},
}

staff = [
    {"id": "u_owner", "name": "Rizky Ramadhan", "initials": "RR", "role": "owner", "phone": "0812-3456-7890", "status": "active"},
    {"id": "u_admin", "name": "Dewi Lestari", "initials": "DL", "role": "admin", "phone": "0813-1111-2222", "status": "active"},
    {"id": "u_andi", "name": "Coach Andi", "initials": "CA", "role": "coach", "phone": "0857-3333-4444", "status": "active"},
    {"id": "u_bima", "name": "Coach Bima", "initials": "CB", "role": "coach", "phone": "0812-5555-6666", "status": "active"},
    {"id": "u_sari", "name": "Coach Sari", "initials": "CS", "role": "coach", "phone": "0813-7777-8888", "status": "active"},
    {"id": "u_rudi", "name": "Coach Rudi", "initials": "CR", "role": "coach", "phone": "0856-9999-0000", "status": "invited"},
]
# Profil contoh. Rudi baru diundang, jadi profilnya sengaja kosong.
STAFF_PROFILE = {
    "u_owner": ("1984-05-12", "Jl. Dago, Bandung", "rizky@example.com", "2019-01-10", "Maya Ramadhan", "0812-0000-1001"),
    "u_admin": ("1992-08-23", "Jl. Buah Batu, Bandung", "dewi@example.com", "2021-03-01", "Agus Lestari", "0812-0000-1002"),
    "u_andi": ("1988-11-03", "Jl. Cihampelas, Bandung", "andi@example.com", "2020-02-15", "Rina Andi", "0812-0000-1003", "Teknik dasar & fast break", "Lisensi B (contoh)", "2028-12-31", "lisensi-coach-andi.pdf"),
    "u_bima": ("1990-02-17", "Jl. Setiabudi, Bandung", "bima@example.com", "2021-07-01", "Tari Bima", "0812-0000-1004", "Fisik & defense", "Lisensi C (contoh)", "2027-11-15", "lisensi-coach-bima.pdf"),
    "u_sari": ("1995-06-30", "Jl. Antapani, Bandung", "sari@example.com", "2023-01-09", "Budi Sari", "0812-0000-1005", "Mini basket usia dini", "Lisensi C (contoh)", "2029-03-31", "lisensi-coach-sari.pdf"),
}
PROFILE_KEYS = ["dob", "address", "email", "joinedAt", "emergencyName", "emergencyPhone", "specialty", "license", "licenseUntil", "licenseFile"]
for u in staff:
    if u["id"] in STAFF_PROFILE:
        u["profile"] = dict(zip(PROFILE_KEYS, STAFF_PROFILE[u["id"]]))

teams = [
    {"id": "t_ku8", "name": "KU8 Mini Basket", "ku": 8, "level": "Fun", "coachId": "u_sari", "quota": 20, "fee": "fee_reg", "slots": ["Rab 15.30", "Min 08.00"], "locationId": "loc_paj"},
    {"id": "t_ku10", "name": "KU10 Development", "ku": 10, "level": "Development", "coachId": "u_bima", "quota": 18, "fee": "fee_reg", "slots": ["Rab 16.00", "Sab 08.00"], "locationId": "loc_paj"},
    {"id": "t_ku12e", "name": "KU12 Elite", "ku": 12, "level": "Elite", "coachId": "u_andi", "quota": 15, "fee": "fee_elite", "slots": ["Sel 16.00", "Kam 16.00"], "locationId": "loc_paj"},
    {"id": "t_ku12d", "name": "KU12 Development", "ku": 12, "level": "Development", "coachId": "u_andi", "quota": 24, "fee": "fee_dev", "slots": ["Sel 17.30", "Sab 10.00"], "locationId": "loc_paj"},
    {"id": "t_ku14e", "name": "KU14 Elite", "ku": 14, "level": "Elite", "coachId": "u_rudi", "quota": 15, "fee": "fee_elite", "slots": ["Kam 17.30", "Sab 10.00"], "locationId": "loc_sap"},
    {"id": "t_ku14d", "name": "KU14 Development", "ku": 14, "level": "Development", "coachId": "u_bima", "quota": 18, "fee": "fee_dev", "slots": ["Sel 17.30", "Jum 16.00"], "locationId": "loc_sap"},
    {"id": "t_ku16e", "name": "KU16 Elite", "ku": 16, "level": "Elite", "coachId": "u_rudi", "quota": 15, "fee": "fee_elite", "slots": ["Sab 10.00", "Min 10.00"], "locationId": "loc_sap"},
]
# target counts -> total 142 (KU8 18, KU10 16, KU12e 15, KU12d 20... adjusted so sum = 142)
TEAM_COUNTS = {"t_ku8": 18, "t_ku10": 16, "t_ku12e": 15, "t_ku12d": 20, "t_ku14e": 14, "t_ku14d": 16, "t_ku16e": 12}
EXTRA_UNASSIGNED = 142 - sum(TEAM_COUNTS.values())  # players without a team yet (e.g. new)

fee_packages = [
    {"id": "fee_reg", "name": "Iuran reguler", "desc": "Latihan 2x/minggu", "appliesTo": "KU8 – KU10", "amount": 300000, "cycle": "monthly"},
    {"id": "fee_elite", "name": "Iuran elite", "desc": "Latihan 3x/minggu", "appliesTo": "Tim Elite", "amount": 450000, "cycle": "monthly"},
    {"id": "fee_dev", "name": "Iuran development", "desc": "Latihan 2x/minggu", "appliesTo": "Tim Development", "amount": 350000, "cycle": "monthly"},
    {"id": "fee_reg_once", "name": "Pendaftaran", "desc": "Jersey + asuransi", "appliesTo": "Pemain baru", "amount": 750000, "cycle": "once"},
]
discounts = [
    {"id": "d_sibling", "name": "Diskon saudara", "desc": "Anak ke-2 dst. potongan 15%", "percent": 15, "active": True},
    {"id": "d_prepay", "name": "Bayar 6 bulan di muka", "desc": "Potongan 10%", "percent": 10, "active": True},
    {"id": "d_scholar", "name": "Beasiswa", "desc": "Butuh persetujuan owner", "active": True},
]


def age_at(dob: date, ref: date):
    y = ref.year - dob.year - ((ref.month, ref.day) < (dob.month, dob.day))
    m = (ref.month - dob.month - (1 if ref.day < dob.day else 0)) % 12
    return y, m


def ku_for(dob: date, rule: str = None):
    rule = rule or KU_RULE
    y, _ = age_at(dob, ACUAN)
    n = y if rule == "MAX_N" else y + 1   # smallest even N with age <= N (MAX_N) or age < N (UNDER_N)
    if n % 2:
        n += 1
    return max(8, min(16, n))


def dob_for_ku(ku):
    # age at ACUAN in [ku-2, ku-1] for UNDER_N
    years = random.choice([ku - 1, ku] if KU_RULE == "MAX_N" else [ku - 2, ku - 1])
    if ku == 8:
        years = random.choice([7, 8] if KU_RULE == "MAX_N" else [6, 7])
    start = ACUAN - timedelta(days=int((years + 1) * 365.25) - 5)
    return start + timedelta(days=random.randint(5, 355))


players, guardians = [], []
used = set()
gid = 0
pid = 0
fixed = [  # players referenced by name in the Figma screens
    ("Ahmad", "Fauzan", "t_ku12e", "M", date(2015, 2, 3), "Bu Rina Marlina", "0812-2233-4455", "Shooting Guard", 7),
    ("Kayla", "Maharani", "t_ku12e", "F", date(2015, 9, 14), "Pak Hadi", "0813-4411-2290", "Point Guard", 11),
    ("Nadia", "Azzahra", "t_ku12e", "F", date(2017, 7, 2), "Pak Dedi", "0812-7781-3321", "Forward", 4),
    ("Bima", "Rizki", "t_ku12e", "M", date(2017, 1, 9), "Bu Yuni", "0857-1209-8876", "Center", 21),
    ("Salsa", "Aulia", "t_ku12e", "F", date(2015, 5, 20), "Bu Wulan", "0813-5532-1180", "Guard", 9),
    ("Raka", "Pratama", "t_ku14d", "M", date(2014, 4, 11), "Bu Sari", "0857-2231-9088", "Forward", 15),
    ("Fikri", "Hakim", "t_ku16e", "M", date(2012, 3, 10), "Bu Lia", "0813-8812-0034", "Guard", 5),
    ("Dimas", "Saputra", "t_ku8", "M", date(2019, 11, 2), "Bu Tari", "0812-6620-4471", "Guard", 3),
]
team_fill = {k: 0 for k in TEAM_COUNTS}


def new_guardian(name, phone):
    global gid
    gid += 1
    g = {"id": f"g{gid:03d}", "name": name, "phone": phone, "waOptIn": True, "photoConsent": random.random() > 0.3}
    guardians.append(g)
    return g


def add_player(first, last, team_id, sex, dob, guardian, pos=None, number=None):
    global pid
    pid += 1
    team = next((t for t in teams if t["id"] == team_id), None) if team_id else None
    y, m = age_at(dob, ACUAN)
    docs = "complete"
    r = random.random()
    if r < 0.05:
        docs = "missing_birth_cert"
    elif r < 0.09:
        docs = "missing_photo"
    p = {
        "id": f"p{pid:03d}", "name": f"{first} {last}", "initials": (first[0] + last[0]).upper(), "sex": sex,
        "dob": dob.isoformat(), "ageAtAcuan": f"{y} th {m} bln", "ku": ku_for(dob), "kuIfUnderN": ku_for(dob, "UNDER_N"), "teamId": team_id,
        "position": pos or random.choice(POS), "number": number or random.randint(1, 30),
        "guardianIds": [guardian["id"]], "documents": docs, "school": random.choice(["SD Al Azhar 30", "SDN Sukajadi", "SD Taruna Bakti", "SMP 2 Bandung", "SMP Salman Al Farisi", "SMA 3 Bandung"]),
        "medical": None, "attendance30d": round(random.uniform(0.74, 0.98), 2), "joinedAt": f"20{random.randint(22, 27)}-0{random.randint(1, 9)}-01",
        "status": "active",
    }
    if team and team["ku"] < p["ku"]:
        p["playStatus"] = "play_down"
    elif team and team["ku"] > p["ku"]:
        p["playStatus"] = f"play_up_from_KU{p['ku']}"
    else:
        p["playStatus"] = "ok"
    if team_id:
        team_fill[team_id] += 1
    players.append(p)
    return p


for f, l, t, s, d, gname, gphone, pos, num in fixed:
    g = new_guardian(gname, gphone)
    p = add_player(f, l, t, s, d, g, pos, num)
    used.add(p["name"])
players[0]["medical"] = "Asma ringan — bawa inhaler saat latihan"
players[0]["attendance30d"] = 0.88  # 7 dari 8 latihan, sama dengan riwayat di aplikasi
players[5]["documents"] = "missing_birth_cert"
players[7]["documents"] = "missing_photo"

for team in teams:
    while team_fill[team["id"]] < TEAM_COUNTS[team["id"]]:
        sex = random.choice("MF")
        first = random.choice(BOYS if sex == "M" else GIRLS)
        last = random.choice(LAST)
        name = f"{first} {last}"
        if name in used:
            continue
        used.add(name)
        g = new_guardian(random.choice(PARENT_F + PARENT_M) + " " + last, f"08{random.randint(11, 59)}-{random.randint(1000, 9999)}-{random.randint(1000, 9999)}")
        add_player(first, last, team["id"], sex, dob_for_ku(team["ku"]), g)

for _ in range(EXTRA_UNASSIGNED):
    sex = random.choice("MF")
    first = random.choice(BOYS if sex == "M" else GIRLS)
    last = random.choice(LAST)
    if f"{first} {last}" in used:
        last = random.choice(LAST) + "a"
    used.add(f"{first} {last}")
    g = new_guardian(random.choice(PARENT_F) + " " + last, f"08{random.randint(11, 59)}-{random.randint(1000, 9999)}-{random.randint(1000, 9999)}")
    add_player(first, last, None, sex, dob_for_ku(random.choice([10, 12, 14])), g)

# Sibling: Zahra Fauziah (KU8) shares guardian with Ahmad -> sibling discount demo
zahra_dob = date(2019, 3, 21)
zahra = add_player("Zahra", "Fauziah", "t_ku8", "F", zahra_dob, guardians[0], "Guard", 8)
TEAM_COUNTS["t_ku8"] += 0
# keep total 142 active: mark the last unassigned player as inactive instead
for p in reversed(players):
    if p["teamId"] is None:
        p["status"] = "inactive"
        break

# Pending registrations (verifikasi)
registrations = [
    {"id": "r1", "child": "Zidan Ramadhan", "dob": "2015-08-17", "guardian": "Bu Maya", "phone": "0812-9988-7766", "via": "link", "submittedAgo": "2 jam lalu", "kuAuto": 12, "medical": "Tidak ada",
     "docs": [{"type": "Akta kelahiran", "check": "Tgl lahir cocok", "tone": "success"}, {"type": "Kartu keluarga", "check": "Terbaca", "tone": "success"}, {"type": "Pas foto", "check": "Buram", "tone": "warning"}]},
    {"id": "r2", "child": "Alya Putri", "dob": "2017-02-10", "guardian": "Pak Agus", "phone": "0813-2211-3344", "via": "QR", "submittedAgo": "5 jam lalu", "kuAuto": 10, "medical": "Tidak ada",
     "docs": [{"type": "Akta kelahiran", "check": "Tgl lahir cocok", "tone": "success"}, {"type": "Kartu keluarga", "check": "Terbaca", "tone": "success"}, {"type": "Pas foto", "check": "Jelas", "tone": "success"}]},
    {"id": "r3", "child": "M. Farhan", "dob": "2013-06-01", "guardian": "Bu Fitri", "phone": "0857-6677-8899", "via": "link", "submittedAgo": "kemarin", "kuAuto": 14, "medical": "Alergi kacang",
     "docs": [{"type": "Akta kelahiran", "check": "Belum diunggah", "tone": "danger"}, {"type": "Kartu keluarga", "check": "Terbaca", "tone": "success"}, {"type": "Pas foto", "check": "Jelas", "tone": "success"}]},
    {"id": "r4", "child": "Citra Nabila", "dob": "2016-11-30", "guardian": "Bu Ani", "phone": "0812-4545-1212", "via": "link", "submittedAgo": "kemarin", "kuAuto": 10, "medical": "Tidak ada",
     "docs": [{"type": "Akta kelahiran", "check": "Tgl lahir cocok", "tone": "success"}, {"type": "Kartu keluarga", "check": "Terbaca", "tone": "success"}, {"type": "Pas foto", "check": "Jelas", "tone": "success"}]},
]

competitions = [
    {"id": "c_lp", "name": "Liga Pelajar Bandung", "kind": "Kompetisi utama", "organizer": "Panitia Liga Pelajar", "acuan": "2027-06-14", "kus": [10, 12, 14], "teams": 5, "status": "primary"},
    {"id": "c_pw", "name": "Piala Walikota", "kind": "Turnamen", "organizer": "Pemkot Bandung", "acuan": "2027-08-02", "kus": [12, 14, 16], "teams": 4, "status": "registration"},
    {"id": "c_fm", "name": "Festival Mini Basket", "kind": "Festival", "organizer": "Komunitas", "acuan": "2027-03-10", "kus": [8, 10], "teams": 2, "status": "done"},
]

# Jadwal minggu 4–10 Okt 2027 (Senin–Minggu)
sessions = [
    {"id": "s1", "date": "2027-10-05", "start": "15.30", "end": "17.00", "teamId": "t_ku8", "type": "training", "locationId": "loc_paj", "status": "scheduled"},
    {"id": "s2", "date": "2027-10-05", "start": "16.00", "end": "17.30", "teamId": "t_ku12e", "type": "training", "locationId": "loc_paj", "status": "ongoing"},
    {"id": "s3", "date": "2027-10-05", "start": "17.30", "end": "19.00", "teamId": "t_ku14d", "type": "training", "locationId": "loc_sap", "status": "scheduled"},
    {"id": "s4", "date": "2027-10-06", "start": "15.30", "end": "17.00", "teamId": "t_ku8", "type": "training", "locationId": "loc_paj", "status": "scheduled"},
    {"id": "s5", "date": "2027-10-06", "start": "16.00", "end": "17.30", "teamId": "t_ku10", "type": "training", "locationId": "loc_paj", "status": "scheduled"},
    {"id": "s6", "date": "2027-10-07", "start": "16.00", "end": "17.30", "teamId": "t_ku12e", "type": "training", "locationId": "loc_paj", "status": "scheduled"},
    {"id": "s7", "date": "2027-10-07", "start": "17.30", "end": "19.00", "teamId": "t_ku14e", "type": "training", "locationId": "loc_sap", "status": "scheduled"},
    {"id": "s8", "date": "2027-10-08", "start": None, "end": None, "teamId": None, "type": "holiday", "title": "Libur sekolah — GOR dipakai acara sekolah", "status": "holiday"},
    {"id": "s9", "date": "2027-10-09", "start": "08.00", "end": "10.00", "teamId": "t_ku12e", "type": "match", "title": "Uji tanding vs Sky Academy", "locationId": "loc_paj", "status": "scheduled"},
    {"id": "s10", "date": "2027-10-09", "start": "10.00", "end": "11.30", "teamId": "t_ku16e", "type": "training", "locationId": "loc_sap", "status": "scheduled"},
    {"id": "s11", "date": "2027-10-10", "start": "08.00", "end": "09.30", "teamId": "t_ku8", "type": "training", "locationId": "loc_paj", "status": "scheduled"},
]

# RSVP for KU12 Elite sessions
ku12e = [p for p in players if p["teamId"] == "t_ku12e"]
rsvp = []
for s in ["s2", "s6", "s9"]:
    for p in ku12e:
        status = "yes"
        reason = None
        if s == "s2" and p["name"] == "Nadia Azzahra":
            status, reason = "excused", "Les tambahan"
        elif s == "s2" and p["name"] == "Bima Rizki":
            status, reason = "sick", "Flu"
        elif s == "s2" and p["name"] == "Salsa Aulia":
            status = "pending"
        elif s == "s6" and p["name"] == "Ahmad Fauzan":
            status = "pending"
        elif s == "s6" and random.random() < 0.15:
            status = "pending"
        rsvp.append({"sessionId": s, "playerId": p["id"], "status": status, "reason": reason})

# RSVP sesi tim lain. Generator acak terpisah supaya data di atas tidak ikut bergeser.
rng = random.Random(5)
for s in sessions:
    if s["teamId"] in (None, "t_ku12e"):
        continue
    for p in players:
        if p["teamId"] != s["teamId"] or p["status"] != "active":
            continue
        x = rng.random()
        status, reason = ("yes", None) if x < 0.8 else ("excused", "Acara keluarga") if x < 0.86 else ("sick", "Demam") if x < 0.9 else ("pending", None)
        if p["name"] == "Zahra Fauziah":
            status, reason = ("yes", None) if s["id"] == "s1" else ("pending", None)
        rsvp.append({"sessionId": s["id"], "playerId": p["id"], "status": status, "reason": reason})

# Invoices October 2027 — target: 142 total, 124 paid, 7 pending, 11 overdue
invoices = []
active = [p for p in players if p["status"] == "active"]
fee_amount = {"fee_reg": 300000, "fee_elite": 450000, "fee_dev": 350000}
statuses = ["paid"] * 125 + ["pending"] * 6 + ["overdue"] * 11
random.shuffle(statuses)
force = {"Raka Pratama": "overdue", "Nadia Azzahra": "pending", "Ahmad Fauzan": "pending", "Kayla Maharani": "paid", "Dimas Saputra": "paid", "Fikri Hakim": "paid", "Zahra Fauziah": "paid"}
methods = ["Transfer bank"] * 7 + ["Tunai"]
for i, p in enumerate(active):
    team = next((t for t in teams if t["id"] == p["teamId"]), None)
    pkg = team["fee"] if team else "fee_dev"
    amount = fee_amount[pkg]
    note = None
    if p["name"] == "Zahra Fauziah":
        amount = int(amount * 0.85); note = "Diskon saudara 15%"
    if p["name"] == "Fikri Hakim":
        amount = int(amount * 0.5); note = "Beasiswa 50%"
    st = force.get(p["name"], statuses[i % len(statuses)])
    inv = {"id": f"inv{i + 1:03d}", "playerId": p["id"], "period": "2027-10", "packageId": pkg, "amount": amount, "due": "2027-10-01" if st == "overdue" else "2027-10-10",
           "status": st, "note": note}
    if st == "paid":
        m = "Tunai" if p["name"] == "Dimas Saputra" else ("Transfer bank" if p["name"] in ("Fikri Hakim", "Kayla Maharani") else random.choice(methods))
        inv["method"] = m
        inv["paidAt"] = f"2027-10-0{min(5, random.randint(1, 7))}"  # tidak melewati TODAY
        if p["name"] == "Zahra Fauziah":  # selaras dengan riwayat h1
            inv["method"], inv["paidAt"] = "Transfer bank", "2027-10-01"
    invoices.append(inv)

# Dua orang tua sudah mengirim bukti transfer dan menunggu dicek admin
name_of = {p["id"]: p["name"] for p in players}
guardian_of = {p["id"]: next(g["name"] for g in guardians if g["id"] == p["guardianIds"][0]) for p in players}
waiting = [i for i in invoices if i["status"] == "pending" and name_of[i["playerId"]] not in ("Ahmad Fauzan", "Nadia Azzahra")][:2]
for inv, day in zip(waiting, ("2027-10-04", "2027-10-05")):
    inv["proof"] = {"at": day, "sender": guardian_of[inv["playerId"]].split(" ", 1)[1], "file": f"bukti-transfer-{inv['id']}.jpg"}

zahra["attendance30d"] = 0.89
zahra["school"] = players[0]["school"]
zahra["documents"] = "missing_docs"  # contoh alur unggah akta & KK oleh orang tua

# history for Ahmad + Zahra (parent demo)
history = [
    {"id": "h1", "playerId": zahra["id"], "label": "Iuran Okt", "date": "2027-10-01", "method": "Transfer bank", "amount": 255000},
    {"id": "h2", "playerId": players[0]["id"], "label": "Iuran Sep", "date": "2027-09-05", "method": "Transfer bank", "amount": 450000},
    {"id": "h3", "playerId": zahra["id"], "label": "Iuran Sep", "date": "2027-09-05", "method": "Transfer bank", "amount": 255000},
    {"id": "h4", "playerId": players[0]["id"], "label": "Iuran Agu", "date": "2027-08-03", "method": "Transfer bank", "amount": 450000},
]

# Penerima beasiswa yang masih menunggu: pemain elite yang belum mendapat potongan
scholar = next(p for p in players if p["teamId"] == "t_ku14e")
approvals = [
    {"id": "ap1", "type": "bank_change", "title": "Ganti rekening penerimaan", "by": "Dewi Lestari (Admin)", "ago": "2 jam lalu", "status": "pending",
     "from": {"bank": "BCA", "number": "0000004821", "last4": "4821", "holder": "Belajar Basket Akademi"}, "to": {"bank": "Mandiri", "number": "0000000001907", "last4": "1907", "holder": "Belajar Basket Akademi", "nameMatch": True},
     "reason": "Rekening BCA akan ditutup akhir bulan; klub memindahkan operasional ke Mandiri."},
    {"id": "ap2", "type": "play_down", "title": "Play-down KU: Kayla Maharani", "playerId": players[1]["id"], "toTeamId": "t_ku10", "by": "Coach Andi", "ago": "kemarin", "status": "pending",
     "detail": "Dari KU12 Elite ke KU10 Development untuk sesi latihan saja (cedera ringan, adaptasi).", "reason": "Pemulihan cedera pergelangan kaki."},
    {"id": "ap3", "type": "scholarship", "title": f"Beasiswa 50%: {scholar['name']}", "playerId": scholar["id"], "by": "Dewi Lestari (Admin)", "ago": "2 hari lalu", "status": "pending",
     "detail": "Potongan 50% iuran elite (Rp225.000/bulan) selama Musim 2027.", "reason": "Prestasi: MVP Festival Mini Basket; kondisi ekonomi keluarga."},
]

skill_aspects = ["Dribbling", "Shooting", "Passing", "Defense", "Rebound", "Sikap & disiplin"]
assessments = [
    {"playerId": players[0]["id"], "period": "2027-09", "coachId": "u_andi", "shared": True,
     "scores": {"Dribbling": 4, "Shooting": 4, "Passing": 3, "Defense": 4, "Rebound": 3, "Sikap & disiplin": 5},
     "prev": {"Dribbling": 4, "Shooting": 3, "Passing": 3, "Defense": 3, "Rebound": 3, "Sikap & disiplin": 5},
     "note": "Keputusan saat fast break makin baik. Fokus berikutnya: tangan kiri saat layup."},
    {"playerId": players[0]["id"], "period": "2027-08", "coachId": "u_andi", "shared": True,
     "scores": {"Dribbling": 4, "Shooting": 3, "Passing": 3, "Defense": 3, "Rebound": 3, "Sikap & disiplin": 5},
     "prev": {"Dribbling": 3, "Shooting": 3, "Passing": 3, "Defense": 3, "Rebound": 2, "Sikap & disiplin": 5},
     "note": "Kontrol bola saat ditekan sudah lebih tenang. Terus latih tembakan dari sayap."},
    {"playerId": players[0]["id"], "period": "2027-07", "coachId": "u_andi", "shared": True,
     "scores": {"Dribbling": 3, "Shooting": 3, "Passing": 3, "Defense": 3, "Rebound": 2, "Sikap & disiplin": 5},
     "prev": {"Dribbling": 3, "Shooting": 3, "Passing": 2, "Defense": 3, "Rebound": 2, "Sikap & disiplin": 4},
     "note": "Semangat dan disiplin sangat baik. Perlu lebih berani berebut rebound."},
]

# Nilai per sesi September untuk dua tim Coach Andi: semua aspek dinilai, hanya pemain yang hadir
# (riwayat hadirnya mengikuti lib/history.ts). Generator acak terpisah supaya data lain tidak bergeser.
HARI_ID = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]
TODAY_D = date.fromisoformat(TODAY)

def tidak_hadir(p, team):
    days = {s.split(" ")[0] for s in team["slots"]}
    dates = [d for d in (TODAY_D + timedelta(days=i - 30) for i in range(30)) if HARI_ID[d.weekday()] in days]
    n = int((1 - p["attendance30d"]) * len(dates) + 0.5)
    code = sum(ord(c) for c in p["id"])
    return {dates[(code + i * 3) % len(dates)] for i in range(n)}

srng = random.Random(15)
NILAI_AHMAD = {"Dribbling": 4, "Shooting": 4, "Passing": 3, "Defense": 4, "Rebound": 3, "Sikap & disiplin": 5}
session_scores = []
for team in [t for t in teams if t["coachId"] == "u_andi"]:
    days = {s.split(" ")[0] for s in team["slots"]}
    dates = [d for d in (date(2027, 9, 1) + timedelta(days=i) for i in range(30)) if HARI_ID[d.weekday()] in days]
    for p in players:
        if p["teamId"] != team["id"] or p["status"] != "active" or p["joinedAt"] > "2027-09-01":
            continue
        base = NILAI_AHMAD if p is players[0] else {a: srng.choice([2, 3, 3, 4, 4]) for a in skill_aspects}
        absent = tidak_hadir(p, team)
        for d in dates:
            if d in absent:
                continue
            shift = {a: srng.choice([-1, 0, 0, 0, 1]) for a in skill_aspects}
            session_scores.append({"sessionId": f"h-{team['id']}-{d}", "teamId": team["id"], "date": d.isoformat(), "playerId": p["id"], "coachId": "u_andi",
                                   "scores": {a: max(1, min(5, base[a] + shift[a])) for a in skill_aspects}})

# Rapor September Ahmad adalah rekap dari sesi di atas
mine = [r for r in session_scores if r["playerId"] == players[0]["id"]]
mine[0]["note"] = "Layup kanan sudah rapi, tangan kiri masih ragu."
rapor = assessments[0]
rapor["scores"] = {}
for a in skill_aspects:
    xs = [r["scores"][a] for r in mine if a in r["scores"]]
    rapor["scores"][a] = int(sum(xs) / len(xs) * 10 + 0.5) / 10
rapor["sessions"] = len(mine)
print("Ahmad Sep:", rapor["scores"], "rata-rata", round(sum(rapor["scores"].values()) / 6, 2), "|", len(session_scores), "nilai sesi")

announcements = [
    {"id": "an1", "title": "Jadwal uji tanding KU12", "teamIds": ["t_ku12e", "t_ku12d"], "body": "Uji tanding vs Sky Academy, Sabtu 9 Okt pukul 08.00 di GOR Pajajaran. Kumpul 07.30.", "audience": "Tim KU12", "date": "2027-10-03", "read": 28, "total": 31, "by": "Coach Andi"},
    {"id": "an2", "title": "Pembayaran iuran Oktober", "teamIds": None, "body": "Iuran Oktober sudah terbit. Transfer ke rekening klub, lalu kirim buktinya di aplikasi paling lambat 10 Okt.", "audience": "Semua", "date": "2027-10-01", "read": 131, "total": 142, "by": "Admin"},
    {"id": "an3", "title": "Foto kegiatan festival", "teamIds": None, "body": "Foto Festival Mini Basket sudah tersedia di galeri klub. Terima kasih sudah hadir.", "audience": "Semua", "date": "2027-09-25", "read": 120, "total": 142, "by": "Admin"},
]

# Buku kas: pengeluaran, pemasukan di luar iuran, dan ringkasan iuran bulan lalu.
# Iuran bulan berjalan tidak ditulis di sini karena dihitung dari invoices. Tanpa random agar data lain tidak bergeser.
transactions = []
def trx(date, kind, category, desc, amount, method="Transfer bank"):
    transactions.append({"id": f"tr{len(transactions) + 1:03d}", "date": date, "type": kind, "category": category, "desc": desc, "amount": amount, "method": method})

NAMA_BULAN = {4: "April", 5: "Mei", 6: "Juni", 7: "Juli", 8: "Agustus", 9: "September", 10: "Oktober"}
HONOR = [("Coach Andi", 5200000), ("Coach Bima", 4600000), ("Coach Sari", 3200000), ("Coach Rudi", 4800000)]
IURAN = {5: (112, 40150000), 6: (115, 41200000), 7: (118, 42350000), 8: (121, 43300000), 9: (124, 44150000)}
LAIN = {
    5: [("20", "out", "Perlengkapan", "20 bola basket ukuran 6 dan 7", 5400000), ("22", "in", "Pendaftaran", "3 pemain baru", 2250000)],
    6: [("05", "out", "Kompetisi", "Pendaftaran Liga Pelajar, 5 tim", 6500000), ("12", "out", "Kompetisi", "Transportasi & konsumsi Liga Pelajar", 4300000), ("02", "in", "Sponsor", "Sponsor jersey Liga Pelajar", 7500000)],
    7: [("08", "in", "Pendaftaran", "5 pemain baru", 3750000), ("15", "out", "Perlengkapan", "Rompi latihan & cone", 1850000)],
    8: [("01", "out", "Kompetisi", "Pendaftaran Piala Walikota, 4 tim", 4800000), ("14", "in", "Jersey & merchandise", "Penjualan 24 jersey", 3600000), ("18", "out", "Perlengkapan", "Cetak 30 jersey", 3300000)],
    9: [("10", "in", "Pendaftaran", "2 pemain baru", 1500000), ("16", "out", "Perlengkapan", "Papan taktik & peluit", 780000), ("24", "out", "Operasional", "Servis pompa & kotak P3K", 650000)],
    10: [("02", "in", "Sponsor", "Sponsor lokal bulan Oktober", 2500000), ("03", "out", "Perlengkapan", "6 bola ukuran 5 untuk KU8", 1350000), ("04", "in", "Jersey & merchandise", "Penjualan 6 jersey", 900000), ("05", "out", "Kompetisi", "Konsumsi uji tanding vs Sky Academy", 850000)],
}
for m in range(5, 11):
    ym = f"2027-{m:02d}"
    for coach, amount in HONOR:
        trx(f"{ym}-01", "out", "Honor pelatih", f"{coach}, honor {NAMA_BULAN[m - 1]}", amount)
    trx(f"{ym}-01", "out", "Sewa lapangan", f"GOR Pajajaran, {NAMA_BULAN[m]}", 6800000)
    trx(f"{ym}-01", "out", "Sewa lapangan", f"Lapangan Saparua, {NAMA_BULAN[m]}", 2400000)
    trx(f"{ym}-01", "out", "Langganan aplikasi", "SportGather paket Pro", 699000, "VA BCA")
    trx(f"{ym}-03", "out", "Operasional", "Internet, air minum, dan kebersihan", 950000, "Tunai")
    if m in IURAN:
        n, amount = IURAN[m]
        trx(f"{ym}-10", "in", "Iuran", f"Iuran {NAMA_BULAN[m]}, {n} pembayaran", amount, "Transfer & tunai")
    for day, kind, category, desc, amount in LAIN[m]:
        trx(f"{ym}-{day}", kind, category, desc, amount)

# Setiap catatan punya bukti; satu sengaja kosong sebagai contoh "Lengkapi"
for t in transactions:
    if t["desc"] != "Konsumsi uji tanding vs Sky Academy":
        t["proof"] = f"{'rekap-iuran' if t['category'] == 'Iuran' else 'bukti-terima' if t['type'] == 'in' else 'nota'}-{t['id']}.pdf"

# Pembelian dan biaya operasional dicatat admin; sisanya owner
for t in transactions:
    if t["type"] == "out" and t["category"] in ("Perlengkapan", "Operasional", "Kompetisi"):
        t["by"] = "u_admin"

def fasilitas(fid, name, kind="court", **extra):
    return {"id": fid, "name": name, "kind": kind, "status": "repair" if extra else "ready", **extra}
FASILITAS = {
    "loc_paj": [fasilitas("f1", "Lapangan 1"), fasilitas("f2", "Lapangan 2", note="Jaring ring sobek", since="2027-10-03"),
                fasilitas("f3", "Ruang ganti", "support"), fasilitas("f4", "Gudang alat", "support")],
    "loc_sap": [fasilitas("f5", "Lapangan 1"), fasilitas("f6", "Papan skor", "support")],
}
for l in club["locations"]:
    l["facilities"] = FASILITAS[l["id"]]
    assert l["courts"] == sum(1 for f in l["facilities"] if f["kind"] == "court")

def barang(n, name, category, loc, good, damaged, minimum, *loans):
    return {"id": f"inv_i{n}", "name": name, "category": category, "locationId": loc, "good": good, "damaged": damaged, "min": minimum,
            "loans": [{"id": f"ln{n}{i}", "staffId": s, "qty": q, "date": d} for i, (s, q, d) in enumerate(loans)]}
inventory = [
    barang(1, "Bola basket ukuran 7", "Bola", "loc_paj", 24, 3, 20, ("u_andi", 8, "2027-10-05")),
    barang(2, "Bola basket ukuran 5", "Bola", "loc_paj", 14, 1, 16, ("u_sari", 6, "2027-10-04")),
    barang(3, "Rompi latihan", "Jersey & rompi", "loc_paj", 40, 0, 30),
    barang(4, "Cone latihan", "Alat latihan", "loc_sap", 36, 4, 30, ("u_bima", 12, "2027-10-02")),
    barang(5, "Tangga kelincahan", "Alat latihan", "loc_sap", 4, 0, 3),
    barang(6, "Kotak P3K", "Kesehatan", "loc_paj", 1, 0, 2),
    barang(7, "Papan taktik", "Perlengkapan tanding", "loc_paj", 5, 0, 4),
]

import_preview = {
    "file": "data_pemain_BBA_2027.xlsx", "rows": 148, "columnsMatched": 9,
    "ready": 139, "fix": 6, "duplicate": 3,
    "sample": [
        {"row": 12, "name": "Ahmad Fauzan", "dob": "03-02-2015", "ku": "KU12", "status": "ready"},
        {"row": 13, "name": "Kayla Maharani", "dob": "14-09-2015", "ku": "KU12", "status": "ready"},
        {"row": 27, "name": "Raka Pratama", "dob": "", "ku": "", "status": "fix", "issue": "Tgl lahir kosong"},
        {"row": 41, "name": "Nadia Azzahra", "dob": "31-02-2016", "ku": "", "status": "fix", "issue": "Format tanggal salah"},
        {"row": 58, "name": "Fikri Hakim", "dob": "22-05-2014", "ku": "KU14", "status": "duplicate", "issue": "Duplikat baris 9"},
    ],
}

seed = {
    "_meta": {"today": TODAY, "acuanUtama": ACUAN.isoformat(), "kuRule": KU_RULE, "note": "Data fiktif untuk demo. Semua angka contoh."},
    "club": club, "staff": staff, "teams": teams, "players": players, "guardians": guardians,
    "registrations": registrations, "competitions": competitions, "sessions": sessions, "rsvp": rsvp,
    "feePackages": fee_packages, "discounts": discounts, "invoices": invoices, "paymentHistory": history,
    "transactions": transactions, "inventory": inventory, "openingBalance": {"date": "2027-05-01", "amount": 12500000}, "approvals": approvals, "skillAspects": skill_aspects, "assessments": assessments, "sessionScores": session_scores,
    "announcements": announcements, "importPreview": import_preview,
    "demoUsers": {
        "owner": "u_owner", "admin": "u_admin", "coach": "u_andi",
        "parent": {"guardianId": guardians[0]["id"], "name": "Bu Rina Marlina", "children": [players[0]["id"], zahra["id"]]},
    },
}

out = Path(__file__).resolve().parent.parent / "mock" / "seed.json"
out.write_text(json.dumps(seed, ensure_ascii=False, indent=1))
act = [p for p in players if p["status"] == "active"]
print("players active:", len(act), "| guardians:", len(guardians), "| invoices:", len(invoices))
print({k: sum(1 for i in invoices if i["status"] == k) for k in ["paid", "pending", "overdue"]})
print("team fill:", {t["id"]: sum(1 for p in act if p["teamId"] == t["id"]) for t in teams})
