import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Check,
  ChevronRight,
  CircleHelp,
  Copy,
  Crown,
  LayoutDashboard,
  Link2,
  ListChecks,
  LogOut,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { ChalkBoard } from "@/components/ChalkBoard";

type Locale = "uz" | "ru";
type Tab = "home" | "boards" | "activity" | "profile";
type BoardStatus = "open" | "review" | "closed";

type Board = {
  id: string;
  name: string;
  tag: string;
  status: BoardStatus;
  members: number;
  approved: number;
  target: number;
  given: number;
  received: number;
  role: string;
  updated: string;
};

type ActivityItem = {
  id: number;
  title: string;
  detail: string;
  time: string;
  tone: "lime" | "amber" | "blue";
  icon: "check" | "user" | "wallet";
};

const copy = {
  uz: {
    greeting: "Assalomu alaykum",
    subtitle: "Hamkorlikni bitta taxtada boshqaring",
    online: "Tizim faol",
    activeBoard: "Faol taxta",
    allBoards: "Barcha taxtalar",
    viewAll: "Barchasini ko‘rish",
    myBoards: "Mening taxtalarim",
    newBoard: "Yangi taxta",
    joinBoard: "Taxtaga qo‘shilish",
    boardId: "Taxta ID",
    members: "hamkor",
    approved: "tasdiqlangan",
    open: "Ochiq",
    review: "Ko‘rib chiqilmoqda",
    closed: "Yopilgan",
    given: "Berilgan",
    received: "Olingan",
    pending: "Kutilmoqda",
    quickActions: "Tezkor amallar",
    notifications: "Bildirishnomalar",
    dashboard: "Bosh sahifa",
    boards: "Taxtalar",
    activity: "Faollik",
    profile: "Profil",
    personalId: "Shaxsiy ID",
    admin: "Admin boshqaruvi",
    help: "Yordam va qoidalar",
    language: "Til",
    createTitle: "Yangi taxta yarating",
    createDescription: "Hamkorlaringiz bilan ishlashni shu yerdan boshlang.",
    boardName: "Taxta nomi",
    boardNamePlaceholder: "Masalan: Saxiy qo‘llar jamoasi",
    create: "Taxta yaratish",
    cancel: "Bekor qilish",
    joinTitle: "Taxtaga qo‘shiling",
    joinDescription: "Admin yuborgan ID-kodni kiriting.",
    enterId: "Taxta ID-kodi",
    join: "Qo‘shilish",
    detail: "Taxta tafsilotlari",
    partners: "Hamkorlar",
    requests: "So‘rovlar",
    share: "Ulashish",
    approve: "Tasdiqlash",
    copied: "Nusxalandi",
    createSuccess: "Taxta yaratildi",
    joinSuccess: "Taxtaga qo‘shilish so‘rovi yuborildi",
    emptyName: "Taxta nomini kiriting",
    emptyCode: "ID-kodni kiriting",
    noActivity: "Hozircha yangi faollik yo‘q",
    greetingName: "Umidjon",
    adminSub: "8 ta kutilayotgan tasdiq",
    allCaughtUp: "Hammasi joyida",
    simulator: "12 bosqichli demo",
    demoNotice: "Bu faqat simulyatsiya. Real to‘lov va daromad kafolati mavjud emas.",
    stage: "Bosqich",
    slot: "slot to‘ldi",
    current: "Joriy",
    locked: "Yopiq",
  },
  ru: {
    greeting: "Здравствуйте",
    subtitle: "Управляйте партнёрством на одной доске",
    online: "Система активна",
    activeBoard: "Активная доска",
    allBoards: "Все доски",
    viewAll: "Смотреть все",
    myBoards: "Мои доски",
    newBoard: "Новая доска",
    joinBoard: "Войти на доску",
    boardId: "ID доски",
    members: "партнёров",
    approved: "подтверждено",
    open: "Открыта",
    review: "На проверке",
    closed: "Закрыта",
    given: "Выдано",
    received: "Получено",
    pending: "В ожидании",
    quickActions: "Быстрые действия",
    notifications: "Уведомления",
    dashboard: "Главная",
    boards: "Доски",
    activity: "Активность",
    profile: "Профиль",
    personalId: "Личный ID",
    admin: "Панель администратора",
    help: "Помощь и правила",
    language: "Язык",
    createTitle: "Создайте новую доску",
    createDescription: "Начните совместную работу с партнёрами.",
    boardName: "Название доски",
    boardNamePlaceholder: "Например: Команда добрых рук",
    create: "Создать доску",
    cancel: "Отмена",
    joinTitle: "Войти на доску",
    joinDescription: "Введите ID-код от администратора.",
    enterId: "ID-код доски",
    join: "Войти",
    detail: "Детали доски",
    partners: "Партнёры",
    requests: "Запросы",
    share: "Поделиться",
    approve: "Подтвердить",
    copied: "Скопировано",
    createSuccess: "Доска создана",
    joinSuccess: "Запрос на вход отправлен",
    emptyName: "Введите название доски",
    emptyCode: "Введите ID-код",
    noActivity: "Новой активности пока нет",
    greetingName: "Умиджон",
    adminSub: "8 подтверждений ожидают",
    allCaughtUp: "Всё в порядке",
    simulator: "Демо на 12 этапов",
    demoNotice: "Это только симуляция. Реальных платежей и гарантии дохода нет.",
    stage: "Этап",
    slot: "слот заполнен",
    current: "Текущий",
    locked: "Закрыт",
  },
} as const;

