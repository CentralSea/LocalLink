import React, { useState, useRef } from "react";
import { View, Text, TextInput, Pressable, Modal, Animated, PanResponder, ScrollView, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useApp, AREAS, fmt, stL, FLOW, FLOWL, toast } from "./store";
import { C, s, Screen, Card, Btn, Pill, Meta, Safety } from "./ui";
import { ProofList, ProofSubmit } from "./Proof";

const ask = (t, b, f) => Alert.alert(t, b, [{ text: "Quay lại", style: "cancel" }, { text: "Xác nhận", onPress: f }]);
const ReqCard = ({ q, onPress }) => (
  <Card onPress={onPress}>
    <View style={{ flexDirection: "row", gap: 8 }}><Pill t={stL(q.status)} st={q.status} /><Meta>{q.type}</Meta></View>
    <Text style={{ fontSize: 16, fontWeight: "700", color: C.navy, marginVertical: 4 }}>{q.title}</Text>
    <Meta>{q.area} · {q.date} · {q.head} người</Meta>
    <Text style={{ fontWeight: "800", color: C.navy }}>{fmt(q.reward)}<Text style={{ fontWeight: "400" }}>/{q.unit}</Text></Text>
  </Card>
);

export function Login() {
  const { login } = useApp();
  const [u, setU] = useState(""), [p, setP] = useState(""), [e, setE] = useState("");
  return (
    <LinearGradient colors={["#10243A", "#17426F"]} style={{ flex: 1, padding: 28, justifyContent: "center" }}>
      <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: C.blue, marginBottom: 22 }} />
      <Text style={{ color: "#fff", fontSize: 34, fontWeight: "800" }}>LocalLink</Text>
      <Text style={{ color: "#9DB4CF", marginTop: 8, marginBottom: 26 }}>Kết nối việc làm thời vụ ngay tại khu vực của bạn. Bản DEMO.</Text>
      <Text style={{ color: "#C7D7EA", fontWeight: "600", marginBottom: 5 }}>Tên đăng nhập</Text>
      <TextInput value={u} onChangeText={setU} autoCapitalize="characters" style={[s.input, { backgroundColor: "#1B3552", borderColor: "#2A4766", color: "#fff" }]} />
      <Text style={{ color: "#C7D7EA", fontWeight: "600", marginTop: 12, marginBottom: 5 }}>Mật khẩu</Text>
      <TextInput value={p} onChangeText={setP} secureTextEntry style={[s.input, { backgroundColor: "#1B3552", borderColor: "#2A4766", color: "#fff" }]} />
      <Text style={[s.err, { marginTop: 6 }]}>{e}</Text>
      <Btn t="Đăng nhập" onPress={() => { if (!login(u, p)) setE("Sai tên đăng nhập hoặc mật khẩu. Kiểm tra lại rồi thử lại."); }} />
      <Text style={{ color: "#9DB4CF", fontSize: 12, marginTop: 16 }}>Tài khoản demo: ADMIN, USER, MANAGER – mật khẩu 123456</Text>
    </LinearGradient>
  );
}

export function Home({ navigation }) {
  const { S, U } = useApp(), r = S.reqs, c = (x) => r.filter((q) => q.status === x).length;
  return (
    <Screen title={"Xin chào, " + U.name}>
      <Safety />
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 12 }}>
        {[["Tổng", r.length], ["Chờ nhận", c("Published")], ["Hoàn tất", c("Completed")]].map(([l, n]) => (
          <View key={l} style={{ flex: 1, backgroundColor: C.navy, borderRadius: 16, padding: 12 }}><Text style={{ color: "#fff", fontSize: 26, fontWeight: "800" }}>{n}</Text><Text style={{ color: "#9DB4CF", fontSize: 12 }}>{l}</Text></View>
        ))}
      </View>
      {r.map((q) => <ReqCard key={q.id} q={q} onPress={() => navigation.navigate("Detail", { id: q.id })} />)}
    </Screen>
  );
}

