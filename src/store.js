import React, { createContext, useContext, useState } from "react";
import { ToastAndroid, Platform } from "react-native";
export const AREAS = ["TP.HCM – Quận 7", "Ngoại thành – Củ Chi", "Tây Nguyên – Buôn Ma Thuột"];
export const fmt = (n) => Number(n).toLocaleString("vi-VN") + "đ";
export const FLOW = ["Published", "Accepted", "In progress", "Awaiting confirmation", "Completed"];
export const FLOWL = ["Chờ helper", "Đã nhận", "Đang làm", "Chờ xác nhận", "Hoàn tất"];
const L = { Published: "Chờ helper", Accepted: "Đã nhận", "In progress": "Đang làm", "Awaiting confirmation": "Chờ xác nhận", Completed: "Hoàn tất", Disputed: "Khiếu nại" };
export const stL = (s) => L[s];
export const ACC = { ADMIN: { p: "123456", roles: ["Admin"] }, USER: { p: "123456", roles: ["Requester", "Helper"] }, MANAGER: { p: "123456", roles: ["Requester"] } };
const R = (id, type, title, area, date, head, reward, unit, status, desc, extra = {}) => ({ id, type, title, area, date, head, reward, unit, status, desc, log: [["Requester", "Đăng yêu cầu"]], ...extra });
const seed = () => ({
  reqs: [
    R(1, "Việc thời vụ", "Thu hoạch cà phê 1 ngày", AREAS[2], "2027-01-12", 3, 350000, "ca", "Published", "Hái cà phê chín tại vườn mẫu, có người hướng dẫn, nghỉ trưa 1 giờ."),
    R(2, "Việc thời vụ", "Bốc xếp nông sản sáng sớm", AREAS[1], "2027-01-14", 2, 60000, "giờ", "Published", "Bốc xếp rau củ lên xe tải tại điểm tập kết, làm 4 giờ."),
    R(3, "Hỗ trợ địa phương", "Mua hộ thực phẩm cho cụ già", AREAS[0], "2027-01-13", 1, 120000, "việc", "Published", "Đi chợ theo danh sách, giao tận cửa. Việc thường, không khẩn cấp."),
    R(4, "Việc thời vụ", "Phụ sản xuất đóng gói", AREAS[0], "2027-01-10", 5, 300000, "ngày", "Completed", "Đóng gói hàng thủ công.", { helper: "Lan" }),
    R(5, "Hỗ trợ địa phương", "Chở đồ đến bưu cục", AREAS[1], "2027-01-09", 1, 80000, "việc", "Disputed", "Chở 3 thùng hàng.", { helper: "Minh" }),
  ],
  notif: ["Chào mừng bạn đến bản DEMO"], disputes: [{ id: 5, reason: "Hàng giao trễ", st: "Đang xem xét" }], mine: [], logs: ["Seed data DEMO đã nạp"],
});
const Ctx = createContext();
export const useApp = () => useContext(Ctx);
export const toast = (m) => (Platform.OS === "android" ? ToastAndroid.show(m, ToastAndroid.SHORT) : null);
export function Provider({ children }) {
  const [S, set] = useState(seed());
  const [U, setU] = useState(null);
  const up = (fn) => set((s) => { const n = JSON.parse(JSON.stringify(s)); fn(n); return n; });
  const lg = (n, a) => n.logs.unshift(a + " · " + new Date().toLocaleTimeString("vi-VN"));
  const find = (n, id) => n.reqs.find((q) => q.id === id);
  const A = {
    login(name, pw) { const k = name.trim().toUpperCase(), a = ACC[k]; if (!a || a.p !== pw) return false; setU({ name: k, roles: a.roles, role: a.roles[0] }); up((n) => lg(n, "Đăng nhập: " + k)); return true; },
    logout: () => setU(null),
    switchRole: () => setU((u) => ({ ...u, role: u.roles.find((x) => x !== u.role) })),
    reset: () => set(seed()),
    addReq: (q) => up((n) => { n.reqs.unshift({ ...q, id: Date.now(), status: "Published", log: [["Requester", "Đăng yêu cầu"]] }); lg(n, "Đăng: " + q.title); }),
    accept: (id) => { let ok = true; up((n) => { const q = find(n, id); if (q.status !== "Published") { ok = false; return; } q.status = "Accepted"; q.helper = "Bạn"; q.log.push(["Helper", "Nhận việc"]); n.mine.push(id); lg(n, "Nhận việc: " + q.title); }); return ok; },
    advance: (id, s, t, proof) => up((n) => { const q = find(n, id); q.status = s; if (proof) q.proof = proof; q.log.push(["Helper", t]); lg(n, t + ": " + q.title); }),
    confirm: (id) => up((n) => { const q = find(n, id); q.status = "Completed"; q.log.push(["Requester", "Xác nhận hoàn thành"]); lg(n, "Xác nhận: " + q.title); }),
    dispute: (id) => up((n) => { const q = find(n, id); q.status = "Disputed"; q.log.push(["Requester", "Mở khiếu nại"]); n.disputes.push({ id, reason: "Chưa hài lòng kết quả", st: "Mới" }); lg(n, "Khiếu nại: " + q.title); }),
    rate: (id, r) => up((n) => { find(n, id).rated = r; }),
    hide: (id) => up((n) => { n.reqs = n.reqs.filter((q) => q.id !== id); lg(n, "Admin ẩn request"); }),
    closeDispute: (i) => up((n) => { n.disputes[i].st = "Đã đóng"; lg(n, "Admin đóng dispute"); }),
  };
  return <Ctx.Provider value={{ S, U, ...A }}>{children}</Ctx.Provider>;
}