type Translation = { [K in keyof typeof copy.uz]: string };

const initialBoards: Board[] = [
  {
    id: "71h0k24-6r6w33-741",
    name: "Saxiy qo‘llar jamoasi",
    tag: "SAHOVAT",
    status: "open",
    members: 8,
    approved: 6,
    target: 8,
    given: 8000,
    received: 1000,
    role: "Quruvchi",
    updated: "2 daqiqa oldin",
  },
  {
    id: "28p9d11-4a7c52-219",
    name: "Birlik hamkorlar",
    tag: "BIRLIK",
    status: "review",
    members: 12,
    approved: 9,
    target: 12,
    given: 4000,
    received: 2000,
    role: "Yaratuvchi",
    updated: "18 daqiqa oldin",
  },
  {
    id: "05n4x88-1b3k07-562",
    name: "Yangi qadam",
    tag: "QADAM",
    status: "closed",
    members: 6,
    approved: 6,
    target: 6,
    given: 6000,
    received: 6000,
    role: "Qabul qiluvchi",
    updated: "Kecha",
  },
];

const initialActivity: ActivityItem[] = [
  { id: 1, title: "Yangi hamkor qo‘shildi", detail: "Saxiy qo‘llar jamoasi · Aziza M.", time: "2 daqiqa", tone: "lime", icon: "user" },
  { id: 2, title: "Tasdiqlash so‘rovi", detail: "Birlik hamkorlar · 3 ta kutilmoqda", time: "18 daqiqa", tone: "amber", icon: "check" },
  { id: 3, title: "To‘lov qayd etildi", detail: "Saxiy qo‘llar jamoasi · 1 000 ₽", time: "1 soat", tone: "blue", icon: "wallet" },
];

const demoStages = [
  { amount: "170 000", slots: 2, filled: 2 },
  { amount: "340 000", slots: 2, filled: 2 },
  { amount: "680 000", slots: 2, filled: 1 },
  { amount: "1 360 000", slots: 2, filled: 0 },
  { amount: "2 720 000", slots: 2, filled: 0 },
  { amount: "5 440 000", slots: 2, filled: 0 },
  { amount: "10 880 000", slots: 2, filled: 0 },
  { amount: "21 760 000", slots: 2, filled: 0 },
  { amount: "43 520 000", slots: 2, filled: 0 },
  { amount: "87 040 000", slots: 2, filled: 0 },
  { amount: "174 080 000", slots: 2, filled: 0 },
  { amount: "348 160 000", slots: 2, filled: 0 },
];

function money(value: number) {
  return new Intl.NumberFormat("ru-RU").format(value);
}

function statusLabel(status: BoardStatus, t: Translation) {
  return status === "open" ? t.open : status === "review" ? t.review : t.closed;
}

function ActivityIcon({ item }: { item: ActivityItem }) {
  const Icon = item.icon === "check" ? Check : item.icon === "user" ? Users : Wallet;
  return <Icon size={17} strokeWidth={2.4} />;
}

const showToast = (message: string) => toast.success(message, { duration: 2200 });