export function Detail({ route }) {
  const { S, confirm, dispute, rate } = useApp(), q = S.reqs.find((x) => x.id === route.params.id);
  const [st, setSt] = useState(0);
  if (!q) return <Screen><Meta>Yêu cầu đã bị ẩn.</Meta></Screen>;
  const i = FLOW.indexOf(q.status);
  return (
    <Screen>
      <Card>
        <Pill t={stL(q.status)} st={q.status} />
        <Text style={{ marginVertical: 10, color: C.navy }}>{q.desc}</Text>
        <Meta>{q.area} · {q.date} · {q.head} người</Meta>
        <Text style={{ fontWeight: "800" }}>{fmt(q.reward)}/{q.unit}</Text>
        <Meta>{q.helper ? "Người nhận: " + q.helper : "Chưa có helper nhận"}</Meta>
        {q.proof?.length ? (<><Text style={s.lab}>Minh chứng từ helper</Text><ProofList files={q.proof} /></>) : null}
        {q.status === "Awaiting confirmation" && (<>
          <Btn kind="grn" t="Xác nhận hoàn thành" onPress={() => ask("Xác nhận hoàn thành?", "Thanh toán chỉ là mock.", () => { confirm(q.id); toast("Đã xác nhận hoàn thành"); })} />
          <Btn kind="red" t="Mở khiếu nại" onPress={() => ask("Mở khiếu nại?", "Admin sẽ xem xét case này.", () => { dispute(q.id); toast("Đã mở khiếu nại"); })} />
        </>)}
        {q.status === "Completed" && !q.rated && (<>
          <View style={{ flexDirection: "row" }}>{[1, 2, 3, 4, 5].map((n) => <Pressable key={n} onPress={() => setSt(n)}><Text style={{ fontSize: 32, color: n <= st ? "#E8A317" : C.line }}>★</Text></Pressable>)}</View>
          <Btn t="Gửi đánh giá" onPress={() => { if (!st) return toast("Chọn số sao trước"); rate(q.id, st); toast("Đã gửi đánh giá"); }} />
        </>)}
        {q.rated ? <Meta>Đã đánh giá {q.rated}/5 · thanh toán mock {fmt(q.reward * q.head)} (DEMO)</Meta> : null}
      </Card>
      <Card>
        <Text style={{ fontWeight: "700", fontSize: 16, color: C.navy, marginBottom: 8 }}>Tiến độ</Text>
        {FLOWL.map((l, k) => <Text key={l} style={{ opacity: k > i ? 0.35 : 1, marginVertical: 3, color: C.navy }}>{k <= i ? "●" : "○"}  {l}</Text>)}
        {q.log.map((l, k) => <Meta key={k}>{l[0]}: {l[1]}</Meta>)}
      </Card>
    </Screen>
  );
}

