import { useState, useEffect, useRef } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from "recharts";
import {
  ShieldCheck, ShieldAlert, ShieldX, Search, AlertTriangle,
  CheckCircle2, Star, ImageOff, MessageSquareWarning, Zap,
  BarChart3, ChevronRight, Loader2, ExternalLink, Info,
  Package, Gem, Tag, Truck, X, RefreshCw,
} from "lucide-react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_DATA = {
  status: "success",
  product_name: "Tai nghe Bluetooth Sony WF-1000XM5 Chống Ồn Chủ Động",
  product_url: "https://tiki.vn/tai-nghe-bluetooth-sony-wf-1000xm5-p123456789.html",
  metrics: {
    machine_learning_trust_score: 0.48,
    risk_label: "WARNING",
    llm_summary:
      "Sản phẩm có dấu hiệu seeding mạnh ở khâu vận chuyển và đánh giá 5 sao. Một số hình ảnh review được phát hiện copy từ nguồn khác, tỉ lệ spam ở mức đáng lo ngại.",
    llm_reasoning: [
      "Tỉ lệ ảnh copy từ shop lên đến 14.3%",
      "Nhiều comment có nội dung spam lặp lại",
      "Phân bổ rating bất thường — quá nhiều 5 sao",
      "Một số reviewer có lịch sử đánh giá đáng ngờ",
    ],
    avg_rating: 4.52,
    rating_distribution: { "1": 12, "2": 8, "3": 24, "4": 56, "5": 200 },
    spam_review_ratio: {
      ratio: 0.392,
      details: [
        { id: "rv001", author: "Nguyễn Văn A", content: "Hàng đẹp, giao nhanh, đóng gói cẩn thận, rất hài lòng ạ!", rating: 5, reason: "Nội dung template", date: "2024-12-01" },
        { id: "rv002", author: "Trần Thị B", content: "Shop uy tín, hàng y mô tả. Sẽ ủng hộ shop dài dài ạ.", rating: 5, reason: "Tài khoản mới, chỉ review shop này", date: "2024-12-03" },
        { id: "rv003", author: "Lê Minh C", content: "Hàng đẹp, giao nhanh, đóng gói cẩn thận, rất hài lòng ạ!", rating: 5, reason: "Nội dung trùng lặp 100%", date: "2024-12-05" },
        { id: "rv004", author: "Phạm Quốc D", content: "Sản phẩm chính hãng, đúng như mô tả. Rất ổn!", rating: 5, reason: "Pattern spam phổ biến", date: "2024-12-07" },
      ],
    },
    fake_image_ratio: {
      ratio: 0.143,
      details: [
        { id: "img001", url: "https://picsum.photos/seed/fake1/200/200", label: "FAKE", confidence: 0.91, reviewer: "User_9921" },
        { id: "img002", url: "https://picsum.photos/seed/fake2/200/200", label: "FAKE", confidence: 0.87, reviewer: "User_4412" },
        { id: "img003", url: "https://picsum.photos/seed/fake3/200/200", label: "SUSPICIOUS", confidence: 0.73, reviewer: "User_7734" },
        { id: "img004", url: "https://picsum.photos/seed/fake4/200/200", label: "FAKE", confidence: 0.95, reviewer: "User_1190" },
        { id: "img005", url: "https://picsum.photos/seed/real1/200/200", label: "REAL", confidence: 0.88, reviewer: "User_5523" },
        { id: "img006", url: "https://picsum.photos/seed/real2/200/200", label: "REAL", confidence: 0.92, reviewer: "User_3317" },
      ],
    },
    pos_img_ratio: 0.147,
  },
  sentiment_breakdown: {
    positive: {
      count: 150, ratio: 0.6,
      reviews: [
        { id: "pos001", author: "Mai Lan", content: "Chất âm thanh cực kỳ tốt, chống ồn hiệu quả. Dùng hàng ngày đi làm rất tuyệt!", rating: 5, image: "https://picsum.photos/seed/review1/80/80", date: "2024-11-28" },
        { id: "pos002", author: "Hùng Anh", content: "Pin trâu, kết nối ổn định. Xứng đáng với giá tiền bỏ ra.", rating: 5, image: "https://picsum.photos/seed/review2/80/80", date: "2024-11-30" },
        { id: "pos003", author: "Thu Hương", content: "Đóng gói cực kỳ cẩn thận, hàng zin 100%, rất hài lòng với shop.", rating: 5, image: null, date: "2024-12-02" },
      ],
    },
    negative: {
      count: 50, ratio: 0.2,
      reviews: [
        { id: "neg001", author: "Văn Toàn", content: "Âm thanh hay nhưng giá quá cao so với thị trường.", rating: 2, date: "2024-11-25" },
        { id: "neg002", author: "Bích Ngọc", content: "Hộp bị móp khi nhận, tuy nhiên sản phẩm vẫn oke.", rating: 3, date: "2024-12-01" },
      ],
    },
    neutral: { count: 50, ratio: 0.2 },
  },
  aspect_statistics: {
    packaging: { positive: { ratio: 0.8 }, negative: { ratio: 0.2 } },
    quality: { positive: { ratio: 0.81 }, negative: { ratio: 0.19 } },
    price: { positive: { ratio: 0.65 }, negative: { ratio: 0.35 } },
    delivery: { positive: { ratio: 0.9 }, negative: { ratio: 0.1 } },
    service: { positive: { ratio: 0.75 }, negative: { ratio: 0.25 } },
  },
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// async function fetchAnalysis(productUrl) {
//   await sleep(2800);
//   // In production: return fetch('/pipeline/execute', { method:'POST', body: JSON.stringify({product_url: productUrl, client_type:'web'}) }).then(r=>r.json())
//   if (productUrl.includes("error")) throw new Error("Không thể phân tích URL này. Vui lòng kiểm tra lại đường dẫn sản phẩm.");
//   return MOCK_DATA;
// }