export function TaxtaApp() {
  const [locale, setLocale] = useState<Locale>("uz");
  const [tab, setTab] = useState<Tab>("home");
  const [boards, setBoards] = useState(initialBoards);
  const [activity, setActivity] = useState(initialActivity);
  const [selectedBoard, setSelectedBoard] = useState<Board | null>(null);
  const [sheet, setSheet] = useState<"create" | "join" | "notifications" | null>(null);
  const [boardName, setBoardName] = useState("");
  const [boardCode, setBoardCode] = useState("");
  const [query, setQuery] = useState("");
  const t = copy[locale];

  const filteredBoards = useMemo(
    () => boards.filter((board) => board.name.toLowerCase().includes(query.toLowerCase()) || board.id.toLowerCase().includes(query.toLowerCase())),
    [boards, query],
  );

  // Boards are only ever added, so the list always has a first entry.
  const activeBoard = boards[0]!;

  const createBoard = () => {
    if (!boardName.trim()) {
      toast.error(t.emptyName);
      return;
    }
    const newBoard: Board = {
      id: `new-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString().slice(-3)}`,
      name: boardName.trim(),
      tag: "YANGI",
      status: "open",
      members: 1,
      approved: 1,
      target: 8,
      given: 0,
      received: 0,
      role: "Yaratuvchi",
      updated: "hozirgina",
    };
    setBoards((current) => [newBoard, ...current]);
    setBoardName("");
    setSheet(null);
    setTab("boards");
    showToast(t.createSuccess);
  };

  const joinBoard = () => {
    if (!boardCode.trim()) {
      toast.error(t.emptyCode);
      return;
    }
    setActivity((current) => [{ id: Date.now(), title: t.joinBoard, detail: boardCode.trim(), time: "hozirgina", tone: "blue", icon: "user" }, ...current]);
    setBoardCode("");
    setSheet(null);
    showToast(t.joinSuccess);
  };

  const copyId = (id: string) => {
    // Clipboard can be unavailable inside Telegram preview; the toast still gives feedback.
    navigator.clipboard?.writeText(id).catch(() => undefined);
    showToast(t.copied);
  };

  const markApproved = () => {
    if (!selectedBoard) return;
    setBoards((current) => current.map((board) => board.id === selectedBoard.id ? { ...board, approved: Math.min(board.target, board.approved + 1) } : board));
    setSelectedBoard((current) => current ? { ...current, approved: Math.min(current.target, current.approved + 1) } : current);
    showToast(t.approve);
  };

  const navigation = [
    { id: "home" as const, label: t.dashboard, icon: LayoutDashboard },
    { id: "boards" as const, label: t.boards, icon: ListChecks },
    { id: "activity" as const, label: t.activity, icon: Bell },
    { id: "profile" as const, label: t.profile, icon: Users },
  ];

  return (
    <div className="tb-app-shell">
      <div className="tb-orb tb-orb-one" />
      <div className="tb-orb tb-orb-two" />
      <main className="tb-app-frame">
        <header className="tb-topbar">
          <div className="tb-brand-lockup">
            <div className="tb-brand-mark"><span>T</span><span>B</span></div>
            <div>
              <div className="tb-brand-name">Taxta<span>Bot</span></div>
              <div className="tb-live"><i /> {t.online}</div>
            </div>
          </div>
          <div className="tb-top-actions">
            <button className="tb-icon-button" aria-label={t.notifications} onClick={() => setSheet("notifications")}>
              <Bell size={19} />
              <b className="tb-notification-dot">3</b>
            </button>
            <button className="tb-avatar" onClick={() => setTab("profile")} aria-label={t.profile}>U</button>
          </div>
        </header>

        <section className="tb-content">
          {tab === "home" && (
            <>
              <section className="tb-welcome-row">
                <div>
                  <p className="tb-eyebrow">{t.greeting}, {t.greetingName}</p>
                  <h1>{t.subtitle}</h1>
                </div>
                <button className="tb-language-switch" onClick={() => setLocale((current) => current === "uz" ? "ru" : "uz")}>
                  {locale === "uz" ? "UZ" : "RU"}<ChevronRight size={13} />
                </button>
              </section>

              <section className="tb-featured-board" role="button" tabIndex={0} onClick={() => setSelectedBoard(activeBoard)} onKeyDown={(event) => { if (event.key === "Enter") setSelectedBoard(activeBoard); }}>
                <div className="tb-featured-head">
                  <div className="tb-label-with-dot"><span className="tb-pulse-dot" /> {t.activeBoard}</div>
                  <span className="tb-status-pill tb-status-open">{t.open}</span>
                </div>
                <div className="tb-featured-main">
                  <div>
                    <h2>{activeBoard.name}</h2>
                    <button className="tb-id-copy" onClick={(event) => { event.stopPropagation(); copyId(activeBoard.id); }}>
                      <span>{t.boardId}: {activeBoard.id}</span><Copy size={14} />
                    </button>
                  </div>
                  <div className="tb-featured-arrow"><ArrowUpRight size={21} /></div>
                </div>
                <div className="tb-progress-wrap">
                  <div className="tb-progress-label"><span>{activeBoard.approved}/{activeBoard.target} {t.approved}</span><strong>{Math.round(activeBoard.approved / activeBoard.target * 100)}%</strong></div>
                  <div className="tb-progress"><i style={{ width: `${activeBoard.approved / activeBoard.target * 100}%` }} /></div>
                </div>
                <div className="tb-featured-stats">
                  <div><span>{t.members}</span><strong>{activeBoard.members}</strong></div>
                  <div><span>{t.given}</span><strong>{money(activeBoard.given)} ₽</strong></div>
                  <div><span>{t.received}</span><strong>{money(activeBoard.received)} ₽</strong></div>
                </div>
              </section>

              <section className="tb-quick-actions">
                <div className="tb-section-heading"><div><p className="tb-eyebrow">{t.quickActions}</p><h2>{t.allBoards}</h2></div><button className="tb-text-button" onClick={() => setTab("boards")}>{t.viewAll}<ChevronRight size={15} /></button></div>
                <div className="tb-action-row">
                  <button className="tb-action-card tb-action-create" onClick={() => setSheet("create")}><span><Plus size={21} /></span><b>{t.newBoard}</b><small>+ 1 daqiqa</small></button>
                  <button className="tb-action-card tb-action-join" onClick={() => setSheet("join")}><span><Link2 size={20} /></span><b>{t.joinBoard}</b><small>ID-kod orqali</small></button>
                </div>
              </section>

              <section className="tb-section-block">
                <div className="tb-section-heading"><div><p className="tb-eyebrow">{t.pending}</p><h2>{t.notifications}</h2></div><button className="tb-count-chip" onClick={() => setSheet("notifications")}>3</button></div>
                <div className="tb-activity-list">
                  {activity.slice(0, 2).map((item) => <ActivityRow key={item.id} item={item} />)}
                </div>
              </section>
            </>
          )}

          {tab === "boards" && (
            <section className="tb-tab-page">
              <div className="tb-page-heading"><div><p className="tb-eyebrow">{t.boards}</p><h1>{t.myBoards}</h1></div><button className="tb-round-plus" onClick={() => setSheet("create")}><Plus size={20} /></button></div>
              <div className="tb-search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={locale === "uz" ? "Taxtani qidiring..." : "Найти доску..."} /></div>
              <div className="tb-board-stack">{filteredBoards.map((board) => <BoardCard key={board.id} board={board} t={t} onOpen={() => setSelectedBoard(board)} />)}</div>
              {!filteredBoards.length && <div className="tb-empty-state"><CircleHelp size={27} /><p>{locale === "uz" ? "Taxta topilmadi" : "Доска не найдена"}</p></div>}
            </section>
          )}

          {tab === "activity" && (
            <section className="tb-tab-page">
              <div className="tb-page-heading"><div><p className="tb-eyebrow">{t.activity}</p><h1>{t.notifications}</h1></div><span className="tb-unread-label">3 new</span></div>
              <div className="tb-activity-list tb-activity-page-list">{activity.map((item) => <ActivityRow key={item.id} item={item} expanded />)}</div>
              <div className="tb-all-caught"><Check size={17} /> {t.allCaughtUp}</div>
            </section>
          )}

          {tab === "profile" && (
            <section className="tb-tab-page">
              <div className="tb-page-heading"><div><p className="tb-eyebrow">{t.profile}</p><h1>{t.greetingName} Alimardonov</h1></div><div className="tb-avatar tb-avatar-large">U</div></div>
              <section className="tb-profile-card"><div className="tb-profile-avatar">U</div><div><h2>{t.greetingName} Alimardonov</h2><p>@umidjon · {t.online}</p></div><ShieldCheck className="tb-profile-check" size={20} /></section>
              <section className="tb-personal-id"><div><span>{t.personalId}</span><strong>UM-2847-AX</strong></div><button onClick={() => copyId("UM-2847-AX")}><Copy size={16} /></button></section>
              <div className="tb-profile-menu"><button onClick={() => showToast(t.admin)}><span className="tb-menu-icon lime"><Crown size={17} /></span><div><b>{t.admin}</b><small>{t.adminSub}</small></div><ChevronRight size={17} /></button><button onClick={() => setLocale((current) => current === "uz" ? "ru" : "uz")}><span className="tb-menu-icon blue"><Settings size={17} /></span><div><b>{t.language}</b><small>{locale === "uz" ? "O‘zbekcha" : "Русский"}</small></div><ChevronRight size={17} /></button><button onClick={() => showToast(t.help)}><span className="tb-menu-icon amber"><CircleHelp size={17} /></span><div><b>{t.help}</b><small>FAQ · 24/7</small></div><ChevronRight size={17} /></button></div>
              <button className="tb-logout-button"><LogOut size={17} /> {locale === "uz" ? "Chiqish" : "Выйти"}</button>
            </section>
          )}
        </section>

        <nav className="tb-bottom-nav">
          {navigation.slice(0, 2).map((item) => <NavButton key={item.id} item={item} active={tab === item.id} onClick={() => setTab(item.id)} />)}
          <button className="tb-nav-create" onClick={() => setSheet("create")} aria-label={t.newBoard}><Plus size={24} /></button>
          {navigation.slice(2).map((item) => <NavButton key={item.id} item={item} active={tab === item.id} onClick={() => setTab(item.id)} />)}
        </nav>
      </main>

      {sheet && <ModalSheet type={sheet} t={t} boardName={boardName} boardCode={boardCode} setBoardName={setBoardName} setBoardCode={setBoardCode} onClose={() => setSheet(null)} onCreate={createBoard} onJoin={joinBoard} activity={activity} />}
      {selectedBoard && <BoardDetail board={selectedBoard} t={t} locale={locale} onClose={() => setSelectedBoard(null)} onCopy={() => copyId(selectedBoard.id)} onApprove={markApproved} />}
    </div>
  );
}

