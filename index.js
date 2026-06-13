import { useState, useEffect, useCallback } from "react";
import Head from "next/head";

const PROPERTY_TYPES = ["Barchasi", "Hovli", "Dom", "Kvartira", "Dacha", "Ofis", "Yer"];
const ADMIN_PIN = "1234";
const STORAGE_KEY = "sotvorovuz_listings_v1";

const DEMO_LISTINGS = [
  {
    id: "demo1",
    title: "3 xonali kvartira, Yunusobod",
    type: "Kvartira",
    price: "120,000",
    currency: "USD",
    rooms: 3,
    area: 85,
    floor: "5/9",
    address: "Toshkent, Yunusobod tumani",
    phone: "+998 90 123 45 67",
    description: "Yangi tamirli, mebelli, konditsioner bor. Metroga yaqin.",
    images: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo2",
    title: "Hovli uy, Sergeli",
    type: "Hovli",
    price: "85,000",
    currency: "USD",
    rooms: 5,
    area: 200,
    floor: "",
    address: "Toshkent, Sergeli tumani",
    phone: "+998 91 234 56 78",
    description: "Katta hovli, garaj bor, yashash uchun qulay.",
    images: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo3",
    title: "Dacha, Chinoz yo'li",
    type: "Dacha",
    price: "45,000",
    currency: "USD",
    rooms: 3,
    area: 120,
    floor: "",
    address: "Toshkent viloyati, Chinoz yo'li",
    phone: "+998 93 345 67 89",
    description: "Suv, gaz, elektr bor. Bog'i katta.",
    images: [],
    createdAt: new Date().toISOString(),
  },
];

// ─── LocalStorage helpers (Vercel uchun) ──────────────────────────────────────
function dbGet() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function dbSet(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Storage error", e);
  }
}

// ─── Logo ─────────────────────────────────────────────────────────────────────
function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{
        background: "white", borderRadius: 8, width: 34, height: 34,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20
      }}>🏷️</div>
      <span style={{
        color: "white", fontWeight: 900, fontSize: 22,
        letterSpacing: "-0.5px"
      }}>sotvorovuz</span>
    </div>
  );
}

// ─── Image Upload ──────────────────────────────────────────────────────────────
function ImageUpload({ images, onChange }) {
  function handleFile(e) {
    Array.from(e.target.files).forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => onChange(prev => [...prev, ev.target.result]);
      reader.readAsDataURL(file);
    });
  }
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
      {images.map((img, i) => (
        <div key={i} style={{ position: "relative" }}>
          <img src={img} alt="" style={{ width: 76, height: 76, objectFit: "cover", borderRadius: 10, border: "2px solid #e2e8f0" }} />
          <button
            onClick={() => onChange(p => p.filter((_, idx) => idx !== i))}
            style={{ position: "absolute", top: -6, right: -6, background: "#ef4444", color: "white", border: "none", borderRadius: "50%", width: 20, height: 20, cursor: "pointer", fontSize: 14, lineHeight: 1 }}
          >×</button>
        </div>
      ))}
      <label style={{
        width: 76, height: 76, border: "2px dashed #cbd5e1", borderRadius: 10,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        cursor: "pointer", color: "#94a3b8", fontSize: 11, gap: 2
      }}>
        <span style={{ fontSize: 22 }}>+</span>
        <span>Rasm</span>
        <input type="file" accept="image/*" multiple onChange={handleFile} style={{ display: "none" }} />
      </label>
    </div>
  );
}

