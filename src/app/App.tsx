import { useEffect, useState, useRef } from "react";
import { ImageWithFallback } from "@/app/components/figma/ImageWithFallback";
import { createStudent, createTeacher, getSchool, listSchools, listStudents, login, logout, refreshSession, type CreateStudentRequest, type CreateTeacherRequest, type LoginResponse, type SchoolResponse, type StudentResponse } from "@/app/api";
import { Toaster, toast } from "sonner";
import logoImg from "@/imports/logo_AdaptIA-1.jpg";
import {
  Users,
  UserPlus,
  Brain,
  LogOut,
  ChevronRight,
  Search,
  Bell,
  Settings,
  BookOpen,
  GraduationCap,
  Home,
  Eye,
  EyeOff,
  Save,
  Trash2,
  Edit3,
  Phone,
  Mail,
  Calendar,
  FileText,
  AlertCircle,
  Wand2,
  Upload,
  X,
  CheckCircle2,
  Loader2,
  RefreshCw,
  User,
  ClipboardList,
  ArrowDownToLine,
  Tag,
  Menu,
  ArrowLeft,
  MessageSquareText,
  Send,
} from "lucide-react";

// ─── Logo ─────────────────────────────────────────────────────────────────────

function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <div
      className="flex-shrink-0 rounded-full overflow-hidden"
      style={{ width: size, height: size, background: "#f6bd01" }}
    >
      <ImageWithFallback
        src={logoImg}
        alt="AdaptIA"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center",
          display: "block",
        }}
      />
    </div>
  );
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface Student {
  id: number | string;
  name: string;
  age: number;
  grade: string;
  birthDate?: string;
  schoolId?: string;
  neurodivergence: string[];
  email: string;
  phone: string;
  guardianName: string;
  observations: string;
  enrolledAt: string;
  avatar: string;
}

interface UserSession {
  name: string;
  role: string;
  roleCode: string;
  school: string;
  schoolId?: string;
  email: string;
  avatar: string;
}

interface BnccSkill {
  stage: string;
  grade: string;
  subject: string;
  position: string;
}

type ActiveView =
  | "home"
  | "students-list"
  | "students-new"
  | "students-detail"
  | "teacher-new"
  | "adaptar"
  | "exercises"
  | "feedback";

interface ExerciseRecord {
  id: number;
  createdAt: string;
  studentName: string | null;
  studentAvatar: string | null;
  neurodivergence: string[];
  exerciseType?: "activity" | "assessment";
  bnccSkills?: BnccSkill[];
  originalName: string;
  originalPreview: string | null;
  adaptedAt: string;
  status: "completed" | "processing" | "failed";
  strategy: string;
  duration: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const mockExercises: ExerciseRecord[] = [
  { id: 1, createdAt: "2025-08-12T08:14:00", studentName: "Lucas Ferreira", studentAvatar: "LF", neurodivergence: ["TDAH", "Dislexia"], exerciseType: "activity", originalName: "lista_matematica_7ano.jpg", originalPreview: null, adaptedAt: "2025-08-12T08:14:52", status: "completed", strategy: "Fragmentação de tarefas · Suporte visual", duration: "52 seg" },
  { id: 2, createdAt: "2025-08-11T14:30:00", studentName: "Beatriz Santos", studentAvatar: "BS", neurodivergence: ["TEA (Nível 1)"], exerciseType: "assessment", originalName: "prova_portugues_6ano.png", originalPreview: null, adaptedAt: "2025-08-11T14:31:10", status: "completed", strategy: "Sequenciamento claro · Instruções objetivas", duration: "1 min 10 seg" },
  { id: 3, createdAt: "2025-08-11T09:05:00", studentName: null, studentAvatar: null, neurodivergence: ["Dislexia", "Discalculia"], exerciseType: "activity", originalName: "exercicio_ciencias_8ano.jpg", originalPreview: null, adaptedAt: "2025-08-11T09:05:48", status: "completed", strategy: "Fonte ampliada · Espaçamento 2× · Ícones de apoio", duration: "48 seg" },
  { id: 4, createdAt: "2025-08-10T16:22:00", studentName: "Pedro Almeida", studentAvatar: "PA", neurodivergence: ["Dislexia", "Discalculia"], exerciseType: "activity", originalName: "atividade_historia_8ano.png", originalPreview: null, adaptedAt: "2025-08-10T16:23:05", status: "completed", strategy: "Suporte visual aumentado · Glossário lateral", duration: "1 min 05 seg" },
  { id: 5, createdAt: "2025-08-09T11:45:00", studentName: "Sofia Lima", studentAvatar: "SL", neurodivergence: ["TDAH"], exerciseType: "assessment", originalName: "prova_matematica_7ano_2.jpg", originalPreview: null, adaptedAt: "2025-08-09T11:46:18", status: "completed", strategy: "Quebra em etapas curtas · Timer visual sugerido", duration: "1 min 18 seg" },
  { id: 6, createdAt: "2025-08-08T10:00:00", studentName: null, studentAvatar: null, neurodivergence: ["Altas Habilidades"], exerciseType: "activity", originalName: "desafio_logica_avancado.png", originalPreview: null, adaptedAt: "2025-08-08T10:01:02", status: "completed", strategy: "Aprofundamento · Questões de extensão adicionadas", duration: "1 min 02 seg" },
  { id: 7, createdAt: "2025-08-07T08:55:00", studentName: "Lucas Ferreira", studentAvatar: "LF", neurodivergence: ["TDAH", "Dislexia"], exerciseType: "activity", originalName: "lista_verbos_7ano.jpg", originalPreview: null, adaptedAt: "2025-08-07T08:56:30", status: "failed", strategy: "—", duration: "—" },
];

const mockActivityAdaptedCount = 24;
const mockAssessmentAdaptedCount = 8;

const neurodivergenceOptions = ["TDAH","TEA (Nível 1)","TEA (Nível 2)","TEA (Nível 3)","Dislexia","Discalculia","Disgrafia","Altas Habilidades","TOD","Ansiedade"];
const gradeOptions = ["1º Ano","2º Ano","3º Ano","4º Ano","5º Ano","6º Ano A","6º Ano B","7º Ano A","7º Ano B","7º Ano C","8º Ano A","8º Ano B","8º Ano C","9º Ano A","9º Ano B"];

function mapStudentResponse(response: StudentResponse): Student {
  const birthDate = response.birthDate ?? undefined;
  const birthDateValue = birthDate ? new Date(`${birthDate.split("T")[0]}T00:00:00`) : null;
  const age = birthDateValue
    ? new Date().getFullYear() - birthDateValue.getFullYear() - (new Date() < new Date(new Date().getFullYear(), birthDateValue.getMonth(), birthDateValue.getDate()) ? 1 : 0)
    : 0;
  const neurodivergence = response.observedNeurodivergence
    ?.split(",")
    .map((item) => item.trim())
    .filter(Boolean) ?? [];

  return {
    id: response.studentId,
    name: response.name,
    age,
    grade: response.academicYear,
    birthDate,
    schoolId: response.schoolId,
    neurodivergence,
    email: response.guardianEmail ?? "",
    phone: response.guardianPhone ?? "",
    guardianName: response.guardianName ?? "",
    observations: response.generalNotes ?? "",
    enrolledAt: "",
    avatar: response.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase(),
  };
}

function getUserSession(accessToken: string): UserSession {
  const payloadPart = accessToken.split(".")[1];
  if (!payloadPart) throw new Error("Token de acesso inválido.");

  const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(payloadPart.length / 4) * 4, "=");
  const payloadBytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  const claims = JSON.parse(new TextDecoder().decode(payloadBytes)) as Record<string, unknown>;
  const rawRole = claims.role ?? claims["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
  const roleValue = Array.isArray(rawRole) ? rawRole[0] : rawRole;
  const role = typeof roleValue === "string" ? roleValue : "Usuário";
  const name = typeof claims.name === "string" ? claims.name : "Usuário";
  const email = typeof claims.email === "string" ? claims.email : "";
  const schoolId = typeof claims.school_id === "string" ? claims.school_id : undefined;
  const roleLabels: Record<string, string> = {
    SystemAdmin: "Administrador do sistema",
    SchoolAdmin: "Administrador escolar",
    Teacher: "Professor(a)",
  };

  return {
    name,
    role: roleLabels[role] ?? role,
    roleCode: role,
    school: schoolId ? "Carregando escola..." : "—",
    schoolId,
    email,
    avatar: name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "U",
  };
}

// ─── Login Screen ─────────────────────────────────────────────────────────────

function LoginScreen({ onLogin, notice }: { onLogin: (session: LoginResponse) => void; notice: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const session = await login({ email, password });
      onLogin(session);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Não foi possível entrar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Left panel — desktop only */}
      <div
        className="hidden lg:flex flex-col justify-between w-[46%] p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(145deg, #1c1c1e 0%, #2a2a2e 100%)" }}
      >
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-10" style={{ background: "#f5c400" }} />
        <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full opacity-5" style={{ background: "#f5c400", transform: "translate(30%,30%)" }} />

        <div className="relative z-10 flex items-center gap-5">
          <div className="w-24 h-24 flex-shrink-0 rounded-2xl overflow-hidden shadow-lg" style={{ background: "#f5c400" }}>
            <ImageWithFallback src={logoImg} alt="Logo AdaptIA" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
          </div>
          <div>
            <span className="text-4xl font-bold leading-none" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>AdaptIA</span>
            <p className="mt-2 text-sm" style={{ color: "#9a9a9e" }}>Plataforma de ensino inclusivo</p>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h1 className="text-4xl font-bold leading-tight mb-4" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>
              Ensino adaptado para <span style={{ color: "#f5c400" }}>cada mente única</span>
            </h1>
            <p className="text-base leading-relaxed" style={{ color: "#9a9a9e" }}>
              Adapte exercícios e provas com IA, pensados especificamente para alunos com neurodivergência.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            {[
              { icon: Brain, text: "IA especializada em neurodivergência" },
              { icon: Wand2, text: "Adaptação automática de exercícios" },
              { icon: BookOpen, text: "Perfis individualizados por aluno" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "rgba(245,196,0,0.12)" }}>
                  <Icon className="w-4 h-4" style={{ color: "#f5c400" }} />
                </div>
                <span className="text-sm" style={{ color: "#c8c5be" }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs" style={{ color: "#4a4a50" }}>"Toda criança aprende. A diferença está em como ensinamos."</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-8 lg:p-12" style={{ background: "#f7f5f0" }}>
        <div className="w-full max-w-md">
          {/* Logo — mobile only */}
          <div className="flex items-center justify-center gap-4 mb-8 lg:hidden">
            <div className="w-20 h-20 flex-shrink-0 rounded-2xl overflow-hidden shadow-md" style={{ background: "#f5c400" }}>
              <ImageWithFallback src={logoImg} alt="Logo AdaptIA" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
            </div>
            <div className="text-left">
              <span className="text-3xl font-bold leading-none" style={{ color: "#1c1c1e", fontFamily: "'Outfit', sans-serif" }}>AdaptIA</span>
              <p className="mt-1 text-xs" style={{ color: "#6b6b70" }}>Plataforma de ensino inclusivo com IA</p>
            </div>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl sm:text-3xl font-bold mb-1.5" style={{ color: "#1c1c1e", fontFamily: "'Outfit', sans-serif" }}>Bem-vindo de volta</h2>
            <p className="text-sm" style={{ color: "#6b6b70" }}>Acesse sua conta para continuar</p>
            {notice && <p role="status" className="mt-3 text-sm" style={{ color: "#9a6700" }}>{notice}</p>}
            {error && <p role="alert" className="mt-3 text-sm" style={{ color: "#dc2626" }}>{error}</p>}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: "#1c1c1e" }}>E-mail institucional</label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@escola.edu.br" required
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background: "#ffffff", border: "1.5px solid #e0ddd8", color: "#1c1c1e" }}
                onFocus={(e) => (e.target.style.border = "1.5px solid #f5c400")}
                onBlur={(e) => (e.target.style.border = "1.5px solid #e0ddd8")}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: "#1c1c1e" }}>Senha</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" required
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all pr-12"
                  style={{ background: "#ffffff", border: "1.5px solid #e0ddd8", color: "#1c1c1e" }}
                  onFocus={(e) => (e.target.style.border = "1.5px solid #f5c400")}
                  onBlur={(e) => (e.target.style.border = "1.5px solid #e0ddd8")}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5" style={{ color: "#9a9a9e" }}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded" />
                <span className="text-sm" style={{ color: "#6b6b70" }}>Lembrar-me</span>
              </label>
              <button type="button" className="text-sm font-medium" style={{ color: "#b8960a" }}>Esqueci a senha</button>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
              style={{ background: "#f5c400", color: "#1c1c1e" }}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Entrando...
                </span>
              ) : "Entrar"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs" style={{ color: "#9a9a9e" }}>
            Plataforma de uso exclusivo para docentes credenciados.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Top Bar ──────────────────────────────────────────────────────────────────