const F = ({ label, err, ...p }) => (<><Text style={s.lab}>{label}</Text><TextInput style={s.input} {...p} /><Text style={s.err}>{err}</Text></>);
export function NewReq({ navigation }) {
  const { addReq } = useApp();
  const [step, setStep] = useState(1), [E, setE] = useState({});
  const [d, setD] = useState({ type: "Việc thời vụ", title: "", desc: "", area: AREAS[2], date: "", s: "07:00", e: "15:00", head: "1", reward: "", unit: "ca" });
  const set = (k) => (v) => setD((o) => ({ ...o, [k]: v }));
  const b = (+d.head || 0) * (+d.reward || 0), fee = Math.round(b * 0.1);
  const ok = () => {
    const e = {}, today = new Date().toISOString().slice(0, 10);
    if (step === 2) {
      if (d.title.length < 8 || d.title.length > 80) e.title = "Tiêu đề cần 8–80 ký tự";
      if (d.desc.length < 20 || d.desc.length > 1000) e.desc = "Mô tả cần 20–1.000 ký tự";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) || d.date < today) e.date = "Nhập ngày YYYY-MM-DD từ hôm nay";
      if (!(+d.head >= 1 && +d.head <= 50)) e.head = "Số lao động từ 1 đến 50";
      if (d.e <= d.s) e.e = "Giờ kết thúc phải sau giờ bắt đầu";
    }
    if (step === 3 && !(+d.reward >= 50000 && +d.reward <= 20000000)) e.reward = "Thù lao từ 50.000đ đến 20.000.000đ";
    setE(e); return !Object.keys(e).length;
  };
  const next = () => {
    if (!ok()) return;
    if (step < 3) return setStep(step + 1);
    addReq({ ...d, head: d.type === "Việc thời vụ" ? +d.head : 1, reward: +d.reward });
    toast("Đã đăng yêu cầu"); setD({ ...d, title: "", desc: "", reward: "" }); setStep(1); navigation.navigate("home");
  };
  const Chips = ({ list, v, on }) => <ScrollView horizontal showsHorizontalScrollIndicator={false}>{list.map((x) => <Pressable key={x} onPress={() => on(x)} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, marginRight: 8, backgroundColor: v === x ? C.blue : "#fff", borderWidth: 1, borderColor: v === x ? C.blue : C.line }}><Text style={{ color: v === x ? "#fff" : C.navy }}>{x}</Text></Pressable>)}</ScrollView>;
  return (
    <Screen title="Đăng việc mới">
      <View style={{ flexDirection: "row", gap: 6, marginBottom: 10 }}>{[1, 2, 3].map((n) => <View key={n} style={{ flex: 1, height: 5, borderRadius: 9, backgroundColor: n <= step ? C.blue : C.line }} />)}</View>
      {step === 1 && (<><Text style={s.lab}>Loại dịch vụ</Text><Chips list={["Việc thời vụ", "Hỗ trợ địa phương"]} v={d.type} on={set("type")} /><Meta>Hỗ trợ địa phương chỉ gồm việc thường, không khẩn cấp.</Meta></>)}
      {step === 2 && (<>
        <F label="Tiêu đề" value={d.title} onChangeText={set("title")} err={E.title} />
        <F label="Mô tả" value={d.desc} onChangeText={set("desc")} multiline err={E.desc} />
        <Text style={s.lab}>Khu vực</Text><Chips list={AREAS} v={d.area} on={set("area")} />
        <F label="Ngày (YYYY-MM-DD)" value={d.date} onChangeText={set("date")} err={E.date} />
        <F label="Số lao động" value={d.head} onChangeText={set("head")} keyboardType="numeric" err={E.head} />
        <F label="Bắt đầu (HH:MM)" value={d.s} onChangeText={set("s")} err="" />
        <F label="Kết thúc (HH:MM)" value={d.e} onChangeText={set("e")} err={E.e} />
      </>)}
      {step === 3 && (<>
        <F label="Thù lao mỗi người (VND)" value={d.reward} onChangeText={set("reward")} keyboardType="numeric" err={E.reward} />
        <Text style={s.lab}>Đơn vị</Text><Chips list={["giờ", "ca", "ngày", "việc"]} v={d.unit} on={set("unit")} />
        <View style={{ backgroundColor: C.sky, borderRadius: 14, padding: 12, marginTop: 14 }}>
          <Meta>Ngân sách: {fmt(b)}</Meta><Meta>Phí nền tảng 10% (giả định): {fmt(fee)}</Meta><Text style={{ fontWeight: "800" }}>Tổng dự kiến: {fmt(b + fee)}</Text>
        </View>
      </>)}
      <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
        {step > 1 && <View style={{ flex: 1 }}><Btn kind="sec" t="Quay lại" onPress={() => setStep(step - 1)} /></View>}
        <View style={{ flex: 1 }}><Btn t={step === 3 ? "Đăng yêu cầu" : "Tiếp tục"} onPress={next} /></View>
      </View>
    </Screen>
  );
}

