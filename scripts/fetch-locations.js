// Chạy: node scripts/fetch-locations.js
// Tải Tỉnh/Thành và Phường/Xã (API v2, sau sáp nhập 07/2025) thành file JSON tĩnh.
const fs = require("fs/promises");
const path = require("path");

const BASE = "https://provinces.open-api.vn/api/v2";
const OUT = path.join(__dirname, "..", "src", "assets", "data");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Sắp xếp theo tên, bỏ tiền tố "Tỉnh", "Thành phố", "Phường", "Xã"...
const sortKey = (s) => s.replace(/^(Thành phố|Tỉnh|Phường|Xã|Đặc khu)\s+/i, "");
const byName = (a, b) => sortKey(a.name).localeCompare(sortKey(b.name), "vi");

async function get(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } catch (err) {
      if (i === retries - 1) throw new Error(`${url}: ${err.message}`);
      await sleep(800 * (i + 1));
    }
  }
}

(async () => {
  await fs.mkdir(path.join(OUT, "wards"), { recursive: true });

  const provinces = (await get(`${BASE}/p/`))
    .map((p) => ({ code: p.code, name: p.name }))
    .sort(byName);
  await fs.writeFile(
    path.join(OUT, "provinces.json"),
    JSON.stringify(provinces),
  );
  console.log(`Tỉnh/Thành: ${provinces.length}`);

  let total = 0;
  for (const p of provinces) {
    const detail = await get(`${BASE}/p/${p.code}?depth=2`);
    const wards = (detail.wards || [])
      .map((w) => ({ code: w.code, name: w.name }))
      .sort(byName);
    await fs.writeFile(
      path.join(OUT, "wards", `${p.code}.json`),
      JSON.stringify(wards),
    );
    total += wards.length;
    console.log(`  ${p.name}: ${wards.length}`);
    await sleep(300); // giãn cách để không dồn dập lên API công cộng
  }
  console.log(`Tổng: ${total} phường/xã`);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
