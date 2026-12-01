// =========================================================================
// 🌐 The Insights Solution (TIS V2) - Static-JSON-First API & Card Engine
// =========================================================================

const DATA_CACHE = {};

const TAB_TO_JSON = {
  "SITE_Config": "data/SITE_Config.json",
  "About": "data/About.json",
  "Projects": "data/Projects.json",
  "F_Hacks": "data/F_Hacks.json",
  "F_Videos": "data/F_Videos.json",
  "F_Article": "data/F_Article.json",
  "C_EFBM": "data/C_EFBM.json",
  "C_DAE": "data/C_DAE.json",
  "C_PBI": "data/C_PBI.json",
  "C_SQL": "data/C_SQL.json",
  "Reviews": "data/Reviews.json",
  "Q&A": "data/QNA.json",
  "QNA": "data/QNA.json",
  "Ads": "data/Ads.json"
};

// Universal Media Resolver (Strictly Media_Files)
function resolveMedia(folder, filename) {
  if (!filename || filename === "" || filename === "null" || filename === "undefined") {
    return "Media_Files/branding/logo1.jpg";
  }
  const cleanName = String(filename).trim();
  if (cleanName.startsWith("http://") || cleanName.startsWith("https://") || cleanName.startsWith("data:")) {
    return cleanName;
  }
  if (cleanName.startsWith("Media_Files/")) return cleanName;
  if (cleanName.startsWith("media_folder/")) return cleanName.replace("media_folder/", "Media_Files/");
  if (cleanName.includes("/")) return "Media_Files/" + cleanName;
  return "Media_Files/" + folder + "/" + cleanName;
}