// Thay thế đoạn code mock bằng API thực tế
const API_BASE_URL = "https://anhlonghaohan-revitrust-main-backend.hf.space";

async function fetchAnalysis(productUrl) {
  if (!productUrl || productUrl.trim() === "") {
    throw new Error("Vui lòng nhập đường dẫn sản phẩm hợp lệ.");
  }

  // 1. Gọi API đến Backend trên Hugging Face
  const response = await fetch(`${API_BASE_URL}/pipeline/execute`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      product_url: productUrl,
      client_type: "web", // Bắt buộc là "web" để nhận full data thay vì data rút gọn của extension
    }),
  });

  // 2. Xử lý lỗi HTTP (VD: 404, 500)
  if (!response.ok) {
    let errorMsg = `Lỗi Server (${response.status})`;
    try {
      const errorData = await response.json();
      if (errorData.detail) errorMsg = errorData.detail;
    } catch (e) {
      errorMsg = await response.text();
    }
    throw new Error(errorMsg);
  }

  // 3. Phân tích JSON trả về
  const resJson = await response.json();

  // 4. Bóc tách dữ liệu theo logic backend đã định nghĩa trong main.py
  if (resJson.status === "success" || resJson.status === "already_processed") {
    // Backend bọc dữ liệu trong trường "data"
    return resJson.data; 
  } else {
    throw new Error(resJson.error || "Không thể phân tích sản phẩm này.");
  }
}

const getRiskConfig = (label) => {
  const configs = {
    SAFE:    { color: "#22d3a8", bg: "bg-emerald-500/10", border: "border-emerald-500/30", text: "text-emerald-400", Icon: ShieldCheck, label: "AN TOÀN" },
    WARNING: { color: "#f59e0b", bg: "bg-amber-500/10",   border: "border-amber-500/30",   text: "text-amber-400",   Icon: ShieldAlert, label: "CẢNH BÁO" },
    SCAM:    { color: "#ef4444", bg: "bg-red-500/10",     border: "border-red-500/30",     text: "text-red-400",     Icon: ShieldX,     label: "NGUY HIỂM" },
  };
  return configs[label] || configs.WARNING;
};

// ─── CIRCULAR PROGRESS ───────────────────────────────────────────────────────
function CircularProgress({ value, color, size = 120, strokeWidth = 10 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - value * circumference;
  return (
    <svg width={size} height={size} className="rotate-[-90deg]">
      <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} />
      <circle
        cx={size/2} cy={size/2} r={radius} fill="none"
        stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circumference} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }}
      />
    </svg>
  );
}