function Slide({ onDone }) {
  const x = useRef(new Animated.Value(0)).current, max = useRef(0), cb = useRef(onDone);
  cb.current = onDone;
  const pr = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, g) => x.setValue(Math.min(Math.max(0, g.dx), max.current)),
    onPanResponderRelease: (_, g) => { if (g.dx >= max.current * 0.85) cb.current(); Animated.spring(x, { toValue: 0, useNativeDriver: true }).start(); },
  })).current;
  return (
    <View onLayout={(e) => (max.current = e.nativeEvent.layout.width - 54)} style={{ height: 54, borderRadius: 99, backgroundColor: C.sky, marginTop: 16, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ color: C.blue, fontWeight: "600" }}>Trượt để nhận việc</Text>
      <Animated.View {...pr.panHandlers} style={{ position: "absolute", left: 4, top: 4, width: 46, height: 46, borderRadius: 23, backgroundColor: C.blue, alignItems: "center", justifyContent: "center", transform: [{ translateX: x }] }}><Text style={{ color: "#fff", fontSize: 24 }}>›</Text></Animated.View>
    </View>
  );
}
export function Jobs() {
  const { S, accept } = useApp(), [k, setK] = useState(""), [f, setF] = useState("Tất cả"), [sel, setSel] = useState(null);
  const r = S.reqs.filter((x) => x.status === "Published" && (f === "Tất cả" || x.type === f || x.area === f) && x.title.toLowerCase().includes(k.toLowerCase()));
  return (
    <Screen title="Tìm việc">
      <TextInput placeholder="Tìm theo từ khóa" value={k} onChangeText={setK} style={[s.input, { marginBottom: 10 }]} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        {["Tất cả", "Việc thời vụ", "Hỗ trợ địa phương", ...AREAS].map((x) => <Pressable key={x} onPress={() => setF(x)} style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, marginRight: 8, backgroundColor: f === x ? C.blue : "#fff", borderWidth: 1, borderColor: f === x ? C.blue : C.line }}><Text style={{ color: f === x ? "#fff" : C.navy }}>{x}</Text></Pressable>)}
      </ScrollView>
      {r.length ? r.map((q) => <ReqCard key={q.id} q={q} onPress={() => setSel(q)} />) : <Meta>Không có việc khớp bộ lọc. Hãy chọn nhóm khác.</Meta>}
      <Modal visible={!!sel} transparent animationType="slide" onRequestClose={() => setSel(null)}>
        <Pressable style={{ flex: 1, backgroundColor: "#0006" }} onPress={() => setSel(null)} />
        {sel && (
          <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 22, paddingBottom: 40 }}>
            <Pill t={sel.type} />
            <Text style={{ fontSize: 21, fontWeight: "800", color: C.navy, marginVertical: 8 }}>{sel.title}</Text>
            <Text style={{ color: C.navy }}>{sel.desc}</Text>
            <Meta>{sel.area} · {sel.date} · {sel.head} người</Meta>
            <Text style={{ fontSize: 20, fontWeight: "800" }}>{fmt(sel.reward)}/{sel.unit}</Text>
            <Meta>Địa chỉ đầy đủ chỉ hiện sau khi nhận việc.</Meta>
            <Slide onDone={() => { if (accept(sel.id)) toast("Đã nhận việc"); else toast("Việc này đã có người nhận"); setSel(null); }} />
          </View>
        )}
      </Modal>
    </Screen>
  );
}

export function Mine() {
  const { S, advance } = useApp(), L = S.reqs.filter((q) => S.mine.includes(q.id));
  const nx = { Accepted: ["In progress", "Bắt đầu làm"] };
  return (
    <Screen title="Việc của tôi">
      {L.length ? L.map((q) => (<View key={q.id}><ReqCard q={q} />{nx[q.status] && <Btn t={nx[q.status][1]} onPress={() => { advance(q.id, nx[q.status][0], nx[q.status][1]); toast("Đã cập nhật: " + stL(nx[q.status][0])); }} />}{q.status === "In progress" && <ProofSubmit onSubmit={(files) => { advance(q.id, "Awaiting confirmation", "Báo đã xong (kèm minh chứng)", files); toast("Đã gửi minh chứng"); }} />}</View>)) : <Meta>Bạn chưa nhận việc nào. Mở tab Tìm việc để bắt đầu.</Meta>}
    </Screen>
  );
}
export const Bell = () => { const { S } = useApp(); return <Screen title="Thông báo">{S.notif.map((n, i) => <Card key={i}><Text style={{ color: C.navy }}>{n}</Text></Card>)}</Screen>; };