// ─── Property Card ─────────────────────────────────────────────────────────────
function PropertyCard({ listing, isAdmin, onEdit, onDelete }) {
  const [showPhone, setShowPhone] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);

  return (
    <div style={{
      background: "white", borderRadius: 18, overflow: "hidden",
      boxShadow: "0 2px 14px rgba(10,15,46,0.09)", border: "1px solid #eef0f8",
    }}>
      <div style={{ height: 190, background: "#eef0f8", position: "relative", overflow: "hidden" }}>
        {listing.images?.length > 0 ? (
          <>
            <img src={listing.images[imgIdx]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            {listing.images.length > 1 && (
              <div style={{ position: "absolute", bottom: 8, right: 8, display: "flex", gap: 4 }}>
                {listing.images.map((_, i) => (
                  <button key={i} onClick={() => setImgIdx(i)} style={{
                    width: 7, height: 7, borderRadius: "50%", border: "none",
                    background: i === imgIdx ? "white" : "rgba(255,255,255,0.5)",
                    cursor: "pointer", padding: 0
                  }} />
                ))}
              </div>
            )}
          </>
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 56, opacity: 0.35 }}>🏠</span>
          </div>
        )}
        <div style={{
          position: "absolute", top: 10, left: 10,
          background: "#0A0F2E", color: "white", padding: "3px 12px",
          borderRadius: 20, fontSize: 12, fontWeight: 700
        }}>{listing.type}</div>
      </div>

      <div style={{ padding: "14px 16px 16px" }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: "#0f172a", marginBottom: 4, lineHeight: 1.3 }}>
          {listing.title}
        </div>
        <div style={{ color: "#1e3a8a", fontWeight: 800, fontSize: 20, marginBottom: 8 }}>
          {listing.currency === "USD" ? "$" : "so'm "}{listing.price}
        </div>
        <div style={{ display: "flex", gap: 12, fontSize: 12, color: "#64748b", marginBottom: 6, flexWrap: "wrap" }}>
          {listing.rooms > 0 && <span>🛏 {listing.rooms} xona</span>}
          {listing.area > 0 && <span>📐 {listing.area} m²</span>}
          {listing.floor && <span>🏢 {listing.floor} qavat</span>}
        </div>
        <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 10 }}>📍 {listing.address}</div>
        {listing.description && (
          <div style={{ fontSize: 13, color: "#475569", marginBottom: 12, lineHeight: 1.5 }}>
            {listing.description.length > 90 ? listing.description.slice(0, 90) + "…" : listing.description}
          </div>
        )}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => setShowPhone(p => !p)}
            style={{
              flex: 1, padding: "10px 0", borderRadius: 10, fontWeight: 700, fontSize: 13,
              border: "2px solid #0A0F2E", cursor: "pointer", transition: "all 0.15s",
              background: showPhone ? "#0A0F2E" : "white",
              color: showPhone ? "white" : "#0A0F2E",
            }}
          >
            {showPhone ? `📞 ${listing.phone}` : "📞 Telefon ko'rish"}
          </button>
          {isAdmin && (
            <>
              <button onClick={() => onEdit(listing)} style={{ padding: "10px 14px", borderRadius: 10, border: "none", background: "#f1f5f9", color: "#475569", cursor: "pointer", fontSize: 16 }}>✏️</button>
              <button onClick={() => onDelete(listing.id)} style={{ padding: "10px 14px", borderRadius: 10, border: "none", background: "#fef2f2", color: "#ef4444", cursor: "pointer", fontSize: 16 }}>🗑️</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Listing Modal ─────────────────────────────────────────────────────────────
function ListingModal({ listing, onSave, onClose }) {
  const blank = { title: "", type: "Kvartira", price: "", currency: "USD", rooms: "", area: "", floor: "", address: "", phone: "", description: "", images: [] };
  const [form, setForm] = useState(listing ? { ...listing } : blank);
  const [images, setImages] = useState(listing?.images || []);

  const inp = { width: "100%", padding: "10px 12px", borderRadius: 9, border: "1.5px solid #e2e8f0", fontSize: 14, color: "#1e293b", outline: "none", boxSizing: "border-box", background: "#f8fafc" };
  const lbl = { fontSize: 12, fontWeight: 600, color: "#64748b", marginBottom: 4, display: "block" };

  function set(k, v) { setForm(p => ({ ...p, [k]: v })); }

  function submit() {
    if (!form.title.trim() || !form.price.trim() || !form.phone.trim()) {
      alert("Sarlavha, narx va telefon majburiy!"); return;
    }
    onSave({ ...form, images, id: listing?.id || `lst_${Date.now()}`, createdAt: listing?.createdAt || new Date().toISOString() });
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,15,46,0.65)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: "white", borderRadius: "22px 22px 0 0", width: "100%", maxWidth: 480, maxHeight: "92vh", overflowY: "auto", padding: "24px 20px 36px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <span style={{ fontWeight: 800, fontSize: 18, color: "#0A0F2E" }}>{listing ? "Tahrirlash" : "Yangi e'lon"}</span>
          <button onClick={onClose} style={{ background: "#f1f5f9", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer", fontSize: 18, color: "#64748b" }}>×</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div><label style={lbl}>Sarlavha *</label>
            <input style={inp} value={form.title} onChange={e => set("title", e.target.value)} placeholder="3 xonali kvartira, Yunusobod" /></div>
          <div><label style={lbl}>Mulk turi *</label>
            <select style={inp} value={form.type} onChange={e => set("type", e.target.value)}>
              {PROPERTY_TYPES.filter(t => t !== "Barchasi").map(t => <option key={t}>{t}</option>)}
            </select></div>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10 }}>
            <div><label style={lbl}>Narx *</label>
              <input style={inp} value={form.price} onChange={e => set("price", e.target.value)} placeholder="120,000" /></div>
            <div><label style={lbl}>Valyuta</label>
              <select style={inp} value={form.currency} onChange={e => set("currency", e.target.value)}>
                <option>USD</option><option>UZS</option>
              </select></div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <div><label style={lbl}>Xonalar</label>
              <input style={inp} type="number" value={form.rooms} onChange={e => set("rooms", e.target.value)} placeholder="3" /></div>
            <div><label style={lbl}>Maydon m²</label>
              <input style={inp} type="number" value={form.area} onChange={e => set("area", e.target.value)} placeholder="85" /></div>
            <div><label style={lbl}>Qavat</label>
              <input style={inp} value={form.floor} onChange={e => set("floor", e.target.value)} placeholder="5/9" /></div>
          </div>
          <div><label style={lbl}>Manzil</label>
            <input style={inp} value={form.address} onChange={e => set("address", e.target.value)} placeholder="Toshkent, Yunusobod tumani" /></div>
          <div><label style={lbl}>Telefon raqam *</label>
            <input style={inp} value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="+998 90 123 45 67" /></div>
          <div><label style={lbl}>Tavsif</label>
            <textarea style={{ ...inp, height: 80, resize: "vertical" }} value={form.description}
              onChange={e => set("description", e.target.value)} placeholder="Uy haqida qo'shimcha ma'lumot…" /></div>
          <div><label style={lbl}>Rasmlar</label>
            <ImageUpload images={images} onChange={setImages} /></div>
          <button onClick={submit} style={{ background: "#0A0F2E", color: "white", border: "none", borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 4 }}>
            {listing ? "✓ Saqlash" : "✓ E'lon qo'shish"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Admin Login ───────────────────────────────────────────────────────────────
function AdminLogin({ onSuccess, onClose }) {
  const [pin, setPin] = useState("");
  function check() {
    if (pin === ADMIN_PIN) { onSuccess(); }
    else { alert("PIN noto'g'ri!"); setPin(""); }
  }
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,15,46,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 }}>
      <div style={{ background: "white", borderRadius: 20, padding: 28, width: 290, textAlign: "center" }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>🔑</div>
        <div style={{ fontWeight: 800, fontSize: 18, color: "#0A0F2E", marginBottom: 4 }}>Admin panel</div>
        <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 20 }}>PIN kodni kiriting</div>
        <input type="password" value={pin} onChange={e => setPin(e.target.value)}
          onKeyDown={e => e.key === "Enter" && check()} placeholder="••••"
          style={{ width: "100%", padding: 12, borderRadius: 10, border: "1.5px solid #e2e8f0", fontSize: 22, textAlign: "center", letterSpacing: 10, outline: "none", boxSizing: "border-box" }} />
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button onClick={onClose} style={{ flex: 1, padding: 12, borderRadius: 10, border: "1.5px solid #e2e8f0", background: "white", cursor: "pointer", fontWeight: 600 }}>Bekor</button>
          <button onClick={check} style={{ flex: 1, padding: 12, borderRadius: 10, border: "none", background: "#0A0F2E", color: "white", cursor: "pointer", fontWeight: 700 }}>Kirish</button>
        </div>
      </div>
    </div>
  );
}