function NavButton({ item, active, onClick }: { item: { id: Tab; label: string; icon: typeof LayoutDashboard }; active: boolean; onClick: () => void }) {
  const Icon = item.icon;
  return <button className={`tb-nav-button ${active ? "active" : ""}`} onClick={onClick}><Icon size={19} /><span>{item.label}</span></button>;
}

function BoardCard({ board, t, onOpen }: { board: Board; t: Translation; onOpen: () => void }) {
  return <button className="tb-board-card" onClick={onOpen}><div className="tb-card-top"><span className="tb-board-tag">{board.tag}</span><span className={`tb-status-pill tb-status-${board.status}`}>{statusLabel(board.status, t)}</span></div><div className="tb-card-title-row"><div><h3>{board.name}</h3><p>{board.role} · {board.updated}</p></div><ChevronRight size={18} /></div><div className="tb-card-metrics"><span><Users size={14} /> {board.members} {t.members}</span><span><Check size={14} /> {board.approved}/{board.target}</span><span className="tb-card-money">{money(board.received)} ₽</span></div><div className="tb-mini-progress"><i style={{ width: `${board.approved / board.target * 100}%` }} /></div></button>;
}

function ActivityRow({ item, expanded = false }: { item: ActivityItem; expanded?: boolean }) {
  return <div className={`tb-activity-row ${expanded ? "expanded" : ""}`}><div className={`tb-activity-icon ${item.tone}`}><ActivityIcon item={item} /></div><div className="tb-activity-copy"><b>{item.title}</b><span>{item.detail}</span>{expanded && <small>{item.time} oldin · avtomatik bildirishnoma</small>}</div><time>{item.time}</time>{expanded && <button className="tb-activity-more"><ChevronRight size={17} /></button>}</div>;
}

