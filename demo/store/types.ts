export type Role = "owner" | "admin" | "coach" | "parent";
export type KuRule = "MAX_N" | "UNDER_N";
export type Ku = 8 | 10 | 12 | 14 | 16 | "lulus";
export type Tone = "success" | "warning" | "danger" | "info";

export interface Meta {
  today: string;
  acuanUtama: string;
  kuRule: KuRule;
  note: string;
}
export interface Location {
  id: string;
  name: string;
  address: string;
  /** Selalu sama dengan jumlah fasilitas berjenis court. */
  courts: number;
  facilities: Facility[];
  inactive?: boolean;
}
export interface Facility {
  id: string;
  name: string;
  kind: "court" | "support";
  status: "ready" | "repair";
  note?: string;
  since?: string;
}
export interface Loan {
  id: string;
  staffId: string;
  qty: number;
  date: string;
}
export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  /** Kosong: disimpan di tempat lain. */
  locationId?: string;
  /** Kondisi baik, termasuk yang sedang dipinjam. */
  good: number;
  damaged: number;
  /** Di bawah ini ditandai menipis. */
  min: number;
  loans: Loan[];
}
export interface BankAccount {
  bank: string;
  /** Hanya tampil utuh di layar bayar orang tua. */
  number: string;
  last4: string;
  holder: string;
  /** none: klub baru yang belum mengisi rekening (state kosong). */
  status: "verified" | "none";
}
export interface ClubDoc {
  /** Nama berkas saja; isinya tidak disimpan di demo. */
  file: string;
  number?: string;
  until?: string;
}
export interface Club {
  id: string;
  name: string;
  sport: string;
  city: string;
  founded: number;
  /** Logo kecil (data URL), hanya di browser ini. */
  logo?: string;
  about?: string;
  address?: string;
  phone?: string;
  email?: string;
  instagram?: string;
  website?: string;
  hours?: string;
  /** Penanggung jawab resmi klub. */
  picName?: string;
  picRole?: string;
  picPhone?: string;
  picEmail?: string;
  /** Dokumen legalitas menurut jenisnya, lihat CLUB_DOCS. */
  docs?: Record<string, ClubDoc>;
  plan: { name: string; price: number; maxAthletes: number; maxCoaches: number; renewsAt: string };
  bankAccount: BankAccount;
  locations: Location[];
  season: { id: string; name: string; start: string; end: string };
}
/** Semua opsional: staf baru diundang hanya dengan nama dan nomor. */
export interface StaffProfile {
  dob?: string;
  address?: string;
  email?: string;
  joinedAt?: string;
  emergencyName?: string;
  emergencyPhone?: string;
  specialty?: string;
  license?: string;
  licenseUntil?: string;
  /** Nama berkas saja; isinya tidak disimpan di demo. */
  licenseFile?: string;
}
export interface Staff {
  id: string;
  name: string;
  initials: string;
  role: "owner" | "admin" | "coach";
  phone: string;
  status: "active" | "invited" | "expired" | "inactive";
  /** Foto kecil (data URL), hanya di browser ini. */
  photo?: string;
  profile?: StaffProfile;
}
export interface Team {
  id: string;
  name: string;
  ku: number;
  level: string;
  coachId: string;
  quota: number;
  fee: string;
  slots: string[];
  locationId: string;
}
/** KU, usia, dan status play-up sengaja tidak disimpan: selalu dihitung (lib/ku.ts). */
export interface Player {
  id: string;
  name: string;
  initials: string;
  sex: "M" | "F";
  dob: string;
  teamId: string | null;
  position: string;
  number: number;
  guardianIds: string[];
  documents: "complete" | "missing_docs" | "missing_birth_cert" | "missing_family_card" | "missing_photo";
  /** Kiriman orang tua yang belum diverifikasi, per jenis dokumen. */
  docUploads?: Record<string, { file: string; at: string; status: "review" | "rejected"; reason?: string }>;
  school: string;
  medical: string | null;
  /** null: pemain baru, belum punya riwayat kehadiran. */
  attendance30d: number | null;
  joinedAt: string;
  status: "active" | "inactive";
  /** Izin latihan di tim KU lebih muda (disetujui owner). */
  playDownTeamId?: string;
  /** Potongan beasiswa (%) untuk tagihan berikutnya. */
  scholarship?: number;
  /** Foto kecil (data URL), hanya di browser ini. */
  photo?: string;
}
export interface Guardian {
  id: string;
  name: string;
  phone: string;
  photo?: string;
  email?: string;
  address?: string;
  waOptIn: boolean;
  photoConsent: boolean;
}
export interface Registration {
  id: string;
  child: string;
  dob: string;
  guardian: string;
  phone: string;
  via: string;
  submittedAgo: string;
  medical: string;
  status: "pending" | "revision" | "approved" | "rejected";
  /** Diisi bila didaftarkan orang tua yang sudah punya akun. */
  guardianId?: string;
  sex?: "M" | "F";
  school?: string;
  note?: string;
  docs: { type: string; check: string; tone: Tone }[];
}
export interface Competition {
  id: string;
  name: string;
  kind: string;
  organizer: string;
  acuan: string;
  kus: number[];
  teams: number;
  status: "primary" | "registration" | "done";
}
export interface Session {
  id: string;
  date: string;
  start: string | null;
  end: string | null;
  teamId: string | null;
  type: "training" | "match" | "holiday";
  title?: string;
  locationId?: string;
  status: "scheduled" | "ongoing" | "done" | "cancelled" | "holiday";
}
export interface Rsvp {
  sessionId: string;
  playerId: string;
  status: "yes" | "excused" | "sick" | "pending";
  reason: string | null;
}
export interface FeePackage {
  id: string;
  name: string;
  desc: string;
  appliesTo: string;
  amount: number;
  cycle: "monthly" | "once";
}
export interface Discount {
  id: string;
  name: string;
  desc: string;
  percent?: number;
  active: boolean;
}
export interface Invoice {
  id: string;
  playerId: string;
  period: string;
  packageId: string;
  amount: number;
  due: string;
  status: "paid" | "pending" | "overdue";
  note: string | null;
  method?: string;
  paidAt?: string;
  /** Bukti transfer yang menunggu dicek admin; tetap disimpan setelah lunas. */
  proof?: { at: string; sender: string; file: string };
  proofRejected?: string;
  /** Tanggal pengingat manual terakhir (maks. 1x per hari). */
  remindedAt?: string;
}
export interface Payment {
  id: string;
  playerId: string;
  label: string;
  date: string;
  method: string;
  amount: number;
}
/** Baris buku kas yang dicatat manual. Iuran bulan berjalan dihitung dari tagihan (lib/finance.ts). */
export interface Transaction {
  id: string;
  date: string;
  type: "in" | "out";
  category: string;
  desc: string;
  amount: number;
  method: string;
  /** Nama berkas nota/bukti saja; isinya tidak disimpan di demo. */
  proof?: string;
  /** ID staf yang mencatat; kosong berarti owner. */
  by?: string;
}
export interface Approval {
  id: string;
  type: "bank_change" | "play_down" | "scholarship" | "data_deletion";
  title: string;
  by: string;
  ago: string;
  status: "pending" | "approved" | "rejected";
  reason: string;
  detail?: string;
  playerId?: string;
  toTeamId?: string;
  rejectReason?: string;
  from?: { bank: string; number: string; last4: string; holder: string };
  to?: { bank: string; number: string; last4: string; holder: string; nameMatch: boolean };
}
export interface Assessment {
  playerId: string;
  period: string;
  coachId: string;
  shared: boolean;
  scores: Record<string, number>;
  prev: Record<string, number>;
  note: string;
  /** Jumlah sesi di balik rekap; kosong untuk rapor lama yang dinilai sekali sebulan. */
  sessions?: number;
}
/** Nilai satu pemain di satu sesi latihan. Bahan rekap bulanan. */
export interface SessionScore {
  sessionId: string;
  teamId: string;
  date: string;
  playerId: string;
  coachId: string;
  scores: Record<string, number>;
  /** Hanya untuk pelatih. */
  note?: string;
}
export interface Announcement {
  id: string;
  title: string;
  body: string;
  /** null: semua orang tua. */
  teamIds: string[] | null;
  /** Diisi bila hanya untuk orang tua tertentu. */
  guardianIds?: string[];
  scheduledFor?: string;
  audience: string;
  date: string;
  read: number;
  total: number;
  by: string;
}