// ─── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div style={{
      position: "fixed", bottom: 90, left: "50%", transform: "translateX(-50%)",
      background: "#0A0F2E", color: "white", padding: "10px 22px", borderRadius: 30,
      fontSize: 13, fontWeight: 600, zIndex: 9999, boxShadow: "0 4px 20px rgba(0,0,0,0.2)"
    }}>{msg}</div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Barchasi");
  const [search, setSearch] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState("");

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  useEffect(() => {
    const data = dbGet();
    setListings(data || DEMO_LISTINGS);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (new URLSearchParams(window.location.search).get("admin") === "true") setIsAdmin(true);
    }
  }, []);

  const persist = useCallback((updated) => {
    setListings(updated);
    dbSet(updated);
  }, []);

  function handleSave(data) {
    let updated;
    if (editItem) {
      updated = listings.map(l => l.id === data.id ? data : l);
      showToast("✅ E'lon yangilandi");
    } else {
      updated = [data, ...listings];
      showToast("✅ E'lon qo'shildi");
    }
    persist(updated);
    setShowModal(false);
    setEditItem(null);
  }

  function handleDelete(id) {
    if (!confirm("Bu e'lonni o'chirasizmi?")) return;
    persist(listings.filter(l => l.id !== id));
    showToast("🗑️ E'lon o'chirildi");
  }

  const filtered = listings.filter(l => {
    const tMatch = filter === "Barchasi" || l.type === filter;
    const sMatch = !search || l.title.toLowerCase().includes(search.toLowerCase()) || l.address?.toLowerCase().includes(search.toLowerCase());
    return tMatch && sMatch;
  });

  return (
    <>
      <Head>
        <title>Sotvorovuz — Uy-joy e'lonlari</title>
        <meta name="description" content="Toshkentdagi eng yaxshi uy-joy e'lonlari platformasi" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif", background: "#f4f6fb", minHeight: "100vh", maxWidth: 480, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ background: "#0A0F2E", padding: "16px 20px 0", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 20px rgba(10,15,46,0.3)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <Logo />
            {isAdmin ? (
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => { setEditItem(null); setShowModal(true); }}
                  style={{ background: "white", color: "#0A0F2E", border: "none", borderRadius: 9, padding: "7px 16px", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
                  + E'lon
                </button>
                <button onClick={() => setIsAdmin(false)}
                  style={{ background: "rgba(255,255,255,0.12)", color: "white", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 9, padding: "7px 12px", fontSize: 12, cursor: "pointer" }}>
                  Chiqish
                </button>
              </div>
            ) : (
              <button onClick={() => setShowLogin(true)}
                style={{ background: "rgba(255,255,255,0.12)", color: "white", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 9, padding: "7px 14px", fontSize: 12, cursor: "pointer" }}>
                🔑 Admin
              </button>
            )}
          </div>

          {/* Search */}
          <div style={{ position: "relative", marginBottom: 12 }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 15 }}>🔍</span>
            <input
              style={{ width: "100%", padding: "10px 12px 10px 36px", borderRadius: 10, border: "none", background: "rgba(255,255,255,0.12)", color: "white", fontSize: 14, outline: "none", boxSizing: "border-box" }}
              placeholder="Uy qidiring..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Filter chips */}
          <div style={{ display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none", paddingBottom: 12 }}>
            {PROPERTY_TYPES.map(t => (
              <button key={t} onClick={() => setFilter(t)} style={{
                padding: "6px 14px", borderRadius: 20, border: "none", cursor: "pointer",
                whiteSpace: "nowrap", fontSize: 12, fontWeight: 600, transition: "all 0.15s",
                background: filter === t ? "white" : "rgba(255,255,255,0.12)",
                color: filter === t ? "#0A0F2E" : "rgba(255,255,255,0.8)",
              }}>{t}</button>
            ))}
          </div>
        </div>

        {/* Count */}
        <div style={{ padding: "10px 20px 4px", fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>
          {loading ? "Yuklanmoqda…" : `${filtered.length} ta e'lon`}
          {isAdmin && <span style={{ marginLeft: 8, background: "#0A0F2E", color: "white", padding: "2px 8px", borderRadius: 10, fontSize: 11 }}>Admin rejim</span>}
        </div>

        {/* Listings */}
        <div style={{ padding: "8px 16px 110px", display: "flex", flexDirection: "column", gap: 14 }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: 60, color: "#94a3b8" }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>⏳</div>
              <div>Yuklanmoqda…</div>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🏠</div>
              <div style={{ fontWeight: 600, fontSize: 16, color: "#475569", marginBottom: 6 }}>E'lonlar topilmadi</div>
              <div style={{ fontSize: 13 }}>Boshqa kategoriya tanlang</div>
            </div>
          ) : (
            filtered.map(l => (
              <PropertyCard key={l.id} listing={l} isAdmin={isAdmin}
                onEdit={item => { setEditItem(item); setShowModal(true); }}
                onDelete={handleDelete} />
            ))
          )}
        </div>

        {/* Bottom nav */}
        <div style={{
          position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
          width: "100%", maxWidth: 480, background: "white",
          borderTop: "1px solid #e8eaf6", padding: "10px 0 22px",
          display: "flex", justifyContent: "space-around", zIndex: 50
        }}>
          {[["🏠", "Bosh sahifa"], ["🔍", "Qidiruv"], ["❤️", "Saqlangan"], ["👤", isAdmin ? "Admin" : "Profil"]].map(([icon, label], i) => (
            <button key={i}
              onClick={i === 3 ? () => isAdmin ? (setEditItem(null), setShowModal(true)) : setShowLogin(true) : undefined}
              style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, color: i === 0 ? "#0A0F2E" : "#94a3b8" }}>
              <span style={{ fontSize: 20 }}>{icon}</span>
              <span style={{ fontSize: 10, fontWeight: i === 0 ? 700 : 400 }}>{label}</span>
            </button>
          ))}
        </div>

        {/* Modals */}
        {showLogin && (
          <AdminLogin
            onSuccess={() => { setIsAdmin(true); setShowLogin(false); showToast("✅ Admin sifatida kirdingiz"); }}
            onClose={() => setShowLogin(false)}
          />
        )}
        {showModal && (
          <ListingModal
            listing={editItem}
            onSave={handleSave}
            onClose={() => { setShowModal(false); setEditItem(null); }}
          />
        )}
        <Toast msg={toast} />
      </div>
    </>
  );
}