function ModalSheet({ type, t, boardName, boardCode, setBoardName, setBoardCode, onClose, onCreate, onJoin, activity }: { type: "create" | "join" | "notifications"; t: Translation; boardName: string; boardCode: string; setBoardName: (value: string) => void; setBoardCode: (value: string) => void; onClose: () => void; onCreate: () => void; onJoin: () => void; activity: ActivityItem[] }) {
  return <div className="tb-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="tb-sheet"><div className="tb-sheet-handle" /><div className="tb-sheet-head"><div><p className="tb-eyebrow">TaxtaBot</p><h2>{type === "create" ? t.createTitle : type === "join" ? t.joinTitle : t.notifications}</h2></div><button className="tb-close-button" onClick={onClose}><X size={18} /></button></div>{type === "create" && <><p className="tb-sheet-description">{t.createDescription}</p><label className="tb-field-label">{t.boardName}<input autoFocus value={boardName} onChange={(event) => setBoardName(event.target.value)} placeholder={t.boardNamePlaceholder} /></label><button className="tb-primary-button" onClick={onCreate}><Plus size={18} /> {t.create}</button></>}{type === "join" && <><p className="tb-sheet-description">{t.joinDescription}</p><label className="tb-field-label">{t.enterId}<input autoFocus value={boardCode} onChange={(event) => setBoardCode(event.target.value)} placeholder="71h0k24-6r6w33-741" /></label><button className="tb-primary-button" onClick={onJoin}><Link2 size={18} /> {t.join}</button></>}{type === "notifications" && <div className="tb-sheet-activity">{activity.map((item) => <ActivityRow key={item.id} item={item} expanded />)}</div>}<button className="tb-secondary-button" onClick={onClose}>{t.cancel}</button></section></div>;
}

