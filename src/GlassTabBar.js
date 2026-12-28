import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, Animated, StyleSheet } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C } from "./ui";

// Thanh tab "liquid glass": nền blur, viền sáng, vệt phản chiếu và viên thấu kính trượt lò xo.
export default function GlassTabBar({ state, descriptors, navigation }) {
  const ins = useSafeAreaInsets();
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const sc = useRef(new Animated.Value(1)).current;
  const n = state.routes.length, iw = Math.max(0, (w - 12) / n);
  useEffect(() => {
    Animated.spring(x, { toValue: state.index * iw + 6, useNativeDriver: true, friction: 6, tension: 90 }).start();
    Animated.sequence([
      Animated.timing(sc, { toValue: 1.12, duration: 110, useNativeDriver: true }),
      Animated.spring(sc, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
  }, [state.index, iw]);
  return (
    <View pointerEvents="box-none" style={[st.wrap, { bottom: ins.bottom + 12 }]}>
      <View style={st.shadow} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        <View style={st.pill}>
          <BlurView intensity={45} tint="light" experimentalBlurMethod="dimezisBlurView" style={StyleSheet.absoluteFill} />
          <LinearGradient colors={["rgba(255,255,255,0.65)", "rgba(255,255,255,0.12)", "rgba(255,255,255,0.3)"]} style={StyleSheet.absoluteFill} />
          <View style={st.gloss} />
          <Animated.View style={[st.lens, { width: iw, transform: [{ translateX: x }, { scaleX: sc }, { scaleY: sc }] }]}>
            <LinearGradient colors={["rgba(255,255,255,0.9)", "rgba(26,115,232,0.14)"]} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <View style={st.row}>
            {state.routes.map((r, i) => {
              const o = descriptors[r.key].options, on = state.index === i;
              return (
                <Pressable key={r.key} style={st.item} accessibilityRole="button" accessibilityLabel={o.title}
                  onPress={() => { const e = navigation.emit({ type: "tabPress", target: r.key, canPreventDefault: true }); if (!on && !e.defaultPrevented) navigation.navigate(r.name); }}>
                  <Ionicons name={on ? o.tabBarIcon : o.tabBarIcon + "-outline"} size={22} color={on ? C.blue : C.mut} />
                  <Text numberOfLines={1} style={[st.lb, { color: on ? C.blue : C.mut, fontWeight: on ? "700" : "500" }]}>{o.title}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}
const st = StyleSheet.create({
  wrap: { position: "absolute", left: 16, right: 16 },
  shadow: { borderRadius: 34, elevation: 12, shadowColor: "#10243A", shadowOpacity: 0.25, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, backgroundColor: "rgba(255,255,255,0.01)" },
  pill: { height: 68, borderRadius: 34, overflow: "hidden", borderWidth: 1.2, borderColor: "rgba(255,255,255,0.85)" },
  gloss: { position: "absolute", top: 0, left: 20, right: 20, height: 1.5, backgroundColor: "rgba(255,255,255,0.95)" },
  lens: { position: "absolute", top: 6, bottom: 6, borderRadius: 28, overflow: "hidden", borderWidth: 1, borderColor: "rgba(255,255,255,0.9)" },
  row: { flex: 1, flexDirection: "row", paddingHorizontal: 6 },
  item: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  lb: { fontSize: 10.5 },
});