function TopBar({
  user, onLogout, onMenuToggle,
}: {
  user: UserSession;
  onLogout: () => void;
  onMenuToggle: () => void;
}) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header
      className="h-14 sm:h-16 flex items-center justify-between px-4 sm:px-6 flex-shrink-0 relative z-30"
      style={{ background: "#222226", borderBottom: "1px solid rgba(245,196,0,0.12)" }}
    >
      <div className="flex items-center gap-3">
        {/* Hamburger — mobile only */}
        <button onClick={onMenuToggle}
          className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5 flex-shrink-0"
          style={{ color: "#9a9a9e" }}>
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block"><LogoMark size={32} /></div>
          <div className="sm:hidden"><LogoMark size={28} /></div>
          <span className="font-bold text-sm sm:text-base tracking-tight" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>
            AdaptIA
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <button className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5" style={{ color: "#9a9a9e" }}>
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full" style={{ background: "#f5c400" }} />
        </button>
        <button className="hidden sm:flex w-9 h-9 rounded-lg items-center justify-center transition-colors hover:bg-white/5" style={{ color: "#9a9a9e" }}>
          <Settings className="w-4 h-4" />
        </button>
        <div className="hidden sm:block w-px h-6 mx-1" style={{ background: "rgba(245,196,0,0.12)" }} />

        <div className="relative">
          <button onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 sm:gap-3 px-1 sm:px-2 py-1.5 rounded-xl transition-colors hover:bg-white/5">
            <div className="text-right hidden md:block">
              <p className="text-sm font-semibold leading-tight" style={{ color: "#f0ede6" }}>{user.name}</p>
              <p className="text-xs leading-tight" style={{ color: "#9a9a9e" }}>{user.role}</p>
            </div>
            <div
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#f5c400,#e6a800)", color: "#1c1c1e", outline: "2px solid rgba(245,196,0,0.3)", outlineOffset: 1 }}
            >
              {user.avatar}
            </div>
          </button>

          {profileOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
              <div className="absolute right-0 top-full mt-2 w-64 sm:w-72 rounded-2xl shadow-2xl z-20 overflow-hidden"
                style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.15)" }}>
                <div className="p-4 sm:p-5 flex items-center gap-3 sm:gap-4" style={{ borderBottom: "1px solid rgba(245,196,0,0.1)" }}>
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-base sm:text-lg font-bold flex-shrink-0"
                    style={{ background: "linear-gradient(135deg,#f5c400,#e6a800)", color: "#1c1c1e" }}>
                    {user.avatar}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate" style={{ color: "#f0ede6" }}>{user.name}</p>
                    <p className="text-xs mt-0.5 truncate" style={{ color: "#9a9a9e" }}>{user.email}</p>
                    <p className="text-xs mt-1" style={{ color: "#f5c400" }}>{user.school}</p>
                  </div>
                </div>
                <div className="p-2">
                  {[{ label: "Cargo", value: user.role }, { label: "Escola", value: user.school }, { label: "Sessão iniciada", value: "Hoje, 08h14" }].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center px-2 py-2 rounded-lg">
                      <span className="text-xs" style={{ color: "#9a9a9e" }}>{label}</span>
                      <span className="text-xs font-medium text-right ml-2" style={{ color: "#f0ede6", maxWidth: 140 }}>{value}</span>
                    </div>
                  ))}
                </div>
                <div className="p-2" style={{ borderTop: "1px solid rgba(245,196,0,0.1)" }}>
                  <button onClick={() => { setProfileOpen(false); onLogout(); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors hover:bg-red-500/10"
                    style={{ color: "#ef4444" }}>
                    <LogOut className="w-4 h-4" /> Sair da sessão
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

function Sidebar({
  activeView, setActiveView, setSelectedStudentId, exerciseCount, open, onClose, canManageUsers,
}: {
  activeView: ActiveView;
  setActiveView: (v: ActiveView) => void;
  setSelectedStudentId: (id: number | string | null) => void;
  exerciseCount: number;
  open: boolean;
  onClose: () => void;
  canManageUsers: boolean;
}) {
  const nav = (view: ActiveView, icon: React.ReactNode, label: string, badge?: number, onClick?: () => void) => {
    const active = activeView === view;
    return (
      <button onClick={() => { (onClick ?? (() => setActiveView(view)))(); onClose(); }}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
        style={{ background: active ? "rgba(245,196,0,0.12)" : "transparent", color: active ? "#f5c400" : "#9a9a9e" }}>
        {icon}
        <span className="flex-1 text-left">{label}</span>
        {badge !== undefined && (
          <span className="text-xs font-bold px-1.5 py-0.5 rounded-md" style={{ background: "rgba(245,196,0,0.15)", color: "#f5c400" }}>{badge}</span>
        )}
      </button>
    );
  };

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar panel */}
      <aside
        className={[
          "flex flex-col overflow-y-auto z-50 transition-transform duration-300",
          "fixed top-0 left-0 h-full w-72",
          "lg:relative lg:w-56 lg:flex-shrink-0 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
        style={{ background: "#222226", borderRight: "1px solid rgba(245,196,0,0.12)" }}
      >
        {/* Mobile sidebar header */}
        <div className="flex items-center justify-between px-4 py-3 lg:hidden" style={{ borderBottom: "1px solid rgba(245,196,0,0.1)" }}>
          <div className="flex items-center gap-2">
            <LogoMark size={28} />
            <span className="font-bold text-sm" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>AdaptIA</span>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ color: "#9a9a9e" }}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {nav("home", <Home className="w-4 h-4 flex-shrink-0" />, "Início")}
          {nav("students-list", <Users className="w-4 h-4 flex-shrink-0" />, "Alunos", undefined, () => { setSelectedStudentId(null); setActiveView("students-list"); })}
          {canManageUsers && nav("teacher-new", <UserPlus className="w-4 h-4 flex-shrink-0" />, "Professores")}
          {nav("adaptar", <Wand2 className="w-4 h-4 flex-shrink-0" />, "Adaptar")}
          {nav("exercises", <ClipboardList className="w-4 h-4 flex-shrink-0" />, "Exercícios", exerciseCount)}
          {nav("feedback", <MessageSquareText className="w-4 h-4 flex-shrink-0" />, "Feedback")}
        </nav>

        <div className="p-4" style={{ borderTop: "1px solid rgba(245,196,0,0.08)" }}>
          <p className="text-xs" style={{ color: "#4a4a50" }}>v1.0.0 · AdaptIA</p>
        </div>
      </aside>
    </>
  );
}

// ─── Bottom Nav — mobile only ─────────────────────────────────────────────────

function BottomNav({
  activeView, setActiveView, setSelectedStudentId, exerciseCount,
}: {
  activeView: ActiveView;
  setActiveView: (v: ActiveView) => void;
  setSelectedStudentId: (id: number | string | null) => void;
  exerciseCount: number;
}) {
  const items = [
    { view: "home" as ActiveView, icon: Home, label: "Início" },
    { view: "students-list" as ActiveView, icon: Users, label: "Alunos" },
    { view: "adaptar" as ActiveView, icon: Wand2, label: "Adaptar" },
    { view: "exercises" as ActiveView, icon: ClipboardList, label: "Exercícios", badge: exerciseCount },
  ];

  return (
    <nav
      className="lg:hidden flex-shrink-0 flex items-center justify-around px-2 py-1 safe-area-inset-bottom"
      style={{ background: "#222226", borderTop: "1px solid rgba(245,196,0,0.12)", minHeight: 56 }}
    >
      {items.map(({ view, icon: Icon, label, badge }) => {
        const active = activeView === view || (view === "students-list" && (activeView === "students-new" || activeView === "students-detail"));
        return (
          <button key={view}
            onClick={() => { if (view === "students-list") setSelectedStudentId(null); setActiveView(view); }}
            className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all relative min-w-[56px]"
            style={{ color: active ? "#f5c400" : "#6b6b70" }}>
            <div className="relative">
              <Icon className="w-5 h-5" />
              {badge !== undefined && badge > 0 && (
                <span className="absolute -top-1.5 -right-2 text-xs font-bold w-4 h-4 rounded-full flex items-center justify-center"
                  style={{ background: "#f5c400", color: "#1c1c1e", fontSize: 9 }}>{badge > 9 ? "9+" : badge}</span>
              )}
            </div>
            <span className="text-xs font-medium leading-none">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

// ─── Home Dashboard ───────────────────────────────────────────────────────────

function HomeDashboard({
  students, setActiveView, setSelectedStudentId, canManageStudents, userName, studentsLoading, studentsError,
}: {
  students: Student[];
  setActiveView: (v: ActiveView) => void;
  setSelectedStudentId: (id: number | string | null) => void;
  canManageStudents: boolean;
  userName: string;
  studentsLoading: boolean;
  studentsError: string;
}) {
  const currentDate = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  const formattedDate = currentDate.charAt(0).toUpperCase() + currentDate.slice(1);
  const stats = [
    { label: "Alunos", value: studentsLoading ? "…" : studentsError ? "—" : students.length, icon: Users, color: "#f5c400" },
    { label: "Total Exercícios Adaptados", value: mockActivityAdaptedCount + mockAssessmentAdaptedCount, icon: Wand2, color: "#60a5fa" },
    { label: "Atividades Adaptadas", value: mockActivityAdaptedCount, icon: BookOpen, color: "#34d399" },
    { label: "Avaliações Adaptadas", value: mockAssessmentAdaptedCount, icon: GraduationCap, color: "#f472b6" },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-8 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="col-span-2 sm:col-span-8 flex flex-col justify-center">
            <h1 className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>
              Olá, {userName}! 👋
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: "#9a9a9e" }}>
              {formattedDate}
            </p>
          </div>
          <button
            className="col-span-2 sm:col-span-8 rounded-2xl p-4 sm:p-5 flex items-center justify-between text-left transition-all hover:opacity-90 active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg,rgba(96,165,250,0.12),rgba(96,165,250,0.05))", border: "1px solid rgba(96,165,250,0.2)" }}
            onClick={() => setActiveView("adaptar")}>
            <div>
              <h3 className="font-semibold text-sm mb-0.5" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>Adaptar exercício</h3>
              <p className="text-xs" style={{ color: "#9a9a9e" }}>Envie uma imagem para a IA adaptar</p>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ml-3" style={{ background: "#3b82f6" }}>
              <Wand2 className="w-5 h-5" style={{ color: "#ffffff" }} />
            </div>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="rounded-2xl p-4 sm:p-5" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.08)" }}>
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center mb-2 sm:mb-3" style={{ background: `${color}18` }}>
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <p className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>{value}</p>
              <p className="text-xs" style={{ color: "#9a9a9e" }}>{label}</p>
            </div>
          ))}
        </div>
        {studentsError && (
          <p className="mb-4 text-sm" role="alert" style={{ color: "#fca5a5" }}>
            Não foi possível carregar os alunos da escola: {studentsError}
          </p>
        )}

        {/* Recent students */}
        <div className="rounded-2xl overflow-hidden mb-4 sm:mb-6" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.08)" }}>
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4" style={{ borderBottom: "1px solid rgba(245,196,0,0.08)" }}>
            <h3 className="font-semibold text-sm sm:text-base" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>Alunos Recentes</h3>
          </div>
          <div className="max-h-[216px] overflow-y-auto dark-scrollbar">
          {students.map((student, idx) => (
            <div key={student.id}
              className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3 sm:py-4 cursor-pointer transition-colors hover:bg-white/5"
              style={{ borderBottom: idx < 3 ? "1px solid rgba(245,196,0,0.05)" : "none" }}
              onClick={() => { setSelectedStudentId(student.id); setActiveView("students-detail"); }}>
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#f5c400,#e6a800)", color: "#1c1c1e" }}>
                {student.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: "#f0ede6" }}>{student.name}</p>
                <p className="text-xs" style={{ color: "#9a9a9e" }}>{student.grade} · {student.age} anos</p>
              </div>
              <div className="hidden sm:flex gap-1.5 flex-wrap justify-end max-w-[180px]">
                {student.neurodivergence.map((tag) => (
                  <span key={tag} className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: "rgba(245,196,0,0.12)", color: "#f5c400" }}>{tag}</span>
                ))}
              </div>
              <ChevronRight className="w-4 h-4 flex-shrink-0" style={{ color: "#4a4a50" }} />
            </div>
          ))}
          </div>
        </div>

        {/* Quick actions */}
        {canManageStudents && <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <button
            className="rounded-2xl p-5 flex items-center justify-between text-left transition-all hover:opacity-90 active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg,rgba(245,196,0,0.12),rgba(245,196,0,0.05))", border: "1px solid rgba(245,196,0,0.2)" }}
            onClick={() => { setSelectedStudentId(null); setActiveView("students-new"); }}>
            <div>
              <h3 className="font-semibold text-sm mb-0.5" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>Novo aluno</h3>
              <p className="text-xs" style={{ color: "#9a9a9e" }}>Cadastre um perfil de aluno</p>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ml-3" style={{ background: "#f5c400" }}>
              <UserPlus className="w-5 h-5" style={{ color: "#1c1c1e" }} />
            </div>
          </button>
        </div>}
      </div>
    </div>
  );
}