function BoardDetail({ board, t, locale, onClose, onCopy, onApprove }: { board: Board; t: Translation; locale: Locale; onClose: () => void; onCopy: () => void; onApprove: () => void }) {
  return <div className="tb-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="tb-sheet tb-board-detail"><div className="tb-sheet-handle" /><div className="tb-sheet-head"><div><span className="tb-board-tag">{board.tag}</span><h2>{board.name}</h2></div><button className="tb-close-button" onClick={onClose}><X size={18} /></button></div><ChalkBoard title={board.name} filledGivers={Math.min(8, board.approved)} viewerRole={board.role} locale={locale} /><div className="tb-demo-banner"><Sparkles size={16} /><div><b>{t.simulator}</b><span>{t.demoNotice}</span></div></div><button className="tb-id-copy tb-id-copy-detail" onClick={onCopy}><span>{t.boardId}: {board.id}</span><Copy size={14} /></button><div className="tb-detail-progress"><div className="tb-detail-progress-circle"><strong>{Math.round(board.approved / board.target * 100)}%</strong><span>{t.approved}</span></div><div><p>{t.members}: <b>{board.members}</b></p><p>{t.requests}: <b>{Math.max(0, board.target - board.approved)}</b></p><p>{t.pending}: <b>{board.status === "open" ? t.open : t.review}</b></p></div></div><div className="tb-money-grid"><div><ArrowDownLeft size={17} /><span>{t.received} · demo</span><strong>{money(board.received)} ₽</strong></div><div><ArrowUpRight size={17} /><span>{t.given} · demo</span><strong>{money(board.given)} ₽</strong></div></div><div className="tb-stage-heading"><div><p className="tb-eyebrow">{t.stage}</p><h3>{t.simulator}</h3></div><span>1—12</span></div><div className="tb-stage-list">{demoStages.map((stage, index) => { const isCurrent = index === 2; const isOpen = stage.filled > 0; return <div className={`tb-stage-row ${isCurrent ? "current" : ""} ${!isOpen ? "locked" : ""}`} key={stage.amount}><div className="tb-stage-number">{index + 1}</div><div className="tb-stage-copy"><b>{stage.amount} ₽</b><span>{stage.filled}/{stage.slots} {t.slot}</span></div><div className="tb-stage-slots"><i className={stage.filled >= 1 ? "filled" : ""} /><i className={stage.filled >= 2 ? "filled" : ""} /></div><span className="tb-stage-status">{isCurrent ? t.current : isOpen ? t.open : t.locked}</span></div>; })}</div><div className="tb-detail-actions"><button className="tb-secondary-button" onClick={onCopy}><Link2 size={17} /> {t.share}</button><button className="tb-primary-button" onClick={onApprove}><Check size={17} /> {t.approve}</button></div></section></div>;
}