// Fast Static-JSON Fetcher (<100ms via GitHub Pages CDN)
async function fetchTabData(tabName, forceRefresh = false) {
  if (!forceRefresh && DATA_CACHE[tabName]) {
    return DATA_CACHE[tabName];
  }
  const jsonPath = TAB_TO_JSON[tabName] || `data/${tabName}.json`;
  try {
    const res = await fetch(jsonPath + (forceRefresh ? `?t=${Date.now()}` : ""));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    DATA_CACHE[tabName] = Array.isArray(data) ? data : (data.data || []);
    return DATA_CACHE[tabName];
  } catch (err) {
    console.warn(`Failed to load ${jsonPath}:`, err);
    return [];
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatMMK(val) {
  const num = Number(String(val || "").replace(/,/g, ""));
  if (!num || isNaN(num)) return "";
  return num.toLocaleString("en-US") + " MMK";
}

// Store item lookup map for Detail Modal
window.TIS_ITEM_REGISTRY = window.TIS_ITEM_REGISTRY || {};

// Executive Dark-Mode Card Builder
function createUniversalCardHtml(item, folder, tabName = "") {
  const rawId = item.ID || item.Course_ID || item.Review_ID || item.Article_ID || item.Project_ID || item.Hack_No || item.Video_ID || item.Ad_ID || Math.random().toString(36).substring(2, 8);
  const id = String(rawId).trim();
  const regKey = `${tabName}__${id}`;
  window.TIS_ITEM_REGISTRY[regKey] = { item, folder, tabName };

  const title = item.Title || item.Headline || item.Question || item.Student_Name || "The Insights Solution";
  let badge = "";
  if (item.Rating_Stars) {
    badge = "⭐".repeat(Math.min(5, parseInt(item.Rating_Stars, 10) || 5));
  } else {
    badge = item.Batch_No || item.Category || item.Tech_Stack || item.Topic || item.Course_Taken || "TIS";
  }

  let summary = "";
  if (item.Role_Company && item.Course_Taken) {
    summary = `${item.Role_Company} • ${item.Course_Taken}`;
  } else {
    summary = item.Subtitle || item.Summary || item.Description || item.Problem_Statement || item.Role_Company || "";
  }

  const fullContent = item.Review_Text || item.Answer_MD || item.Content_Markdown || item.Detailed_MD || item.Solution_Steps_MD || item.Syllabus_Outline_MD || "";
  const rawImg = item.Photo_Name || item.Image_Name || item.Thumbnail_URL || "";
  const imgSrc = resolveMedia(folder, rawImg);
  const hasMedia = rawImg && rawImg !== "progress.jpg" && rawImg !== "progress.webp";

  const promoFee = formatMMK(item.Promo_Fee_MMK);
  const regFee = formatMMK(item.Regular_Fee_MMK);

  const localLikesKey = `tis_like_${regKey}`;
  const isLiked = localStorage.getItem(localLikesKey) === "1";
  const baseLikes = parseInt(String(item.Likes || item.Likes_Count || 0).replace(/,/g, ""), 10) || 0;
  const displayLikes = baseLikes + (isLiked ? 1 : 0);

  const actionUrl = item.Live_Demo_URL || item.Form_Link || item.Download_File_URL || item.CTA_Link || "viber://chat?number=%2B959425320949";
  const actionText = item.Action_Text || item.Button_Text || "အသေးစိတ်ကြည့်ရန်";

  return `
    <article class="kpi-card overflow-hidden flex flex-col justify-between group">
      <div>
        ${hasMedia ? `
          <div class="relative w-full aspect-video bg-[#0B1220] border-b border-slate-800/80 overflow-hidden cursor-pointer" onclick="openDetailModal('${escapeHtml(regKey)}')">
            <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(title)}" loading="lazy"
                 onerror="this.src='Media_Files/branding/logo1.jpg'"
                 class="w-full h-full object-contain group-hover:scale-[1.02] transition duration-300" />
            <span class="absolute top-3 left-3 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#0B1220]/85 border border-[#38BDF8]/30 text-[#38BDF8] backdrop-blur-sm">
              ${escapeHtml(badge)}
            </span>
          </div>
        ` : `
          <div class="px-5 pt-5 flex items-center justify-between gap-2">
            <span class="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#2F80ED]/15 border border-[#38BDF8]/25 text-[#38BDF8]">
              ${escapeHtml(badge)}
            </span>
            ${item.Duration ? `<span class="text-[11px] text-slate-400 tabular-nums">${escapeHtml(item.Duration)}</span>` : ""}
          </div>
        `}

        <div class="p-5">
          <h4 class="text-base font-bold text-[#F8FAFC] leading-snug mb-2 group-hover:text-[#38BDF8] transition cursor-pointer" onclick="openDetailModal('${escapeHtml(regKey)}')">
            ${escapeHtml(title)}
          </h4>
          ${summary ? `<p class="text-xs text-[#94A3B8] leading-relaxed line-clamp-3 mb-3">${escapeHtml(summary)}</p>` : ""}

          ${(promoFee || regFee) ? `
            <div class="flex items-baseline gap-2.5 pt-2 border-t border-slate-800/70 tabular-nums">
              ${promoFee ? `<span class="text-sm font-bold text-[#0D9488]">${escapeHtml(promoFee)}</span>` : ""}
              ${(regFee && regFee !== promoFee) ? `<span class="text-xs text-slate-500 line-through">${escapeHtml(regFee)}</span>` : ""}
            </div>
          ` : ""}
        </div>
      </div>

      <div class="px-5 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-slate-800/60">
        <div class="flex items-center gap-2">
          <button type="button" onclick="handleLike('${escapeHtml(regKey)}', this)"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${isLiked ? 'bg-[#2F80ED]/20 border-[#38BDF8]/50 text-[#38BDF8]' : 'bg-[#0B1220]/60 border-slate-800 text-slate-400 hover:text-white'}">
            <span>👍</span>
            <span class="tabular-nums like-count">${displayLikes.toLocaleString("en-US")}</span>
          </button>
          ${fullContent ? `
            <button type="button" onclick="openDetailModal('${escapeHtml(regKey)}')"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#0B1220]/60 border border-slate-800 text-slate-300 hover:border-[#38BDF8]/50 hover:text-white transition">
              <span>📄</span>
              <span>အသေးစိတ်</span>
            </button>
          ` : ""}
        </div>

        <a href="${escapeHtml(actionUrl)}" ${actionUrl.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}
           class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#2F80ED] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] text-white border border-[#38BDF8]/40 transition">
          <span>${escapeHtml(actionText)}</span>
          <span>➔</span>
        </a>
      </div>
    </article>
  `;
}

function handleLike(regKey, btn) {
  const localLikesKey = `tis_like_${regKey}`;
  const countEl = btn.querySelector(".like-count");
  let current = parseInt(String(countEl.textContent).replace(/,/g, ""), 10) || 0;
  const liked = localStorage.getItem(localLikesKey) === "1";

  if (liked) {
    localStorage.removeItem(localLikesKey);
    current = Math.max(0, current - 1);
    btn.className = "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition bg-[#0B1220]/60 border-slate-800 text-slate-400 hover:text-white";
  } else {
    localStorage.setItem(localLikesKey, "1");
    current += 1;
    btn.className = "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition bg-[#2F80ED]/20 border-[#38BDF8]/50 text-[#38BDF8]";
  }
  countEl.textContent = current.toLocaleString("en-US");
}

function openDetailModal(regKey) {
  const entry = window.TIS_ITEM_REGISTRY[regKey];
  if (!entry) return;
  const { item, folder } = entry;

  const modal = document.getElementById("detailModal");
  if (!modal) return;

  const title = item.Title || item.Headline || item.Question || item.Student_Name || "The Insights Solution";
  const badge = item.Batch_No || item.Category || item.Tech_Stack || item.Topic || (item.Rating_Stars ? "⭐".repeat(Math.min(5, parseInt(item.Rating_Stars, 10) || 5)) : "TIS");
  const subtitle = item.Subtitle || item.Summary || item.Problem_Statement || (item.Role_Company ? `${item.Role_Company} (${item.Course_Taken || ""})` : "");
  const bodyText = item.Syllabus_Outline_MD || item.Solution_Steps_MD || item.Detailed_MD || item.Content_Markdown || item.Review_Text || item.Answer_MD || "";
  const rawImg = item.Photo_Name || item.Image_Name || item.Thumbnail_URL || "";
  const hasMedia = rawImg && rawImg !== "progress.jpg" && rawImg !== "progress.webp";

  document.getElementById("detailModalBadge").textContent = badge;
  document.getElementById("detailModalTitle").textContent = title;
  document.getElementById("detailModalSubtitle").textContent = subtitle;
  document.getElementById("detailModalBody").textContent = bodyText || subtitle;

  const imgWrap = document.getElementById("detailModalImageWrap");
  const imgEl = document.getElementById("detailModalImage");
  if (hasMedia) {
    imgEl.src = resolveMedia(folder, rawImg);
    imgWrap.classList.remove("hidden");
  } else {
    imgWrap.classList.add("hidden");
  }

  const metaEl = document.getElementById("detailModalMeta");
  const metaParts = [];
  if (item.Duration) metaParts.push(`⏱️ ${item.Duration}`);
  if (item.Schedule) metaParts.push(`📅 ${item.Schedule}`);
  if (item.Promo_Fee_MMK) metaParts.push(`💳 Promo: ${formatMMK(item.Promo_Fee_MMK)}`);
  metaEl.textContent = metaParts.join("  •  ");

  const cta = document.getElementById("detailModalCta");
  const url = item.Live_Demo_URL || item.Form_Link || item.Download_File_URL || "viber://chat?number=%2B959425320949";
  cta.href = url;
  if (url.startsWith("http")) cta.setAttribute("target", "_blank");
  else cta.removeAttribute("target");
  cta.querySelector("span").textContent = item.Action_Text || item.Button_Text || "Viber ဖြင့် ဆက်သွယ်ရန်";

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.body.style.overflow = "hidden";
}

function closeDetailModal() {
  const modal = document.getElementById("detailModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  document.body.style.overflow = "";
}
