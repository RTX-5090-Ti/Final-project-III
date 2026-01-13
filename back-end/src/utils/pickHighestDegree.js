// Chuẩn hoá chuỗi để so rank (lowercase + bỏ dấu)
function norm(s) {
  return (s || "")
    .toString()
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

const RANK = {
  // VN
  thcs: 1,
  "trung hoc co so": 1,
  "cao dang": 2,
  "cu nhan": 3,
  "ky su": 4,
  "ki su": 4,
  "thac si": 5,
  "tien si": 6,
  "hau tien si": 7,
  "giao su": 8,

  // EN (seed có thể có)
  middle_school: 1,
  college: 2,
  bachelor: 3,
  engineer: 4,
  master: 5,
  doctorate: 6,
  phd: 6,
  postdoctorate: 7,
  professor: 8,
};

// Lấy học vấn cao nhất trong degrees[]
export function pickHighestDegree(degrees) {
  if (!Array.isArray(degrees) || degrees.length === 0) return null;

  let best = null;
  let bestRank = -1;

  for (const d of degrees) {
    const key = norm(d.type).replace(/\s+/g, " ");
    const r = RANK[key] ?? 0;

    if (r > bestRank) {
      best = d;
      bestRank = r;
      continue;
    }

    // Nếu rank bằng nhau thì ưu tiên đã tốt nghiệp + năm lớn hơn
    if (r === bestRank && best) {
      const g1 = !!d.isGraduated;
      const g2 = !!best.isGraduated;
      if (g1 && !g2) best = d;

      const y1 = Number(d.year || 0);
      const y2 = Number(best.year || 0);
      if (y1 > y2) best = d;
    }
  }

  return best || null;
}
