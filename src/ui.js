import React from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export const C = { navy: "#10243A", blue: "#1A73E8", sky: "#EAF3FF", bg: "#F4F7FB", line: "#DCE5F0", mut: "#5B6B7F", green: "#16856B", amber: "#B7791F", red: "#C2413A" };
export function Screen({ children, title }) {
  const ins = useSafeAreaInsets();
  return (
    <LinearGradient colors={["#DCEBFF", "#F4F7FB", "#EAF3FF"]} style={{ flex: 1 }}>
      <View style={{ position: "absolute", top: 80, right: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: "#1A73E833" }} />
      <View style={{ position: "absolute", top: 420, left: -80, width: 260, height: 260, borderRadius: 130, backgroundColor: "#16856B22" }} />
      <ScrollView contentContainerStyle={{ paddingTop: ins.top + 12, paddingHorizontal: 16, paddingBottom: 130 }}>
        {title ? <Text style={s.h1}>{title}</Text> : null}
        {children}
      </ScrollView>
    </LinearGradient>
  );
}
export const Card = ({ children, onPress, style }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [s.card, style, pressed && onPress && { opacity: 0.85 }]}>{children}</Pressable>
);
export const Btn = ({ t, onPress, kind }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [s.btn, kind === "sec" && { backgroundColor: C.sky }, kind === "grn" && { backgroundColor: C.green }, kind === "red" && { backgroundColor: C.red }, pressed && { opacity: 0.8 }]}>
    <Text style={[s.bt, kind === "sec" && { color: C.blue }]}>{t}</Text>
  </Pressable>
);
const PC = { Published: ["#FFF4DC", C.amber], Completed: ["#DDF4EC", C.green], Disputed: ["#FBE4E2", C.red] };
export const Pill = ({ t, st }) => { const [bg, fg] = PC[st] || [C.sky, C.blue]; return <View style={{ alignSelf: "flex-start", backgroundColor: bg, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 2 }}><Text style={{ color: fg, fontSize: 12, fontWeight: "600" }}>{t}</Text></View>; };
export const Meta = ({ children }) => <Text style={{ color: C.mut, fontSize: 13, marginVertical: 4 }}>{children}</Text>;
export const Safety = () => <View style={s.safe}><Text style={{ color: "#5A3E0C", fontSize: 12 }}>Chỉ kết nối hỗ trợ thông thường, không phải cấp cứu. Nguy hiểm tính mạng: gọi 115.</Text></View>;
export const s = StyleSheet.create({
  h1: { fontSize: 26, fontWeight: "800", color: C.navy, marginBottom: 12 },
  card: { backgroundColor: "#fff", borderRadius: 18, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.line },
  btn: { backgroundColor: C.blue, borderRadius: 99, paddingVertical: 12, alignItems: "center", marginTop: 8 },
  bt: { color: "#fff", fontWeight: "700" },
  safe: { borderLeftWidth: 4, borderLeftColor: C.amber, backgroundColor: "#FFF8E8", padding: 10, borderRadius: 10, marginBottom: 12 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 11, backgroundColor: "#fff", color: C.navy },
  lab: { fontWeight: "600", fontSize: 13, marginTop: 12, marginBottom: 5, color: C.navy },
  err: { color: C.red, fontSize: 12, minHeight: 15 },
});
