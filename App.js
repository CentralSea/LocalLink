import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider, useApp } from "./src/store";
import GlassTabBar from "./src/GlassTabBar";
import { Login, Home, NewReq, Jobs, Mine, Bell, Adm, Disp, Me, Detail } from "./src/screens";
import { C } from "./src/ui";

const Tab = createBottomTabNavigator(), Stack = createNativeStackNavigator();
const TABS = {
  Requester: [["home", "Trang chủ", "home", Home], ["new", "Đăng việc", "add-circle", NewReq], ["bell", "Thông báo", "notifications", Bell], ["me", "Cá nhân", "person", Me]],
  Helper: [["jobs", "Tìm việc", "search", Jobs], ["mine", "Việc của tôi", "checkmark-circle", Mine], ["bell", "Thông báo", "notifications", Bell], ["me", "Cá nhân", "person", Me]],
  Admin: [["adm", "Tổng quan", "grid", Adm], ["disp", "Khiếu nại", "flag", Disp], ["me", "Cá nhân", "person", Me]],
};
function Tabs() {
  const { U } = useApp();
  return (
    <Tab.Navigator key={U.role} tabBar={(p) => <GlassTabBar {...p} />} screenOptions={{ headerShown: false }}>
      {TABS[U.role].map(([n, l, i, Cmp]) => <Tab.Screen key={n} name={n} component={Cmp} options={{ title: l, tabBarIcon: i }} />)}
    </Tab.Navigator>
  );
}
function Root() {
  const { U } = useApp();
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: C.navy, headerStyle: { backgroundColor: C.bg }, animation: "slide_from_right" }}>
      {U ? (<>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="Detail" component={Detail} options={{ title: "Chi tiết yêu cầu" }} />
      </>) : <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />}
    </Stack.Navigator>
  );
}
export default function App() {
  return (
    <SafeAreaProvider><Provider><NavigationContainer><StatusBar style="dark" /><Root /></NavigationContainer></Provider></SafeAreaProvider>
  );
}