// ─── METRIC CARD ─────────────────────────────────────────────────────────────
function MetricCard({ icon: Icon, label, value, sub, color = "text-slate-300", accent = "#94a3b8" }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-slate-800/60 border border-slate-700/50 p-5 backdrop-blur-sm group hover:border-slate-600/70 transition-all duration-300">
      <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10 blur-2xl" style={{ background: accent }} />
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl" style={{ background: `${accent}20` }}>
          <Icon size={18} style={{ color: accent }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">{label}</p>
          <p className={`text-2xl font-bold ${color} tabular-nums`}>{value}</p>
          {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
        </div>
      </div>
    </div>
  );
}

// ─── LOADING SCREEN ───────────────────────────────────────────────────────────
const LOADING_STEPS = [
  "Đang tải dữ liệu sản phẩm...",
  "AI đang quét hàng ngàn bình luận...",
  "Phân tích hình ảnh review...",
  "Phát hiện pattern spam...",
  "Tổng hợp kết quả...",
];

function LoadingScreen({ url }) {
  const [step, setStep] = useState(0);
  const [dots, setDots] = useState("");

  useEffect(() => {
    const si = setInterval(() => setStep((s) => Math.min(s + 1, LOADING_STEPS.length - 1)), 550);
    const di = setInterval(() => setDots((d) => (d.length >= 3 ? "" : d + ".")), 400);
    return () => { clearInterval(si); clearInterval(di); };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-6">
      <div className="relative mb-10">
        <div className="w-24 h-24 rounded-full border-2 border-slate-700 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-t-2 border-cyan-400 animate-spin" />
          <Zap size={32} className="text-cyan-400" />
        </div>
        <div className="absolute -inset-4 rounded-full bg-cyan-400/5 animate-pulse" />
      </div>

      <h2 className="text-2xl font-bold text-white mb-2 text-center">ReviTrust AI đang phân tích</h2>
      {url && (
        <p className="text-slate-500 text-sm mb-8 text-center max-w-md truncate">
          🔗 {decodeURIComponent(url)}
        </p>
      )}

      <div className="w-full max-w-sm space-y-2 mb-8">
        {LOADING_STEPS.map((s, i) => (
          <div key={i} className={`flex items-center gap-3 text-sm transition-all duration-500 ${i <= step ? "opacity-100" : "opacity-20"}`}>
            {i < step ? (
              <CheckCircle2 size={15} className="text-cyan-400 shrink-0" />
            ) : i === step ? (
              <Loader2 size={15} className="text-amber-400 animate-spin shrink-0" />
            ) : (
              <div className="w-[15px] h-[15px] rounded-full border border-slate-600 shrink-0" />
            )}
            <span className={i === step ? "text-slate-200" : i < step ? "text-slate-400" : "text-slate-600"}>
              {s}{i === step ? dots : ""}
            </span>
          </div>
        ))}
      </div>

      <div className="h-1 w-64 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500"
          style={{ width: `${((step + 1) / LOADING_STEPS.length) * 100}%` }}
        />
      </div>
    </div>
  );
}

// ─── ERROR SCREEN ─────────────────────────────────────────────────────────────
function ErrorScreen({ message, onRetry }) {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-6">
      <div className="w-20 h-20 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-6">
        <X size={32} className="text-red-400" />
      </div>
      <h2 className="text-xl font-bold text-white mb-3">Phân tích thất bại</h2>
      <p className="text-slate-400 text-sm text-center max-w-sm mb-8">{message}</p>
      <button
        onClick={onRetry}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700 transition-colors text-sm font-medium"
      >
        <RefreshCw size={15} /> Thử lại
      </button>
    </div>
  );
}

// ─── TRUST SCORE CARD ─────────────────────────────────────────────────────────
function TrustScoreCard({ score, riskLabel }) {
  const risk = getRiskConfig(riskLabel);
  const pct = Math.round(score * 100);
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-slate-800/60 border ${risk.border} p-6 backdrop-blur-sm col-span-1`}>
      <div className="absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl opacity-20" style={{ background: risk.color }} />
      <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-4">Điểm Tin Cậy (Trust Score)</p>
      <div className="flex items-center gap-5">
        <div className="relative flex items-center justify-center shrink-0">
          <CircularProgress value={score} color={risk.color} size={110} strokeWidth={9} />
          <div className="absolute flex flex-col items-center">
            <span className="text-3xl font-black text-white tabular-nums">{pct}%</span>
          </div>
        </div>
        <div className="flex-1">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ${risk.bg} border ${risk.border} mb-3`}>
            <risk.Icon size={14} className={risk.text} />
            <span className={`text-xs font-bold ${risk.text} tracking-widest`}>{risk.label}</span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            {pct < 50
              ? "Tỉ lệ review nghi ngờ cao. Cân nhắc kỹ trước khi mua."
              : pct < 75
              ? "Có một số dấu hiệu đáng chú ý. Hãy đọc thêm chi tiết."
              : "Sản phẩm này nhìn chung đáng tin cậy."}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── AI SUMMARY CARD ─────────────────────────────────────────────────────────
function AISummaryCard({ summary, reasoning }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-slate-800/60 border border-slate-700/50 p-6 backdrop-blur-sm">
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 bg-violet-500" />
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 rounded-lg bg-violet-500/20">
          <Zap size={15} className="text-violet-400" />
        </div>
        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Phân tích AI</p>
      </div>
      <p className="text-slate-200 text-sm leading-relaxed mb-4 italic">"{summary}"</p>
      <div className="space-y-2">
        {reasoning.map((r, i) => (
          <div key={i} className="flex items-start gap-2">
            <AlertTriangle size={13} className="text-amber-400 mt-0.5 shrink-0" />
            <span className="text-slate-400 text-xs">{r}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── RATING DISTRIBUTION CHART ────────────────────────────────────────────────
function RatingChart({ distribution }) {
  const data = Object.entries(distribution)
    .sort(([a], [b]) => Number(b) - Number(a))
    .map(([star, count]) => ({ name: `${star}★`, count, star: Number(star) }));
  const COLORS = { 5: "#22d3a8", 4: "#34d399", 3: "#fbbf24", 2: "#f97316", 1: "#ef4444" };

  return (
    <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-6 backdrop-blur-sm">
      <h3 className="text-sm font-semibold text-slate-200 mb-1">Phân bổ Đánh giá</h3>
      <p className="text-xs text-slate-500 mb-5">Rating Distribution</p>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barCategoryGap="30%">
          <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 10, fontSize: 12 }}
            itemStyle={{ color: "#94a3b8" }} cursor={{ fill: "rgba(255,255,255,0.04)" }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((d) => <Cell key={d.name} fill={COLORS[d.star]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── SENTIMENT DONUT CHART ────────────────────────────────────────────────────
function SentimentChart({ sentiment }) {
  const data = [
    { name: "Tích cực", value: sentiment.positive.count, fill: "#22d3a8" },
    { name: "Trung lập", value: sentiment.neutral.count,  fill: "#64748b" },
    { name: "Tiêu cực", value: sentiment.negative.count, fill: "#f87171" },
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const total = data.reduce((s, d) => s + d.value, 0);
    return (
      <div className="bg-slate-800 border border-slate-600 rounded-xl p-3 text-xs">
        <p style={{ color: payload[0].payload.fill }} className="font-semibold">{payload[0].name}</p>
        <p className="text-slate-300">{payload[0].value} reviews ({((payload[0].value/total)*100).toFixed(0)}%)</p>
      </div>
    );
  };

  return (
    <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-6 backdrop-blur-sm">
      <h3 className="text-sm font-semibold text-slate-200 mb-1">Cảm xúc Review</h3>
      <p className="text-xs text-slate-500 mb-5">Sentiment Breakdown</p>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
            {data.map((d, i) => <Cell key={i} fill={d.fill} />)}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── RADAR CHART ─────────────────────────────────────────────────────────────
function AspectRadarChart({ aspects }) {
  const icons = { packaging: Package, quality: Gem, price: Tag, delivery: Truck, service: CheckCircle2 };
  const labels = { packaging: "Đóng gói", quality: "Chất lượng", price: "Giá cả", delivery: "Giao hàng", service: "Dịch vụ" };
  const data = Object.entries(aspects).map(([key, val]) => ({
    subject: labels[key] || key,
    score: Math.round(val.positive.ratio * 100),
    fullMark: 100,
  }));

  return (
    <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-6 backdrop-blur-sm">
      <h3 className="text-sm font-semibold text-slate-200 mb-1">Điểm theo Khía cạnh</h3>
      <p className="text-xs text-slate-500 mb-5">Aspect Statistics</p>
      <ResponsiveContainer width="100%" height={220}>
        <RadarChart data={data}>
          <PolarGrid stroke="#1e293b" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748b", fontSize: 11 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#475569", fontSize: 9 }} />
          <Radar name="Score" dataKey="score" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.2} strokeWidth={2} />
          <Tooltip
            contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 10, fontSize: 12 }}
            itemStyle={{ color: "#94a3b8" }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── SPAM TABLE ───────────────────────────────────────────────────────────────
function SpamTable({ reviews }) {
  return (
    <div className="space-y-3">
      {reviews.map((r) => (
        <div key={r.id} className="flex gap-4 p-4 rounded-xl bg-slate-800/40 border border-red-500/10 hover:border-red-500/25 transition-colors">
          <div className="w-8 h-8 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center shrink-0 mt-0.5">
            <MessageSquareWarning size={14} className="text-red-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-slate-200 text-sm font-medium">{r.author}</span>
              <div className="flex">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} size={10} className="text-amber-400 fill-amber-400" />
                ))}
              </div>
              <span className="text-slate-600 text-xs">{r.date}</span>
            </div>
            <p className="text-slate-400 text-sm mb-2">"{r.content}"</p>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
              <AlertTriangle size={10} /> {r.reason}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── FAKE IMAGE GRID ─────────────────────────────────────────────────────────
function FakeImageGrid({ images }) {
  const labelConfig = {
    FAKE: { bg: "bg-red-500/80", text: "GIẢ MẠO" },
    SUSPICIOUS: { bg: "bg-amber-500/80", text: "NGHI NGỜ" },
    REAL: { bg: "bg-emerald-500/80", text: "XÁC THỰC" },
  };
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {images.map((img) => {
        const cfg = labelConfig[img.label] || labelConfig.REAL;
        return (
          <div key={img.id} className="relative group rounded-xl overflow-hidden aspect-square bg-slate-800">
            <img src={img.url} alt={img.id} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" onError={(e) => { e.target.src = "https://picsum.photos/200/200?grayscale"; }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className={`absolute top-2 left-2 ${cfg.bg} text-white text-[10px] font-bold px-2 py-0.5 rounded-md`}>
              {cfg.text}
            </div>
            <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <p className="text-white text-xs font-medium truncate">{img.reviewer}</p>
              <p className="text-slate-300 text-[10px]">Độ tin cậy: {Math.round(img.confidence * 100)}%</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── POSITIVE REVIEWS ─────────────────────────────────────────────────────────
function PositiveReviews({ reviews }) {
  return (
    <div className="space-y-3">
      {reviews.map((r) => (
        <div key={r.id} className="flex gap-4 p-4 rounded-xl bg-slate-800/40 border border-emerald-500/10 hover:border-emerald-500/25 transition-colors">
          {r.image && (
            <img src={r.image} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" onError={(e) => { e.target.style.display = "none"; }} />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-slate-200 text-sm font-medium">{r.author}</span>
              <div className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={10} className="text-amber-400 fill-amber-400" />)}</div>
              <span className="text-slate-600 text-xs">{r.date}</span>
            </div>
            <p className="text-slate-400 text-sm">"{r.content}"</p>
          </div>
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-1" />
        </div>
      ))}
    </div>
  );
}

// ─── DETAIL SECTION WITH TABS ─────────────────────────────────────────────────
function DetailSection({ data }) {
  const [tab, setTab] = useState(0);
  const tabs = [
    {
      label: "Spam / Seeding",
      icon: MessageSquareWarning,
      color: "text-red-400",
      count: data.metrics.spam_review_ratio.details.length,
      badge: `${Math.round(data.metrics.spam_review_ratio.ratio * 100)}%`,
      badgeColor: "bg-red-500/15 text-red-400 border-red-500/20",
      content: <SpamTable reviews={data.metrics.spam_review_ratio.details} />,
    },
    {
      label: "Ảnh Nghi ngờ",
      icon: ImageOff,
      color: "text-amber-400",
      count: data.metrics.fake_image_ratio.details.length,
      badge: `${Math.round(data.metrics.fake_image_ratio.ratio * 100)}%`,
      badgeColor: "bg-amber-500/15 text-amber-400 border-amber-500/20",
      content: <FakeImageGrid images={data.metrics.fake_image_ratio.details} />,
    },
    {
      label: "Review Uy tín",
      icon: CheckCircle2,
      color: "text-emerald-400",
      count: data.sentiment_breakdown.positive.reviews.length,
      badge: null,
      badgeColor: "",
      content: <PositiveReviews reviews={data.sentiment_breakdown.positive.reviews} />,
    },
  ];

  return (
    <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 overflow-hidden backdrop-blur-sm">
      <div className="flex border-b border-slate-700/50 overflow-x-auto">
        {tabs.map((t, i) => (
          <button
            key={i}
            onClick={() => setTab(i)}
            className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors ${
              tab === i
                ? "text-white border-b-2 border-cyan-400 bg-slate-700/30"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <t.icon size={14} className={tab === i ? t.color : ""} />
            {t.label}
            <span className="text-xs bg-slate-700 text-slate-400 px-1.5 py-0.5 rounded-md">{t.count}</span>
            {t.badge && (
              <span className={`text-xs px-1.5 py-0.5 rounded-md border ${t.badgeColor}`}>{t.badge} spam</span>
            )}
          </button>
        ))}
      </div>
      <div className="p-6">{tabs[tab].content}</div>
    </div>
  );
}

// ─── HEADER ───────────────────────────────────────────────────────────────────
function Header({ productName, onSearch }) {
  const [input, setInput] = useState("");
  const [focused, setFocused] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) { onSearch(input.trim()); setInput(""); }
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
            <ShieldCheck size={16} className="text-white" />
          </div>
          <span className="text-white font-black tracking-tight text-lg hidden sm:block">
            Revi<span className="text-cyan-400">Trust</span>
          </span>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSubmit} className="flex-1 max-w-2xl mx-auto">
          <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 transition-all ${
            focused ? "border-cyan-500/50 bg-slate-800" : "border-slate-700/60 bg-slate-800/40"
          }`}>
            <Search size={15} className={focused ? "text-cyan-400" : "text-slate-500"} />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Dán link Tiki, Shopee, AliExpress... rồi Enter"
              className="flex-1 bg-transparent text-slate-200 text-sm placeholder-slate-600 outline-none min-w-0"
            />
            {input && (
              <button type="submit" className="shrink-0 px-3 py-1 rounded-lg bg-cyan-500 text-white text-xs font-semibold hover:bg-cyan-400 transition-colors">
                Phân tích
              </button>
            )}
          </div>
        </form>

        {/* Product name */}
        {productName && (
          <div className="hidden lg:flex items-center gap-1.5 shrink-0 max-w-xs">
            <ExternalLink size={12} className="text-slate-500 shrink-0" />
            <span className="text-slate-400 text-xs truncate">{productName}</span>
          </div>
        )}
      </div>
    </header>
  );
}

// ─── EMPTY STATE ─────────────────────────────────────────────────────────────
function EmptyState({ onSearch }) {
  const [input, setInput] = useState("");
  const examples = [
    "https://tiki.vn/tai-nghe-bluetooth-p123456789.html",
    "https://shopee.vn/product/123456/789012",
  ];
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-6">
      {/* bg decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full bg-cyan-500/5 blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-[300px] h-[300px] rounded-full bg-blue-500/5 blur-3xl" />
      </div>

      <div className="relative z-10 text-center max-w-lg">
        <div className="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 items-center justify-center mb-6 shadow-lg shadow-cyan-500/20">
          <ShieldCheck size={28} className="text-white" />
        </div>
        <h1 className="text-4xl font-black text-white mb-3">
          Revi<span className="text-cyan-400">Trust</span>
        </h1>
        <p className="text-slate-400 mb-8 leading-relaxed">
          Hệ thống AI phân tích độ tin cậy của review sản phẩm thương mại điện tử. Phát hiện spam, seeding và ảnh giả mạo trong vài giây.
        </p>

        <form onSubmit={(e) => { e.preventDefault(); if (input.trim()) onSearch(input.trim()); }}
          className="flex gap-2 mb-4"
        >
          <div className="flex-1 flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 focus-within:border-cyan-500/60 transition-colors">
            <Search size={16} className="text-slate-500" />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Dán link sản phẩm vào đây..."
              className="flex-1 bg-transparent text-slate-200 text-sm placeholder-slate-600 outline-none"
            />
          </div>
          <button type="submit" className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-bold hover:from-cyan-400 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/20">
            Phân tích
          </button>
        </form>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs text-slate-600 mb-1">Thử với ví dụ:</p>
          {examples.map((ex) => (
            <button key={ex} onClick={() => onSearch(ex)}
              className="flex items-center gap-2 text-xs text-slate-500 hover:text-cyan-400 transition-colors text-left group"
            >
              <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
              <span className="truncate">{ex}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN DASHBOARD ────────────────────────────────────────────────────────────
function Dashboard({ data }) {
  const { metrics, sentiment_breakdown, aspect_statistics, product_name } = data;
  const risk = getRiskConfig(metrics.risk_label);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Product title + risk badge */}
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Sản phẩm đang phân tích</p>
          <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug">{product_name}</h1>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${risk.bg} border ${risk.border} shrink-0`}>
          <risk.Icon size={16} className={risk.text} />
          <span className={`text-sm font-bold ${risk.text} tracking-wider`}>{risk.label}</span>
        </div>
      </div>

      {/* ── Section 1: Overview ── */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 size={16} className="text-cyan-400" />
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Tổng quan</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <TrustScoreCard score={metrics.machine_learning_trust_score} riskLabel={metrics.risk_label} />
          <div className="sm:col-span-2 xl:col-span-1">
            <AISummaryCard summary={metrics.llm_summary} reasoning={metrics.llm_reasoning} />
          </div>
          <div className="sm:col-span-2 xl:col-span-1 grid grid-cols-2 gap-4">
            <MetricCard
              icon={Star} label="Đánh giá TB" value={metrics.avg_rating.toFixed(2)}
              sub="/ 5.0 sao" accent="#f59e0b" color="text-amber-400"
            />
            <MetricCard
              icon={MessageSquareWarning} label="Spam Review"
              value={`${Math.round(metrics.spam_review_ratio.ratio * 100)}%`}
              sub={`${metrics.spam_review_ratio.details.length} review nghi ngờ`}
              accent="#ef4444" color="text-red-400"
            />
            <MetricCard
              icon={ImageOff} label="Ảnh Giả mạo"
              value={`${Math.round(metrics.fake_image_ratio.ratio * 100)}%`}
              sub={`${metrics.fake_image_ratio.details.length} ảnh phát hiện`}
              accent="#f97316" color="text-orange-400"
            />
            <MetricCard
              icon={CheckCircle2} label="Review + Ảnh thật"
              value={`${Math.round(metrics.pos_img_ratio * 100)}%`}
              sub="review tốt có ảnh xác thực"
              accent="#22d3a8" color="text-emerald-400"
            />
          </div>
        </div>
      </section>

      {/* ── Section 2: Charts ── */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 size={16} className="text-cyan-400" />
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Trực quan hóa dữ liệu</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <RatingChart distribution={metrics.rating_distribution} />
          <SentimentChart sentiment={sentiment_breakdown} />
          <AspectRadarChart aspects={aspect_statistics} />
        </div>
      </section>

      {/* ── Section 3: Details ── */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Info size={16} className="text-cyan-400" />
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Phân tích chi tiết</h2>
        </div>
        <DetailSection data={data} />
      </section>

      <footer className="text-center text-xs text-slate-700 pb-4">
        Powered by ReviTrust AI Engine · Kết quả phân tích chỉ mang tính tham khảo
      </footer>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [state, setState] = useState("idle"); // idle | loading | success | error
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [currentUrl, setCurrentUrl] = useState("");

  // Check URL params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlParam = params.get("url");
    if (urlParam) analyze(urlParam);
  }, []);

  async function analyze(productUrl) {
    setCurrentUrl(productUrl);
    setState("loading");
    setError("");
    try {
      const result = await fetchAnalysis(productUrl);
      setData(result);
      setState("success");
    } catch (err) {
      setError(err.message || "Đã có lỗi xảy ra. Vui lòng thử lại.");
      setState("error");
    }
  }

  if (state === "loading") return (
    <div className="min-h-screen bg-slate-950" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;900&display=swap');`}</style>
      <LoadingScreen url={currentUrl} />
    </div>
  );

  if (state === "error") return (
    <div className="min-h-screen bg-slate-950" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;900&display=swap');`}</style>
      <Header productName={null} onSearch={analyze} />
      <ErrorScreen message={error} onRetry={() => setState("idle")} />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,700;0,900;1,400&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #0f172a; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 99px; }
      `}</style>

      <Header productName={data?.product_name} onSearch={analyze} />

      {state === "idle" && !data && <EmptyState onSearch={analyze} />}
      {state === "success" && data && <Dashboard data={data} />}
    </div>
  );
}