// ─── Student Form ─────────────────────────────────────────────────────────────

function StudentForm({
  student, onSave, onCancel, onDelete, isNew, inline = false, schoolId, schools = [], canSelectSchool = false, schoolsLoading = false, schoolsError = "",
}: {
  student: Partial<Student> & { schoolId?: string };
  onSave: (data: Partial<Student> & { schoolId?: string }) => Promise<void> | void;
  onCancel: () => void;
  onDelete?: () => void;
  isNew: boolean;
  inline?: boolean;
  schoolId?: string;
  schools?: SchoolResponse[];
  canSelectSchool?: boolean;
  schoolsLoading?: boolean;
  schoolsError?: string;
}) {
  const [form, setForm] = useState<Partial<Student> & { schoolId?: string }>({ ...student, schoolId: student.schoolId ?? schoolId ?? "" });
  const [selectedTags, setSelectedTags] = useState<string[]>(student.neurodivergence || []);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (key: keyof Student | "schoolId", value: string) => setForm((p) => ({ ...p, [key]: value }));
  const toggleTag = (tag: string) => setSelectedTags((p) => p.includes(tag) ? p.filter((t) => t !== tag) : [...p, tag]);

  const handleSave = async () => {
    if (!form.name?.trim()) {
      setError("Informe o nome completo do aluno.");
      return;
    }
    if (!form.grade?.trim()) {
      setError("Selecione a turma/ano letivo do aluno.");
      return;
    }
    if (canSelectSchool && !form.schoolId) {
      setError("Selecione uma escola para continuar.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({ ...form, neurodivergence: selectedTags });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Não foi possível cadastrar o aluno.");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = { background: "#323236", border: "1.5px solid rgba(245,196,0,0.1)", color: "#f0ede6", borderRadius: 12 };
  const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => (e.target.style.border = "1.5px solid rgba(245,196,0,0.5)");
  const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => (e.target.style.border = "1.5px solid rgba(245,196,0,0.1)");

  return (
    <div className={inline ? "mb-5 sm:mb-6" : "flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8"}>
      <div className={inline ? "" : "max-w-3xl mx-auto"}>
        {/* Header */}
        <div className="flex items-start justify-between mb-5 sm:mb-8 gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <button onClick={onCancel} className="sm:hidden w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ color: "#9a9a9e", background: "#28282c" }}>
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h1 className="text-xl sm:text-2xl font-bold truncate mb-0.5 sm:mb-1" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>
                {isNew ? "Novo Aluno" : form.name}
              </h1>
            </div>
            <p className="text-xs sm:text-sm ml-0 sm:ml-0" style={{ color: "#9a9a9e" }}>
              {isNew ? "Preencha os dados para cadastrar" : `Ficha cadastral · ${form.grade}`}
            </p>
          </div>
          {!isNew && onDelete && (
            <button onClick={onDelete}
              className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium flex-shrink-0 transition-colors hover:bg-red-500/10"
              style={{ color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
              <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Excluir</span>
            </button>
          )}
        </div>

        <div className="rounded-2xl overflow-hidden" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.1)" }}>
          {!isNew && (
            <div className="flex items-center gap-4 p-4 sm:p-6" style={{ borderBottom: "1px solid rgba(245,196,0,0.08)" }}>
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-base sm:text-xl font-bold flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#f5c400,#e6a800)", color: "#1c1c1e" }}>
                {form.avatar}
              </div>
              <div>
                <p className="font-semibold text-sm sm:text-base" style={{ color: "#f0ede6" }}>{form.name}</p>
                <p className="text-xs sm:text-sm mt-0.5" style={{ color: "#9a9a9e" }}>
                  Matrícula ativa · Cadastrado em {form.enrolledAt ? new Date(form.enrolledAt).toLocaleDateString("pt-BR") : "—"}
                </p>
              </div>
            </div>
          )}

          <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
            {/* Dados pessoais */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 sm:mb-4" style={{ color: "#f5c400" }}>Dados Pessoais</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "#9a9a9e" }}>Nome completo</label>
                  <input type="text" value={form.name || ""} onChange={(e) => update("name", e.target.value)}
                    required={isNew} placeholder="Nome do aluno" className="w-full px-4 py-3 text-sm outline-none" style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "#9a9a9e" }}>Data de nascimento</label>
                  <input type="date" value={form.birthDate || ""} onChange={(e) => update("birthDate", e.target.value)}
                    className="w-full px-4 py-3 text-sm outline-none" style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "#9a9a9e" }}>Turma</label>
                  <select required={isNew} value={form.grade || ""} onChange={(e) => update("grade", e.target.value)}
                    className="w-full px-4 py-3 text-sm outline-none" style={{ ...inputStyle, appearance: "none" as const }} onFocus={onFocus} onBlur={onBlur}>
                    <option value="">Selecionar turma</option>
                    {gradeOptions.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                {isNew && canSelectSchool && <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "#9a9a9e" }}>Escola</label>
                  <select required value={form.schoolId || ""} onChange={(e) => update("schoolId", e.target.value)} disabled={schoolsLoading}
                    className="w-full px-4 py-3 text-sm outline-none" style={{ ...inputStyle, appearance: "none" as const }} onFocus={onFocus} onBlur={onBlur}>
                    <option value="">{schoolsLoading ? "Carregando escolas..." : "Selecionar escola"}</option>
                    {schools.map((school) => <option key={school.id} value={school.id}>{school.name}</option>)}
                  </select>
                  {schoolsError && <p role="alert" className="mt-1.5 text-xs" style={{ color: "#f87171" }}>{schoolsError}</p>}
                </div>}
              </div>
            </div>

            {/* Contato */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 sm:mb-4" style={{ color: "#f5c400" }}>Contato e Responsável</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "#9a9a9e" }}>
                    <span className="flex items-center gap-1.5"><Mail className="w-3 h-3" /> E-mail do responsável</span>
                  </label>
                  <input type="email" value={form.email || ""} onChange={(e) => update("email", e.target.value)}
                    placeholder="email@exemplo.com" className="w-full px-4 py-3 text-sm outline-none" style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "#9a9a9e" }}>
                    <span className="flex items-center gap-1.5"><Phone className="w-3 h-3" /> Telefone do responsável</span>
                  </label>
                  <input type="tel" value={form.phone || ""} onChange={(e) => update("phone", e.target.value)}
                    placeholder="(11) 99999-9999" className="w-full px-4 py-3 text-sm outline-none" style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "#9a9a9e" }}>Nome do responsável</label>
                  <input type="text" value={form.guardianName || ""} onChange={(e) => update("guardianName", e.target.value)}
                    placeholder="Nome do responsável legal" className="w-full px-4 py-3 text-sm outline-none" style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                </div>
              </div>
            </div>

            {/* Neurodivergência */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 sm:mb-4" style={{ color: "#f5c400" }}>
                <span className="flex items-center gap-2"><AlertCircle className="w-3.5 h-3.5" /> Neurodivergência / Diagnóstico</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {neurodivergenceOptions.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button key={tag} type="button" onClick={() => toggleTag(tag)}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                      style={{ background: active ? "rgba(245,196,0,0.2)" : "#323236", color: active ? "#f5c400" : "#9a9a9e", border: active ? "1px solid rgba(245,196,0,0.4)" : "1px solid rgba(245,196,0,0.05)" }}>
                      {active && "✓ "}{tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Observações */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 sm:mb-4" style={{ color: "#f5c400" }}>
                <span className="flex items-center gap-2"><FileText className="w-3.5 h-3.5" /> Observações do Professor</span>
              </h3>
              <textarea value={form.observations || ""} onChange={(e) => update("observations", e.target.value)}
                placeholder="Descreva o perfil do aluno, estratégias que funcionam, comportamentos observados..."
                rows={4} className="w-full px-4 py-3 text-sm outline-none resize-none"
                style={{ ...inputStyle, lineHeight: 1.6 }} onFocus={onFocus} onBlur={onBlur} />
              <p className="text-xs mt-1.5" style={{ color: "#4a4a50" }}>Usadas pela IA para personalizar os exercícios adaptados.</p>
            </div>
          </div>

          {/* Action bar */}
          <div className="flex items-center justify-end gap-3 px-4 sm:px-6 py-4" style={{ borderTop: "1px solid rgba(245,196,0,0.08)" }}>
            {error && <p role="alert" className="mr-auto text-xs" style={{ color: "#f87171" }}>{error}</p>}
            <button type="button" onClick={onCancel}
              className="flex items-center px-4 sm:px-5 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-80"
              style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
              Cancelar
            </button>
            <button type="button" onClick={handleSave} disabled={saving}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-60"
              style={{ background: "#3b82f6", color: "#ffffff" }}>
              <Save className="w-4 h-4" />
              {saving ? "Enviando..." : saved ? "Salvo!" : isNew ? "Cadastrar Aluno" : "Salvar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TeacherRegistrationForm({
  onSubmit, onCancel, schoolId, schools = [], canSelectSchool = false, schoolsLoading = false, schoolsError = "",
}: {
  onSubmit: (payload: CreateTeacherRequest) => Promise<void>;
  onCancel: () => void;
  schoolId?: string;
  schools?: SchoolResponse[];
  canSelectSchool?: boolean;
  schoolsLoading?: boolean;
  schoolsError?: string;
}) {
  const [form, setForm] = useState({ name: "", email: "", cpf: "", password: "", schoolId: schoolId ?? "", subjects: "", academicYears: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const inputStyle = { background: "#323236", border: "1.5px solid rgba(245,196,0,0.1)", color: "#f0ede6", borderRadius: 12 };

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const splitValues = (value: string) => value.split(",").map((item) => item.trim()).filter(Boolean);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await onSubmit({
        name: form.name.trim(),
        email: form.email.trim(),
        cpf: form.cpf,
        password: form.password,
        schoolId: form.schoolId.trim(),
        subjects: splitValues(form.subjects),
        academicYears: splitValues(form.academicYears),
      });
      setSaved(true);
      setForm({ name: "", email: "", cpf: "", password: "", schoolId: schoolId ?? "", subjects: "", academicYears: "" });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Não foi possível cadastrar o professor.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-5 sm:mb-8">
          <button onClick={onCancel} className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ color: "#9a9a9e", background: "#28282c" }} aria-label="Voltar">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>Cadastrar Professor</h1>
            <p className="text-xs sm:text-sm" style={{ color: "#9a9a9e" }}>Dados de acesso e atuação</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl p-4 sm:p-6 space-y-4" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.1)" }}>
          {([
            ["name", "Nome completo", "text"],
            ["email", "E-mail", "email"],
            ["cpf", "CPF", "text"],
            ["password", "Senha (mínimo 6 caracteres)", "password"],
            ["subjects", "Matérias (separadas por vírgula)", "text"],
            ["academicYears", "Anos letivos (separados por vírgula)", "text"],
          ] as const).map(([key, label, type]) => (
            <label key={key} className="block text-xs font-semibold" style={{ color: "#9a9a9e" }}>
              {label}
              <input
                type={type}
                value={form[key]}
                onChange={(event) => update(key, event.target.value)}
                required
                minLength={key === "password" ? 6 : undefined}
                className="mt-1.5 w-full px-4 py-3 text-sm outline-none"
                style={inputStyle}
              />
            </label>
          ))}
          {canSelectSchool && <label className="block text-xs font-semibold" style={{ color: "#9a9a9e" }}>
            Escola
            <select required value={form.schoolId} onChange={(event) => update("schoolId", event.target.value)} disabled={schoolsLoading}
              className="mt-1.5 w-full px-4 py-3 text-sm outline-none" style={{ ...inputStyle, appearance: "none" as const }}>
              <option value="">{schoolsLoading ? "Carregando escolas..." : "Selecionar escola"}</option>
              {schools.map((school) => <option key={school.id} value={school.id}>{school.name}</option>)}
            </select>
            {schoolsError && <span role="alert" className="block mt-1.5 text-xs" style={{ color: "#f87171" }}>{schoolsError}</span>}
          </label>}
          {error && <p role="alert" className="text-sm" style={{ color: "#f87171" }}>{error}</p>}
          {saved && <p role="status" className="text-sm" style={{ color: "#34d399" }}>Professor cadastrado com sucesso.</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onCancel} className="px-4 py-2.5 rounded-xl text-sm font-medium" style={{ color: "#9a9a9e", background: "#323236" }}>Cancelar</button>
            <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60" style={{ background: "#3b82f6", color: "#ffffff" }}>
              <UserPlus className="w-4 h-4" />{saving ? "Enviando..." : "Cadastrar Professor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Student List ─────────────────────────────────────────────────────────────

function StudentList({
  students, setActiveView, setSelectedStudentId, canManageStudents, onCreateStudent,
  schoolId, schools, canSelectSchool, schoolsLoading, schoolsError,
}: {
  students: Student[];
  setActiveView: (v: ActiveView) => void;
  setSelectedStudentId: (id: number | string | null) => void;
  canManageStudents: boolean;
  onCreateStudent: (data: Partial<Student> & { schoolId?: string }) => Promise<void>;
  schoolId?: string;
  schools: SchoolResponse[];
  canSelectSchool: boolean;
  schoolsLoading: boolean;
  schoolsError: string;
}) {
  const [search, setSearch] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.grade.toLowerCase().includes(search.toLowerCase()) ||
    s.neurodivergence.some((n) => n.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-5 sm:mb-8 gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>Alunos</h1>
            <p className="text-xs sm:text-sm" style={{ color: "#9a9a9e" }}>{students.length} cadastrado{students.length !== 1 ? "s" : ""}</p>
          </div>
          {canManageStudents && <button onClick={() => { setSelectedStudentId(null); setShowCreateForm((open) => !open); }}
            className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 flex-shrink-0"
            style={{ background: "#f5c400", color: "#1c1c1e" }}>
            <UserPlus className="w-4 h-4" />
            <span className="hidden sm:inline">{showCreateForm ? "Novo aluno" : "Cadastrar"}</span>
            <span className="sm:hidden">Novo</span>
          </button>}
        </div>

        {showCreateForm && canManageStudents && <StudentForm
          student={{}}
          isNew={true}
          inline={true}
          onSave={async (data) => {
            await onCreateStudent(data);
            setSelectedStudentId(null);
            setShowCreateForm(false);
          }}
          onCancel={() => setShowCreateForm(false)}
          schoolId={schoolId}
          schools={schools}
          canSelectSchool={canSelectSchool}
          schoolsLoading={schoolsLoading}
          schoolsError={schoolsError}
        />}

        <div className="relative mb-4 sm:mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#9a9a9e" }} />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar aluno, turma ou diagnóstico..."
            className="w-full pl-11 pr-4 py-3 rounded-xl text-sm outline-none"
            style={{ background: "#28282c", border: "1.5px solid rgba(245,196,0,0.1)", color: "#f0ede6" }} />
        </div>

        <div className="space-y-3 max-h-[216px] overflow-y-auto pr-1 dark-scrollbar">
          {filtered.map((student) => (
            <div key={student.id}
              className="rounded-2xl p-4 sm:p-5 flex items-center gap-3 sm:gap-4 cursor-pointer transition-all hover:bg-white/5 active:scale-[0.99]"
              style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.08)" }}
              onClick={() => { setSelectedStudentId(student.id); setActiveView("students-detail"); }}>
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#f5c400,#e6a800)", color: "#1c1c1e" }}>
                {student.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm" style={{ color: "#f0ede6" }}>{student.name}</p>
                <div className="flex items-center gap-2 text-xs mt-0.5" style={{ color: "#9a9a9e" }}>
                  <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" />{student.grade}</span>
                  <span className="hidden sm:flex items-center gap-1"><Calendar className="w-3 h-3" />{student.age} anos</span>
                </div>
                <div className="flex gap-1.5 flex-wrap mt-1.5 sm:hidden">
                  {student.neurodivergence.map((tag) => (
                    <span key={tag} className="px-1.5 py-0.5 rounded-full text-xs" style={{ background: "rgba(245,196,0,0.12)", color: "#f5c400" }}>{tag}</span>
                  ))}
                </div>
              </div>
              <div className="hidden sm:flex gap-1.5 flex-wrap justify-end max-w-[200px]">
                {student.neurodivergence.map((tag) => (
                  <span key={tag} className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: "rgba(245,196,0,0.12)", color: "#f5c400" }}>{tag}</span>
                ))}
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button onClick={(e) => { e.stopPropagation(); setSelectedStudentId(student.id); setActiveView("students-detail"); }}
                  className="hidden sm:flex w-8 h-8 rounded-lg items-center justify-center transition-colors hover:bg-white/10"
                  style={{ color: "#9a9a9e" }}>
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <ChevronRight className="w-4 h-4" style={{ color: "#4a4a50" }} />
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-16">
              <Users className="w-10 h-10 mx-auto mb-3" style={{ color: "#4a4a50" }} />
              <p className="text-sm font-medium" style={{ color: "#9a9a9e" }}>Nenhum aluno encontrado</p>
              <p className="text-xs mt-1" style={{ color: "#4a4a50" }}>{canManageStudents ? "Tente outro termo ou cadastre um novo aluno" : "Tente outro termo de busca"}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Adaptar View ─────────────────────────────────────────────────────────────

type AdaptarStep = "config" | "processing" | "result";
type ExerciseType = "activity" | "assessment";

function AdaptarView({
  students, onAdaptationComplete,
}: {
  students: Student[];
  onAdaptationComplete: (record: ExerciseRecord) => void;
}) {
  const [step, setStep] = useState<AdaptarStep>("config");
  const [selectedStudentId, setSelectedStudentId] = useState<number | string | null>(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [exerciseType, setExerciseType] = useState<ExerciseType>("activity");
  const [bnccSkills, setBnccSkills] = useState<BnccSkill[]>([
    { stage: "", grade: "", subject: "", position: "" },
  ]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const selectedStudent = students.find((s) => s.id === selectedStudentId) || null;
  const filteredStudents = students.filter((student) =>
    student.name.toLocaleLowerCase().includes(studentSearch.trim().toLocaleLowerCase())
  );
  const skillsComplete = bnccSkills.every((skill) =>
    skill.stage.trim() !== "" &&
    skill.grade.trim() !== "" &&
    skill.subject.trim() !== "" &&
    skill.position.trim() !== ""
  );
  const canSend = imageFile !== null && selectedStudentId !== null && skillsComplete;
  const updateBnccSkill = (index: number, field: keyof BnccSkill, value: string) => {
    setBnccSkills((skills) => skills.map((skill, skillIndex) =>
      skillIndex === index ? { ...skill, [field]: value } : skill
    ));
  };
  const addBnccSkill = () => {
    if (bnccSkills.length < 3) {
      setBnccSkills((skills) => [...skills, { stage: "", grade: "", subject: "", position: "" }]);
    }
  };
  const removeBnccSkill = (index: number) => {
    if (bnccSkills.length > 1) {
      setBnccSkills((skills) => skills.filter((_, skillIndex) => skillIndex !== index));
    }
  };
  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const processingSteps = [
    "Analisando o exercício original...",
    "Identificando estrutura e conteúdo...",
    "Aplicando adaptações pedagógicas...",
    "Ajustando linguagem e layout...",
    "Finalizando exercício adaptado...",
  ];

  const handleSend = () => {
    setStep("processing");
    setProcessingStep(0);
    const startTime = new Date().toISOString();
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setProcessingStep(i);
      if (i >= processingSteps.length) {
        clearInterval(interval);
        setTimeout(() => {
          const endTime = new Date().toISOString();
          const tags = selectedStudent?.neurodivergence ?? [];
          const strategy = tags.includes("TDAH") || tags.includes("Dislexia") ? "Fragmentação de tarefas · Suporte visual"
            : tags.includes("TEA (Nível 1)") || tags.includes("TEA (Nível 2)") ? "Sequenciamento claro · Instruções objetivas"
            : tags.includes("Altas Habilidades") ? "Aprofundamento · Questões de extensão adicionadas"
            : "Linguagem simplificada · Espaçamento ampliado";
          onAdaptationComplete({
            id: Date.now(),
            createdAt: startTime,
            studentName: selectedStudent?.name ?? null,
            studentAvatar: selectedStudent?.avatar ?? null,
            neurodivergence: tags,
            exerciseType,
            bnccSkills,
            originalName: imageFile?.name ?? "exercicio.jpg",
            originalPreview: imagePreview,
            adaptedAt: endTime,
            status: "completed",
            strategy,
            duration: "4.5 seg",
          });
          setStep("result");
        }, 600);
      }
    }, 900);
  };

  const handleReset = () => {
    setStep("config");
    setImageFile(null);
    setImagePreview(null);
    setSelectedStudentId(null);
    setStudentSearch("");
    setExerciseType("activity");
    setBnccSkills([{ stage: "", grade: "", subject: "", position: "" }]);
    setProcessingStep(0);
  };
  const adaptedContext = selectedStudent?.neurodivergence ?? [];

  // ── Config ─────────────────────────────────────────────────────────────────
  if (step === "config") {
    return (
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-5 sm:mb-8">
            <h1 className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>Adaptar Exercício</h1>
            <p className="text-xs sm:text-sm" style={{ color: "#9a9a9e" }}>Envie uma imagem com o exercício e a IA irá adaptá-lo para o perfil selecionado.</p>
          </div>

          <div className="space-y-4 sm:space-y-6">
            {/* Step 1 */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.1)" }}>
              <div className="px-4 sm:px-6 py-3 sm:py-4" style={{ borderBottom: "1px solid rgba(245,196,0,0.08)" }}>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: "#f5c400", color: "#1c1c1e" }}>1</span>
                  <h3 className="font-semibold text-sm" style={{ color: "#f0ede6" }}>Para quem é a adaptação?</h3>
                </div>
              </div>
              <div className="p-4 sm:p-6 space-y-4">
                {/* Student list */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#9a9a9e" }} />
                  <input
                    type="search"
                    value={studentSearch}
                    onChange={(event) => setStudentSearch(event.target.value)}
                    placeholder="Pesquisar aluno pelo nome..."
                    aria-label="Pesquisar aluno pelo nome"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: "#323236", border: "1px solid rgba(245,196,0,0.1)", color: "#f0ede6" }}
                  />
                </div>
                <div className="space-y-2 max-h-[216px] overflow-y-auto pr-1 dark-scrollbar">
                  {filteredStudents.map((s) => {
                    const active = selectedStudentId === s.id;
                    return (
                      <button key={s.id} onClick={() => setSelectedStudentId(s.id)}
                        className="w-full flex items-center gap-3 p-3 sm:p-4 rounded-xl text-left transition-all"
                        style={{ background: active ? "rgba(245,196,0,0.12)" : "#323236", border: active ? "1.5px solid rgba(245,196,0,0.4)" : "1.5px solid transparent" }}>
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                          style={{ background: active ? "linear-gradient(135deg,#f5c400,#e6a800)" : "#4a4a50", color: active ? "#1c1c1e" : "#9a9a9e" }}>
                          {s.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate" style={{ color: "#f0ede6" }}>{s.name}</p>
                          <p className="text-xs mt-0.5 truncate" style={{ color: "#9a9a9e" }}>{s.grade} · {s.neurodivergence.join(", ")}</p>
                        </div>
                        {active && <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: "#f5c400" }} />}
                      </button>
                    );
                  })}
                  {filteredStudents.length === 0 && (
                    <p className="py-3 text-center text-sm" style={{ color: "#9a9a9e" }}>
                      Nenhum aluno encontrado.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.1)" }}>
              <div className="px-4 sm:px-6 py-3 sm:py-4" style={{ borderBottom: "1px solid rgba(245,196,0,0.08)" }}>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: "#f5c400", color: "#1c1c1e" }}>2</span>
                  <h3 className="font-semibold text-sm" style={{ color: "#f0ede6" }}>Qual tipo de exercício?</h3>
                </div>
              </div>
              <div className="p-4 sm:p-6">
                <div className="flex gap-1.5 p-1 rounded-xl" style={{ background: "#323236" }}>
                  {([
                    { id: "activity" as ExerciseType, label: "Atividade", icon: FileText },
                    { id: "assessment" as ExerciseType, label: "Avaliação", icon: ClipboardList },
                  ]).map(({ id, label, icon: Icon }) => (
                    <button key={id} type="button" onClick={() => setExerciseType(id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all"
                      style={{ background: exerciseType === id ? "#f5c400" : "transparent", color: exerciseType === id ? "#1c1c1e" : "#9a9a9e" }}>
                      <Icon className="w-4 h-4" />{label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.1)" }}>
              <div className="px-4 sm:px-6 py-3 sm:py-4" style={{ borderBottom: "1px solid rgba(245,196,0,0.08)" }}>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: "#f5c400", color: "#1c1c1e" }}>3</span>
                  <h3 className="font-semibold text-sm" style={{ color: "#f0ede6" }}>Quais serão as habilidades avaliadas nesta atividade?</h3>
                </div>
              </div>
              <div className="p-4 sm:p-6 space-y-3">
                {bnccSkills.map((skill, index) => (
                  <div key={index} className="rounded-xl p-3 sm:p-4" style={{ background: "#323236", border: "1px solid rgba(245,196,0,0.08)" }}>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                      {([
                        { field: "stage" as keyof BnccSkill, label: "Etapa", placeholder: "EF" },
                        { field: "grade" as keyof BnccSkill, label: "Ano ou bloco de ano", placeholder: "69" },
                        { field: "subject" as keyof BnccSkill, label: "Componente curricular", placeholder: "MA" },
                        { field: "position" as keyof BnccSkill, label: "Posição da Habilidade", placeholder: "01" },
                      ]).map(({ field, label, placeholder }) => (
                        <label key={field} className="block">
                          <span className="block text-xs mb-1.5" style={{ color: "#9a9a9e" }}>{label}</span>
                          <input
                            value={skill[field]}
                            onChange={(e) => updateBnccSkill(index, field, e.target.value)}
                            placeholder={placeholder}
                            className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                            style={{ background: "#28282c", color: "#f0ede6", border: "1px solid rgba(245,196,0,0.12)" }}
                          />
                        </label>
                      ))}
                    </div>
                    {bnccSkills.length > 1 && (
                      <button type="button" onClick={() => removeBnccSkill(index)}
                        className="mt-3 text-xs font-medium"
                        style={{ color: "#ef4444" }}>
                        Remover habilidade
                      </button>
                    )}
                  </div>
                ))}
                {bnccSkills.length < 3 && (
                  <button type="button" onClick={addBnccSkill}
                    className="w-full py-2.5 rounded-xl text-sm font-medium transition-all"
                    style={{ background: "rgba(245,196,0,0.08)", color: "#f5c400", border: "1px dashed rgba(245,196,0,0.25)" }}>
                    + Inserir nova habilidade
                  </button>
                )}
              </div>
            </div>

            {/* Step 4 */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.1)" }}>
              <div className="px-4 sm:px-6 py-3 sm:py-4" style={{ borderBottom: "1px solid rgba(245,196,0,0.08)" }}>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: "#f5c400", color: "#1c1c1e" }}>4</span>
                  <h3 className="font-semibold text-sm" style={{ color: "#f0ede6" }}>Envie a imagem do exercício</h3>
                </div>
              </div>
              <div className="p-4 sm:p-6">
                {imagePreview ? (
                  <div className="relative rounded-xl overflow-hidden" style={{ background: "#323236" }}>
                    <img src={imagePreview} alt="Exercício enviado" className="w-full max-h-64 sm:max-h-72 object-contain" />
                    <button onClick={() => { setImageFile(null); setImagePreview(null); }}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ background: "rgba(0,0,0,0.6)", color: "#f0ede6" }}>
                      <X className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 px-4 py-2" style={{ background: "linear-gradient(to top,rgba(0,0,0,0.7),transparent)" }}>
                      <p className="text-xs font-medium" style={{ color: "#f0ede6" }}>{imageFile?.name}</p>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                    onClick={() => fileRef.current?.click()}
                    className="rounded-xl p-8 sm:p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all"
                    style={{ border: `2px dashed ${dragOver ? "rgba(245,196,0,0.6)" : "rgba(245,196,0,0.2)"}`, background: dragOver ? "rgba(245,196,0,0.05)" : "transparent" }}>
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-3 sm:mb-4" style={{ background: "rgba(245,196,0,0.1)" }}>
                      <Upload className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: "#f5c400" }} />
                    </div>
                    <p className="text-sm font-semibold mb-1" style={{ color: "#f0ede6" }}>Toque para selecionar</p>
                    <p className="text-xs" style={{ color: "#9a9a9e" }}>ou arraste · JPG, PNG</p>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
                  </div>
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button onClick={handleReset}
                className="px-4 py-3 rounded-xl text-sm font-medium transition-all hover:opacity-80"
                style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
                Cancelar
              </button>
              <button onClick={handleSend} disabled={!canSend}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: "#3b82f6", color: "#ffffff" }}>
                <Wand2 className="w-4 h-4" /> Adaptar com IA
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Processing ─────────────────────────────────────────────────────────────
  if (step === "processing") {
    return (
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8">
        <div className="text-center w-full max-w-sm">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center mx-auto mb-5 sm:mb-6"
            style={{ background: "rgba(245,196,0,0.1)", border: "1px solid rgba(245,196,0,0.2)" }}>
            <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 animate-spin" style={{ color: "#f5c400" }} />
          </div>
          <h2 className="text-lg sm:text-xl font-bold mb-2" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>Adaptando exercício...</h2>
          <p className="text-sm mb-6 sm:mb-8" style={{ color: "#9a9a9e" }}>
            A IA está reformulando o conteúdo{selectedStudent ? ` para ${selectedStudent.name}` : ""}
          </p>
          <div className="space-y-2 sm:space-y-3 text-left">
            {processingSteps.map((label, idx) => {
              const done = idx < processingStep;
              const current = idx === processingStep - 1 && processingStep < processingSteps.length;
              return (
                <div key={label} className="flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl transition-all"
                  style={{ background: done || current ? "rgba(245,196,0,0.06)" : "transparent", opacity: idx >= processingStep ? 0.3 : 1 }}>
                  {done ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: "#f5c400" }} />
                    : current ? <Loader2 className="w-4 h-4 flex-shrink-0 animate-spin" style={{ color: "#f5c400" }} />
                    : <div className="w-4 h-4 rounded-full border flex-shrink-0" style={{ borderColor: "#4a4a50" }} />}
                  <span className="text-xs sm:text-sm" style={{ color: done || current ? "#f0ede6" : "#4a4a50" }}>{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── Result ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-start justify-between mb-5 sm:mb-8 gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: "#34d399" }} />
              <h1 className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>Exercício Adaptado</h1>
            </div>
            <p className="text-xs sm:text-sm" style={{ color: "#9a9a9e" }}>
              Para: <span style={{ color: "#f5c400" }}>
                {selectedStudent ? `${selectedStudent.name} · ${adaptedContext.join(", ")}` : adaptedContext.join(", ")}
              </span>
            </p>
          </div>
          <button onClick={handleReset}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium flex-shrink-0 transition-all hover:opacity-80"
            style={{ background: "rgba(245,196,0,0.1)", color: "#f5c400", border: "1px solid rgba(245,196,0,0.2)" }}>
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Nova adaptação</span>
            <span className="sm:hidden">Nova</span>
          </button>
        </div>

        {/* Side by side on md+, stacked on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {/* Original */}
          <div className="rounded-2xl overflow-hidden" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.08)" }}>
            <div className="flex items-center gap-2 px-4 sm:px-5 py-3 sm:py-4" style={{ borderBottom: "1px solid rgba(245,196,0,0.08)" }}>
              <span className="text-xs sm:text-sm font-semibold" style={{ color: "#9a9a9e" }}>Original</span>
            </div>
            <div className="p-3 sm:p-4">
              {imagePreview && <img src={imagePreview} alt="Original" className="w-full rounded-xl object-contain max-h-64 sm:max-h-80" style={{ background: "#323236" }} />}
            </div>
          </div>

          {/* Adapted */}
          <div className="rounded-2xl overflow-hidden" style={{ background: "#28282c", border: "1.5px solid rgba(245,196,0,0.25)" }}>
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 sm:py-4" style={{ borderBottom: "1px solid rgba(245,196,0,0.1)" }}>
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4" style={{ color: "#f5c400" }} />
                <span className="text-xs sm:text-sm font-semibold" style={{ color: "#f5c400" }}>Versão Adaptada</span>
              </div>
              <button className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium" style={{ background: "#3b82f6", color: "#ffffff" }}>
                <ArrowDownToLine className="w-3 h-3" /> Baixar
              </button>
            </div>
            <div className="p-3 sm:p-4">
              <div className="rounded-xl p-4 sm:p-5 space-y-3 sm:space-y-4" style={{ background: "#323236" }}>
                <div className="flex items-center gap-2 mb-3 sm:mb-4">
                  <div className="w-1 h-5 rounded-full" style={{ background: "#f5c400" }} />
                  <p className="text-xs sm:text-sm font-bold" style={{ color: "#f0ede6" }}>Exercício Adaptado — AdaptIA</p>
                </div>
                {adaptedContext.includes("Dislexia") || adaptedContext.includes("TDAH") ? (
                  <div className="space-y-2 max-h-[216px] overflow-y-auto pr-1 dark-scrollbar">
                    <div className="p-3 rounded-lg" style={{ background: "rgba(245,196,0,0.06)", border: "1px solid rgba(245,196,0,0.1)" }}>
                      <p className="text-xs font-semibold mb-1" style={{ color: "#f5c400" }}>✦ Instrução simplificada</p>
                      <p className="text-sm" style={{ color: "#f0ede6", lineHeight: 2 }}>Leia com atenção. <strong>Responda uma questão por vez.</strong></p>
                    </div>
                    {["1","2","3"].map((n) => (
                      <div key={n} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: "#28282c" }}>
                        <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: "#f5c400", color: "#1c1c1e" }}>{n}</span>
                        <div className="h-5 flex-1 rounded" style={{ background: "#323236", border: "1px dashed rgba(245,196,0,0.15)" }} />
                      </div>
                    ))}
                  </div>
                ) : adaptedContext.includes("TEA (Nível 1)") || adaptedContext.includes("TEA (Nível 2)") ? (
                  <div className="p-3 rounded-lg" style={{ background: "rgba(245,196,0,0.06)" }}>
                    <p className="text-xs font-semibold mb-2" style={{ color: "#f5c400" }}>Passos sequenciais:</p>
                    {["Leia","Identifique","Resolva","Confira"].map((s, i) => (
                      <div key={s} className="flex items-center gap-2 py-1">
                        <span className="text-xs" style={{ color: "#f5c400" }}>→</span>
                        <p className="text-sm" style={{ color: "#f0ede6" }}><strong>{i+1}.</strong> {s}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="p-3 rounded-lg" style={{ background: "rgba(245,196,0,0.06)" }}>
                      <p className="text-xs font-semibold mb-1" style={{ color: "#f5c400" }}>Adaptação aplicada:</p>
                      <p className="text-sm" style={{ color: "#f0ede6" }}>Linguagem simplificada · Espaçamento ampliado</p>
                    </div>
                    {[1,2].map((i) => <div key={i} className="h-8 rounded-lg" style={{ background: "#28282c", border: "1px dashed rgba(245,196,0,0.1)" }} />)}
                  </div>
                )}
                <p className="text-xs pt-2" style={{ color: "#4a4a50", borderTop: "1px solid rgba(245,196,0,0.06)" }}>
                  AdaptIA · {new Date().toLocaleDateString("pt-BR")}{selectedStudent ? ` · ${selectedStudent.name}` : ""}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="mt-4 sm:mt-6 rounded-2xl p-4 sm:p-5" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.08)" }}>
          <h3 className="text-sm font-semibold mb-3" style={{ color: "#f0ede6" }}>Notas da adaptação</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
            {[
              { label: "Estratégia", value: adaptedContext.includes("TDAH") ? "Fragmentação de tarefas" : adaptedContext.includes("Dislexia") ? "Suporte visual aumentado" : "Sequenciamento claro" },
              { label: "Legibilidade", value: "Fonte aumentada · 2× espaçamento" },
              { label: "Duração estimada", value: "15–20 min" },
            ].map(({ label, value }) => (
              <div key={label} className="p-3 rounded-xl" style={{ background: "#323236" }}>
                <p className="text-xs mb-1" style={{ color: "#9a9a9e" }}>{label}</p>
                <p className="text-xs font-semibold" style={{ color: "#f0ede6" }}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Feedback View ────────────────────────────────────────────────────────────

function FeedbackView({ exercises }: { exercises: ExerciseRecord[] }) {
  const [search, setSearch] = useState("");
  const [exerciseType, setExerciseType] = useState<"all" | "activity" | "assessment">("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [observations, setObservations] = useState("");

  const adaptedExercises = exercises.filter((exercise) => exercise.status === "completed");
  const filteredExercises = adaptedExercises.filter((exercise) => {
    const matchesSearch =
      exercise.originalName.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()) ||
      (exercise.studentName ?? "").toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()) ||
      exercise.neurodivergence.some((item) =>
        item.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
      );
    const matchesType =
      exerciseType === "all" ||
      exercise.exerciseType === exerciseType ||
      (!exercise.exerciseType &&
        (exerciseType === "assessment"
          ? exercise.originalName.toLocaleLowerCase().includes("prova")
          : !exercise.originalName.toLocaleLowerCase().includes("prova")));
    return matchesSearch && matchesType;
  });
  const selectedExercise = adaptedExercises.find((exercise) => exercise.id === selectedId) ?? null;

  const handleSend = () => {
    if (!selectedExercise || !observations.trim()) return;
    toast.success("Feedback enviado com sucesso!", {
      description: `Observações sobre "${selectedExercise.originalName}" foram enviadas ao desenvolvedor.`,
      style: {
        background: "#20382c",
        border: "1px solid rgba(52,211,153,0.65)",
        color: "#ecfdf5",
      },
    });
    setSelectedId(null);
    setObservations("");
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-5 sm:mb-8">
          <h1 className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>Feedback</h1>
          <p className="text-xs sm:text-sm" style={{ color: "#9a9a9e" }}>Envie observações sobre os materiais que você adaptou.</p>
        </div>

        <div className="space-y-4 sm:space-y-6">
          <div className="rounded-2xl overflow-hidden" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.1)" }}>
            <div className="px-4 sm:px-6 py-3 sm:py-4" style={{ borderBottom: "1px solid rgba(245,196,0,0.08)" }}>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: "#f5c400", color: "#1c1c1e" }}>1</span>
                <h3 className="font-semibold text-sm" style={{ color: "#f0ede6" }}>Selecione o material adaptado</h3>
              </div>
            </div>
            <div className="p-4 sm:p-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#9a9a9e" }} />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Pesquisar material adaptado..."
                  aria-label="Pesquisar material adaptado"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: "#323236", border: "1px solid rgba(245,196,0,0.1)", color: "#f0ede6" }}
                />
              </div>

              <div className="flex gap-1.5 p-1 rounded-xl" style={{ background: "#323236" }}>
                {([
                  { id: "all" as const, label: "Todos" },
                  { id: "activity" as const, label: "Atividade" },
                  { id: "assessment" as const, label: "Avaliação" },
                ]).map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setExerciseType(id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all"
                    style={{ background: exerciseType === id ? "#f5c400" : "transparent", color: exerciseType === id ? "#1c1c1e" : "#9a9a9e" }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="space-y-2 max-h-[216px] overflow-y-auto pr-1 dark-scrollbar">
                {filteredExercises.map((exercise) => {
                  const active = selectedId === exercise.id;
                  const typeLabel =
                    exercise.exerciseType === "assessment" ||
                    (!exercise.exerciseType && exercise.originalName.toLocaleLowerCase().includes("prova"))
                      ? "Avaliação"
                      : "Atividade";
                  return (
                    <button
                      key={exercise.id}
                      type="button"
                      onClick={() => setSelectedId(exercise.id)}
                      className="w-full flex items-center gap-3 p-3 sm:p-4 rounded-xl text-left transition-all"
                      style={{ background: active ? "rgba(245,196,0,0.12)" : "#323236", border: active ? "1.5px solid rgba(245,196,0,0.4)" : "1.5px solid transparent" }}
                    >
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: active ? "linear-gradient(135deg,#f5c400,#e6a800)" : "#4a4a50", color: active ? "#1c1c1e" : "#9a9a9e" }}>
                        {typeLabel === "Avaliação" ? <ClipboardList className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: "#f0ede6" }}>{exercise.originalName}</p>
                        <p className="text-xs mt-0.5 truncate" style={{ color: "#9a9a9e" }}>
                          {typeLabel}{exercise.studentName ? ` · ${exercise.studentName}` : ` · ${exercise.neurodivergence.join(", ")}`}
                        </p>
                      </div>
                      {active && <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: "#f5c400" }} />}
                    </button>
                  );
                })}
                {filteredExercises.length === 0 && (
                  <p className="py-3 text-center text-sm" style={{ color: "#9a9a9e" }}>
                    Nenhum material adaptado encontrado.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.1)" }}>
            <div className="px-4 sm:px-6 py-3 sm:py-4" style={{ borderBottom: "1px solid rgba(245,196,0,0.08)" }}>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: "#f5c400", color: "#1c1c1e" }}>2</span>
                <h3 className="font-semibold text-sm" style={{ color: "#f0ede6" }}>Escreva suas observações</h3>
              </div>
            </div>
            <div className="p-4 sm:p-6">
              <textarea
                value={observations}
                onChange={(event) => setObservations(event.target.value)}
                placeholder="Conte o que funcionou bem, o que poderia melhorar ou relate um problema..."
                rows={6}
                className="w-full resize-y px-3.5 py-3 rounded-xl text-sm outline-none"
                style={{ background: "#323236", border: "1px solid rgba(245,196,0,0.1)", color: "#f0ede6", lineHeight: 1.6 }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSend}
            disabled={!selectedExercise || !observations.trim()}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: "#3b82f6", color: "#ffffff" }}
          >
            <Send className="w-4 h-4" /> Enviar feedback
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Exercises View ───────────────────────────────────────────────────────────