export function Adm() {
  const { S, hide } = useApp(), r = S.reqs;
  return (
    <Screen title="Quản trị">
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 12 }}>
        {[["Yêu cầu", r.length], ["Khiếu nại", S.disputes.length], ["Hoàn tất", r.filter((q) => q.status === "Completed").length]].map(([l, n]) => <View key={l} style={{ flex: 1, backgroundColor: C.navy, borderRadius: 16, padding: 12 }}><Text style={{ color: "#fff", fontSize: 26, fontWeight: "800" }}>{n}</Text><Text style={{ color: "#9DB4CF", fontSize: 12 }}>{l}</Text></View>)}
      </View>
      <Card>
        <Text style={{ fontWeight: "700", color: C.navy }}>Theo trạng thái</Text>
        <View style={{ flexDirection: "row", alignItems: "flex-end", height: 100, gap: 8, marginTop: 10 }}>
          {[...FLOW, "Disputed"].map((x) => <View key={x} style={{ flex: 1, height: 10 + r.filter((q) => q.status === x).length * 24, backgroundColor: C.blue, borderTopLeftRadius: 6, borderTopRightRadius: 6 }} />)}
        </View>
      </Card>
      {r.map((q) => (<Card key={q.id} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><View style={{ flex: 1 }}><Text style={{ fontWeight: "700", color: C.navy }}>{q.title}</Text><Pill t={stL(q.status)} st={q.status} /></View><Pressable onPress={() => ask("Ẩn yêu cầu này?", "Yêu cầu sẽ biến mất khỏi danh sách.", () => { hide(q.id); toast("Đã ẩn yêu cầu"); })}><Text style={{ color: C.blue, fontWeight: "700" }}>Ẩn</Text></Pressable></Card>))}
      <Card><Text style={{ fontWeight: "700", color: C.navy }}>Nhật ký</Text>{S.logs.slice(0, 6).map((l, i) => <Meta key={i}>• {l}</Meta>)}</Card>
    </Screen>
  );
}
export function Disp() {
  const { S, closeDispute } = useApp();
  return (
    <Screen title="Khiếu nại">
      {S.disputes.length ? S.disputes.map((d, i) => (<Card key={i}><Text style={{ fontWeight: "700", color: C.navy }}>{(S.reqs.find((q) => q.id === d.id) || {}).title || "Yêu cầu đã ẩn"}</Text><Meta>{d.reason}</Meta><ProofList files={S.reqs.find((q) => q.id === d.id)?.proof || []} /><Pill t={d.st} st={d.st === "Đã đóng" ? "Completed" : "Published"} />{d.st !== "Đã đóng" && <Btn kind="sec" t="Đóng case" onPress={() => { closeDispute(i); toast("Đã đóng case"); }} />}</Card>)) : <Meta>Không có khiếu nại nào.</Meta>}
    </Screen>
  );
}
export function Me() {
  const { U, switchRole, reset, logout } = useApp();
  return (
    <Screen title="Cá nhân">
      <Card>
        <Text style={{ fontSize: 18, fontWeight: "800", color: C.navy }}>{U.name}</Text><Meta>Vai trò hiện tại: {U.role} (DEMO)</Meta>
        {U.roles.length > 1 && <Btn kind="sec" t={"Chuyển sang " + U.roles.find((x) => x !== U.role)} onPress={switchRole} />}
        <Btn kind="sec" t="Reset dữ liệu mẫu" onPress={() => ask("Khôi phục dữ liệu mẫu?", "Mọi thay đổi trong bản demo sẽ mất.", () => { reset(); toast("Đã reset seed data"); })} />
        <Btn kind="red" t="Đăng xuất" onPress={logout} />
      </Card>
      <Safety />
    </Screen>
  );
}