export interface ImportRow {
  row: number;
  name: string;
  dob: string;
  status: "ready" | "fix" | "duplicate";
  issue?: string;
}
export interface ImportPreview {
  file: string;
  rows: number;
  columnsMatched: number;
  ready: number;
  fix: number;
  duplicate: number;
  sample: ImportRow[];
}

/** Data klub yang berasal dari mock/seed.json. */
export interface SeedData {
  _meta: Meta;
  club: Club;
  staff: Staff[];
  teams: Team[];
  players: Player[];
  guardians: Guardian[];
  registrations: Registration[];
  competitions: Competition[];
  sessions: Session[];
  rsvp: Rsvp[];
  feePackages: FeePackage[];
  discounts: Discount[];
  invoices: Invoice[];
  paymentHistory: Payment[];
  transactions: Transaction[];
  inventory: InventoryItem[];
  /** Uang klub sebelum catatan pertama di buku kas. */
  openingBalance: { date: string; amount: number };
  approvals: Approval[];
  importPreview: ImportPreview;
  skillAspects: string[];
  assessments: Assessment[];
  sessionScores: SessionScore[];
  announcements: Announcement[];
  demoUsers: {
    owner: string;
    admin: string;
    coach: string;
    parent: { guardianId: string; name: string; children: string[] };
  };
}

export interface Attendance {
  sessionId: string;
  playerId: string;
  status: "H" | "I" | "S" | "A";
  syncedAt: string | null;
}
export type WaKind = "otp" | "invite" | "reminder" | "announcement" | "receipt" | "info";
export interface WaMessage {
  id: string;
  to: string;
  toName: string;
  text: string;
  at: string;
  kind: WaKind;
  read: boolean;
}
export interface AuditEntry {
  at: string;
  actor: string;
  action: string;
  target: string;
}

export interface Notification {
  id: string;
  role: Role;
  text: string;
  href: string;
  at: string;
  read: boolean;
}
export interface BillingSettings {
  issueDay: string;
  dueDay: string;
  reminders: string;
}