function ExercisesView({
  exercises, setActiveView,
}: {
  exercises: ExerciseRecord[];
  setActiveView: (v: ActiveView) => void;
}) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "completed" | "failed">("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const filtered = exercises.filter((ex) => {
    const matchSearch = (ex.studentName ?? "").toLowerCase().includes(search.toLowerCase()) ||
      ex.originalName.toLowerCase().includes(search.toLowerCase()) ||
      ex.neurodivergence.some((n) => n.toLowerCase().includes(search.toLowerCase()));
    return matchSearch && (filterStatus === "all" || ex.status === filterStatus);
  });

  const selected = exercises.find((e) => e.id === selectedId) || null;
  const completed = exercises.filter((e) => e.status === "completed").length;
  const failed = exercises.filter((e) => e.status === "failed").length;
  const formatDate = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  const formatTime = (iso: string) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  // On mobile: show detail as full-screen overlay when selected
  const detailPanel = selected && (
    <div className={[
      "flex flex-col overflow-y-auto",
      "absolute inset-0 z-10 md:relative md:z-auto md:flex-1",
    ].join(" ")}
      style={{ background: "#1c1c1e" }}>
      {/* Detail header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 flex-shrink-0"
        style={{ background: "#222226", borderBottom: "1px solid rgba(245,196,0,0.1)" }}>
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={() => setSelectedId(null)} className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ color: "#9a9a9e", background: "#28282c" }}>
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: selected.status === "failed" ? "rgba(239,68,68,0.12)" : "rgba(245,196,0,0.1)" }}>
            {selected.status === "failed" ? <X className="w-4 h-4" style={{ color: "#ef4444" }} /> : <CheckCircle2 className="w-4 h-4" style={{ color: "#f5c400" }} />}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm truncate" style={{ color: "#f0ede6" }}>{selected.originalName}</p>
            <p className="text-xs" style={{ color: "#9a9a9e" }}>{formatDate(selected.createdAt)} às {formatTime(selected.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {selected.status === "completed" && (
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold" style={{ background: "#3b82f6", color: "#ffffff" }}>
              <ArrowDownToLine className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Baixar</span>
            </button>
          )}
          <button onClick={() => setSelectedId(null)} className="hidden md:flex w-8 h-8 rounded-lg items-center justify-center" style={{ color: "#9a9a9e" }}>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        {/* Info grid */}
        <div className="grid grid-cols-2 gap-3 mb-4 sm:mb-6">
          {[
            { label: "Aluno", value: selected.studentName ?? "Por diagnóstico" },
            { label: "Diagnóstico(s)", value: selected.neurodivergence.join(" · ") || "—" },
            { label: "Processamento", value: selected.duration },
            { label: "Concluído às", value: selected.status === "completed" ? formatTime(selected.adaptedAt) : "—" },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-xl p-3 sm:p-4" style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.06)" }}>
              <p className="text-xs mb-1" style={{ color: "#9a9a9e" }}>{label}</p>
              <p className="text-xs sm:text-sm font-semibold leading-snug" style={{ color: "#f0ede6" }}>{value}</p>
            </div>
          ))}
        </div>

        {selected.status === "completed" && (
          <div className="rounded-xl p-4 mb-4 sm:mb-6" style={{ background: "rgba(245,196,0,0.06)", border: "1px solid rgba(245,196,0,0.15)" }}>
            <p className="text-xs font-semibold mb-1" style={{ color: "#f5c400" }}>Estratégia aplicada</p>
            <p className="text-sm" style={{ color: "#f0ede6" }}>{selected.strategy}</p>
          </div>
        )}

        {selected.status === "failed" && (
          <div className="rounded-xl p-4 mb-4 sm:mb-6" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)" }}>
            <p className="text-xs font-semibold mb-1" style={{ color: "#ef4444" }}>Falha no processamento</p>
            <p className="text-sm" style={{ color: "#9a9a9e" }}>Não foi possível processar a imagem. Verifique o formato e tente novamente.</p>
            <button onClick={() => setActiveView("adaptar")} className="mt-3 flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold" style={{ background: "rgba(239,68,68,0.12)", color: "#ef4444" }}>
              <RefreshCw className="w-3.5 h-3.5" /> Tentar novamente
            </button>
          </div>
        )}

        {selected.status === "completed" && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#4a4a50" }}>Exercício adaptado</p>
            <div className="rounded-2xl p-4 sm:p-5 space-y-3" style={{ background: "#28282c", border: "1.5px solid rgba(245,196,0,0.15)" }}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-5 rounded-full" style={{ background: "#f5c400" }} />
                <p className="text-sm font-bold" style={{ color: "#f0ede6" }}>Versão adaptada · AdaptIA</p>
              </div>
              {selected.neurodivergence.includes("TDAH") || selected.neurodivergence.includes("Dislexia") ? (
                <div className="space-y-2">
                  <div className="p-3 rounded-lg" style={{ background: "rgba(245,196,0,0.06)", border: "1px solid rgba(245,196,0,0.1)" }}>
                    <p className="text-xs font-semibold mb-1" style={{ color: "#f5c400" }}>Instrução simplificada</p>
                    <p className="text-sm" style={{ color: "#f0ede6", lineHeight: 2 }}>Leia com atenção. <strong>Uma questão por vez.</strong></p>
                  </div>
                  {["1","2","3"].map((n) => (
                    <div key={n} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: "#323236" }}>
                      <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: "#f5c400", color: "#1c1c1e" }}>{n}</span>
                      <div className="h-5 flex-1 rounded" style={{ background: "#28282c", border: "1px dashed rgba(245,196,0,0.15)" }} />
                    </div>
                  ))}
                </div>
              ) : selected.neurodivergence.includes("TEA (Nível 1)") ? (
                <div className="p-3 rounded-lg" style={{ background: "rgba(245,196,0,0.06)" }}>
                  <p className="text-xs font-semibold mb-2" style={{ color: "#f5c400" }}>Passos sequenciais:</p>
                  {["Leia","Identifique","Resolva","Confira"].map((s, i) => (
                    <div key={s} className="flex items-center gap-2 py-1">
                      <span className="text-xs" style={{ color: "#f5c400" }}>→</span>
                      <p className="text-sm" style={{ color: "#f0ede6" }}><strong>{i+1}.</strong> {s}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="p-3 rounded-lg" style={{ background: "rgba(245,196,0,0.06)" }}>
                    <p className="text-xs font-semibold mb-1" style={{ color: "#f5c400" }}>Adaptação aplicada:</p>
                    <p className="text-sm" style={{ color: "#f0ede6" }}>Linguagem simplificada · Espaçamento ampliado</p>
                  </div>
                  {[1,2].map((i) => <div key={i} className="h-8 rounded-lg" style={{ background: "#323236", border: "1px dashed rgba(245,196,0,0.1)" }} />)}
                </div>
              )}
              <p className="text-xs pt-2" style={{ color: "#4a4a50", borderTop: "1px solid rgba(245,196,0,0.06)" }}>
                AdaptIA · {formatDate(selected.adaptedAt)}{selected.studentName ? ` · ${selected.studentName}` : ""}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className={selected
      ? "flex-1 flex overflow-hidden relative"
      : "flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8"}>
      {/* List panel */}
      <div
        className={[
          "flex flex-col overflow-hidden",
          selected ? "flex-shrink-0" : "w-full max-w-3xl mx-auto",
        ].join(" ")}
        style={{ minWidth: 0, flex: selected ? "0 0 360px" : "none", maxWidth: selected ? 400 : 768, width: selected ? undefined : "100%" }}
      >
        {/* List header */}
        <div className="pb-3 sm:pb-4 flex-shrink-0" style={{ borderBottom: "1px solid rgba(245,196,0,0.08)" }}>
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1" style={{ color: "#f0ede6", fontFamily: "'Outfit', sans-serif" }}>Exercícios</h1>
              <p className="text-xs mt-0.5" style={{ color: "#9a9a9e" }}>{completed} concluídos{failed > 0 ? ` · ${failed} com erro` : ""}</p>
            </div>
            <button onClick={() => setActiveView("adaptar")}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:opacity-90"
              style={{ background: "#f5c400", color: "#1c1c1e" }}>
              <Wand2 className="w-3.5 h-3.5" /> Novo
            </button>
          </div>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "#9a9a9e" }} />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar..." className="w-full pl-9 pr-3 py-2.5 rounded-xl text-xs outline-none"
              style={{ background: "#28282c", border: "1px solid rgba(245,196,0,0.1)", color: "#f0ede6" }} />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {([{ id: "all" as const, label: `Todos (${exercises.length})` }, { id: "completed" as const, label: `OK (${completed})` }, { id: "failed" as const, label: `Erro (${failed})` }]).map(({ id, label }) => (
              <button key={id} onClick={() => setFilterStatus(id)}
                className="px-2.5 py-1 rounded-lg text-xs font-medium flex-shrink-0 transition-all"
                style={{ background: filterStatus === id ? "rgba(245,196,0,0.18)" : "#28282c", color: filterStatus === id ? "#f5c400" : "#9a9a9e", border: filterStatus === id ? "1px solid rgba(245,196,0,0.3)" : "1px solid transparent" }}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Items */}
        <div className="max-h-[216px] overflow-y-auto dark-scrollbar">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-6">
              <ClipboardList className="w-10 h-10 mb-3" style={{ color: "#4a4a50" }} />
              <p className="text-sm font-medium" style={{ color: "#9a9a9e" }}>Nenhum exercício</p>
            </div>
          ) : filtered.map((ex) => {
            const isSelected = selectedId === ex.id;
            return (
              <button key={ex.id} onClick={() => setSelectedId(isSelected ? null : ex.id)}
                className="w-full text-left px-4 py-3.5 transition-all"
                style={{ background: isSelected ? "rgba(245,196,0,0.07)" : "transparent", borderBottom: "1px solid rgba(245,196,0,0.05)", borderLeft: isSelected ? "3px solid #f5c400" : "3px solid transparent" }}>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: ex.status === "failed" ? "rgba(239,68,68,0.12)" : "rgba(245,196,0,0.1)" }}>
                    {ex.status === "failed" ? <X className="w-3.5 h-3.5" style={{ color: "#ef4444" }} /> : <CheckCircle2 className="w-3.5 h-3.5" style={{ color: "#f5c400" }} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: "#f0ede6" }}>{ex.originalName}</p>
                    {ex.studentName ? (
                      <span className="flex items-center gap-1 text-xs mt-0.5" style={{ color: "#9a9a9e" }}>
                        <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg,#f5c400,#e6a800)", color: "#1c1c1e", fontSize: 8 }}>{ex.studentAvatar}</div>
                        {ex.studentName}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs mt-0.5" style={{ color: "#9a9a9e" }}>
                        <Tag className="w-3 h-3" />{ex.neurodivergence.slice(0, 2).join(", ")}
                      </span>
                    )}
                    <p className="text-xs mt-1" style={{ color: "#4a4a50" }}>{formatDate(ex.createdAt)} · {formatTime(ex.createdAt)}</p>
                  </div>
                  <span className="text-xs font-medium px-1.5 py-0.5 rounded-full flex-shrink-0 self-start mt-0.5"
                    style={ex.status === "completed" ? { background: "rgba(52,211,153,0.12)", color: "#34d399" } : { background: "rgba(239,68,68,0.12)", color: "#ef4444" }}>
                    {ex.status === "completed" ? "OK" : "Erro"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Detail panel — desktop side, mobile full overlay */}
      {selected && (
        <>
          <div className="hidden md:block w-px flex-shrink-0" style={{ background: "rgba(245,196,0,0.1)" }} />
          <div className="hidden md:flex flex-1 flex-col overflow-hidden">{detailPanel}</div>
          <div className="md:hidden absolute inset-0 z-10">{detailPanel}</div>
        </>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [authSession, setAuthSession] = useState<LoginResponse | null>(null);
  const [user, setUser] = useState<UserSession | null>(null);
  const [authMessage, setAuthMessage] = useState("");
  const [schools, setSchools] = useState<SchoolResponse[]>([]);
  const [schoolsLoading, setSchoolsLoading] = useState(false);
  const [schoolsError, setSchoolsError] = useState("");
  const [activeView, setActiveView] = useState<ActiveView>("home");
  const [students, setStudents] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<number | string | null>(null);
  const [exercises, setExercises] = useState<ExerciseRecord[]>(mockExercises);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const selectedStudent = students.find((s) => s.id === selectedStudentId) || null;
  const canManageUsers = user?.roleCode === "SchoolAdmin" || user?.roleCode === "SystemAdmin";
  const canCreateStudents = canManageUsers || user?.roleCode === "Teacher";

  useEffect(() => {
    if (!authSession || !user?.schoolId) {
      setStudents([]);
      setStudentsLoading(false);
      setStudentsError("");
      return;
    }

    let isActive = true;
    setStudentsLoading(true);
    setStudentsError("");

    void listStudents(user.schoolId, authSession.accessToken)
      .then((result) => {
        if (isActive) {
          setStudents(result
            .filter((student) => student.schoolId === user.schoolId)
            .map(mapStudentResponse));
        }
      })
      .catch((requestError) => {
        if (!isActive) return;
        setStudents([]);
        setStudentsError(requestError instanceof Error ? requestError.message : "Não foi possível carregar os alunos.");
      })
      .finally(() => {
        if (isActive) setStudentsLoading(false);
      });

    return () => { isActive = false; };
  }, [authSession, user?.schoolId]);

  const handleLogin = (session: LoginResponse) => {
    try {
      const authenticatedUser = getUserSession(session.accessToken);
      setAuthSession(session);
      setUser(authenticatedUser);
      setAuthMessage("");
      setLoggedIn(true);

      if (authenticatedUser.schoolId) {
        void getSchool(authenticatedUser.schoolId, session.accessToken)
          .then((school) => setUser((current) => current ? { ...current, school: school.name } : current))
          .catch(() => setUser((current) => current?.school === "Carregando escola..." ? { ...current, school: authenticatedUser.schoolId! } : current));
      }
    } catch (sessionError) {
      setAuthMessage(sessionError instanceof Error ? sessionError.message : "Não foi possível iniciar a sessão.");
    }
  };

  useEffect(() => {
    if (!authSession) return;

    const refreshTimeout = window.setTimeout(() => {
      void refreshSession(authSession.refreshToken)
        .then((renewedSession) => {
          const renewedUser = getUserSession(renewedSession.accessToken);
          setAuthSession(renewedSession);
          setUser((current) => current
            ? { ...renewedUser, school: current.school === "Carregando escola..." ? renewedUser.school : current.school }
            : renewedUser);

          if (renewedUser.schoolId) {
            void getSchool(renewedUser.schoolId, renewedSession.accessToken)
              .then((school) => setUser((current) => current ? { ...current, school: school.name } : current))
              .catch(() => setUser((current) => current?.school === "Carregando escola..." ? { ...current, school: renewedUser.schoolId! } : current));
          }
        })
        .catch(() => {
          setAuthSession(null);
          setUser(null);
          setLoggedIn(false);
          setAuthMessage("Sua sessão expirou. Entre novamente.");
        });
    }, Math.max(authSession.expiresIn * 1000 - 30_000, 0));

    return () => window.clearTimeout(refreshTimeout);
  }, [authSession]);

  useEffect(() => {
    if (!authSession || user?.roleCode !== "SystemAdmin") {
      setSchools([]);
      setSchoolsLoading(false);
      setSchoolsError("");
      return;
    }

    let isActive = true;
    setSchoolsLoading(true);
    setSchoolsError("");

    void listSchools(authSession.accessToken)
      .then((result) => {
        if (isActive) setSchools(result);
      })
      .catch((requestError) => {
        if (!isActive) return;
        setSchools([]);
        setSchoolsError(requestError instanceof Error ? requestError.message : "Não foi possível carregar as escolas.");
      })
      .finally(() => {
        if (isActive) setSchoolsLoading(false);
      });

    return () => { isActive = false; };
  }, [authSession, user?.roleCode]);

  const handleLogout = async () => {
    const currentSession = authSession;
    setAuthSession(null);
    setUser(null);
    setLoggedIn(false);
    setActiveView("home");
    setAuthMessage("");

    if (!currentSession) return;

    try {
      await logout(currentSession.accessToken);
    } catch {
      try {
        const renewedSession = await refreshSession(currentSession.refreshToken);
        await logout(renewedSession.accessToken);
      } catch {
        // The local session is already cleared; the server may be unavailable.
      }
    }
  };

  const resolveSchoolId = (selectedSchoolId?: string) => {
    const isSystemAdmin = user?.roleCode === "SystemAdmin";
    const schoolId = isSystemAdmin ? selectedSchoolId : user?.schoolId;
    if (!schoolId) {
      throw new Error(isSystemAdmin
        ? "Selecione uma escola para continuar."
        : "Esta conta não está vinculada a uma escola.");
    }
    return schoolId;
  };

  const handleSaveStudent = async (data: Partial<Student> & { schoolId?: string }, keepListOpen = false) => {
    if (selectedStudentId === null && !canCreateStudents) {
      throw new Error("Seu perfil não tem permissão para cadastrar alunos.");
    }

    if (selectedStudentId !== null) {
      setStudents((prev) => prev.map((s) => s.id === selectedStudentId ? { ...s, ...data } : s));
      return;
    }

    if (!authSession) throw new Error("Faça login novamente para cadastrar o aluno.");

    const payload: CreateStudentRequest = {
      name: data.name?.trim() || "",
      schoolId: resolveSchoolId(data.schoolId),
      academicYear: data.grade || "",
      birthDate: data.birthDate || null,
      guardianName: data.guardianName || null,
      guardianPhone: data.phone || null,
      guardianEmail: data.email || null,
      observedNeurodivergence: data.neurodivergence?.join(", ") || null,
      generalNotes: data.observations || null,
    };
    const result = await createStudent(payload, authSession.accessToken);
    const initials = result.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();
    const birthDate = data.birthDate || undefined;
    const birthDateValue = birthDate ? new Date(`${birthDate}T00:00:00`) : null;
    const age = birthDateValue
      ? new Date().getFullYear() - birthDateValue.getFullYear() - (new Date() < new Date(new Date().getFullYear(), birthDateValue.getMonth(), birthDateValue.getDate()) ? 1 : 0)
      : 0;
    const newStudent: Student = {
      id: result.studentId,
      name: result.name,
      age,
      grade: result.academicYear,
      birthDate,
      schoolId: result.schoolId,
      neurodivergence: data.neurodivergence || [],
      email: data.email || "",
      phone: data.phone || "",
      guardianName: data.guardianName || "",
      observations: data.observations || "",
      enrolledAt: new Date().toISOString().split("T")[0],
      avatar: initials,
    };
    setStudents((prev) => [...prev, newStudent]);
    if (!keepListOpen) {
      setSelectedStudentId(newStudent.id);
      setActiveView("students-detail");
    }
  };

  const handleCreateTeacher = async (payload: CreateTeacherRequest) => {
    if (!canManageUsers) {
      throw new Error("Apenas administradores escolares podem cadastrar professores.");
    }
    if (!authSession) throw new Error("Faça login novamente para cadastrar o professor.");
    await createTeacher({ ...payload, schoolId: resolveSchoolId(payload.schoolId) }, authSession.accessToken);
  };

  const handleDeleteStudent = () => {
    if (selectedStudentId) {
      setStudents((prev) => prev.filter((s) => s.id !== selectedStudentId));
      setSelectedStudentId(null);
      setActiveView("home");
    }
  };

  const exerciseCount = exercises.filter((e) => e.status === "completed").length;

  if (!loggedIn) {
    return <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}><LoginScreen onLogin={handleLogin} notice={authMessage} /></div>;
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", background: "#1c1c1e" }}>
      {user && <TopBar user={user} onLogout={handleLogout} onMenuToggle={() => setSidebarOpen(true)} />}

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeView={activeView}
          setActiveView={(v) => { setActiveView(v); setSidebarOpen(false); }}
          setSelectedStudentId={setSelectedStudentId}
          exerciseCount={exerciseCount}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          canManageUsers={canManageUsers}
        />

        <main className="flex-1 flex flex-col overflow-hidden" style={{ background: "#1c1c1e" }}>
          <div className="flex-1 flex overflow-hidden">
            {activeView === "home" && <HomeDashboard
              students={students}
              setActiveView={setActiveView}
              setSelectedStudentId={setSelectedStudentId}
              canManageStudents={canCreateStudents}
              userName={user?.name || "Professor(a)"}
              studentsLoading={studentsLoading}
              studentsError={studentsError}
            />}
            {activeView === "students-list" && <StudentList
              students={students}
              setActiveView={setActiveView}
              setSelectedStudentId={setSelectedStudentId}
              canManageStudents={canCreateStudents}
              onCreateStudent={(data) => handleSaveStudent(data, true)}
              schoolId={user?.roleCode === "SystemAdmin" ? undefined : user?.schoolId}
              schools={schools}
              canSelectSchool={user?.roleCode === "SystemAdmin"}
              schoolsLoading={schoolsLoading}
              schoolsError={schoolsError}
            />}
            {activeView === "students-new" && canCreateStudents && <StudentForm
              student={{}}
              isNew={true}
              onSave={handleSaveStudent}
              onCancel={() => setActiveView("home")}
              schoolId={user?.roleCode === "SystemAdmin" ? undefined : user?.schoolId}
              schools={schools}
              canSelectSchool={user?.roleCode === "SystemAdmin"}
              schoolsLoading={schoolsLoading}
              schoolsError={schoolsError}
            />}
            {activeView === "teacher-new" && canManageUsers && <TeacherRegistrationForm
              onSubmit={handleCreateTeacher}
              onCancel={() => setActiveView("home")}
              schoolId={user?.roleCode === "SchoolAdmin" ? user.schoolId : undefined}
              schools={schools}
              canSelectSchool={user?.roleCode === "SystemAdmin"}
              schoolsLoading={schoolsLoading}
              schoolsError={schoolsError}
            />}
            {activeView === "students-detail" && selectedStudent && (
              <StudentForm student={selectedStudent} isNew={false} onSave={handleSaveStudent} onCancel={() => setActiveView("students-list")} onDelete={handleDeleteStudent} />
            )}
            {activeView === "adaptar" && <AdaptarView students={students} onAdaptationComplete={(r) => setExercises((p) => [r, ...p])} />}
            {activeView === "exercises" && <ExercisesView exercises={exercises} setActiveView={setActiveView} />}
            {activeView === "feedback" && <FeedbackView exercises={exercises} />}
          </div>

          {/* Bottom nav — mobile only */}
          <BottomNav activeView={activeView} setActiveView={setActiveView} setSelectedStudentId={setSelectedStudentId} exerciseCount={exerciseCount} />
        </main>
      </div>
      <Toaster
        theme="dark"
        richColors
        closeButton
        position="top-right"
        toastOptions={{
          style: {
            background: "#20382c",
            border: "1px solid rgba(52,211,153,0.65)",
            color: "#ecfdf5",
          },
        }}
      />
    </div>
  );
}
