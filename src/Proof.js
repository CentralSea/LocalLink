import React, { useState } from "react";
import { View, Text, Image, Pressable, Modal, ScrollView } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useVideoPlayer, VideoView } from "expo-video";
import { toast } from "./store";
import { C, Btn, Meta } from "./ui";

const MAX_FILES = 5, MAX_SECONDS = 60, MAX_MB = 50;

function Video({ uri }) {
  const player = useVideoPlayer(uri, (p) => p.play());
  return <VideoView player={player} style={{ width: "100%", height: "80%" }} contentFit="contain" />;
}

// Hiện các file minh chứng; bấm để xem lớn. Truyền onRemove thì có nút xóa.
export function ProofList({ files, onRemove }) {
  const [view, setView] = useState(null);
  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {files.map((f) => (
          <View key={f.uri} style={{ marginRight: 10, marginTop: 8 }}>
            <Pressable onPress={() => setView(f)} style={{ width: 84, height: 84, borderRadius: 12, overflow: "hidden", backgroundColor: C.navy, alignItems: "center", justifyContent: "center" }}>
              {f.type === "video" ? <Text style={{ color: "#fff", fontSize: 26 }}>▶</Text> : <Image source={{ uri: f.uri }} style={{ width: 84, height: 84 }} />}
            </Pressable>
            {onRemove && <Pressable onPress={() => onRemove(f.uri)} hitSlop={8}><Text style={{ color: C.blue, textAlign: "center", marginTop: 4 }}>Xóa</Text></Pressable>}
          </View>
        ))}
      </ScrollView>
      <Modal visible={!!view} transparent onRequestClose={() => setView(null)}>
        <View style={{ flex: 1, backgroundColor: "#000", justifyContent: "center", padding: 16 }}>
          {view && (view.type === "video" ? <Video uri={view.uri} /> : <Image source={{ uri: view.uri }} style={{ width: "100%", height: "80%" }} resizeMode="contain" />)}
          <Btn kind="sec" t="Đóng" onPress={() => setView(null)} />
        </View>
      </Modal>
    </>
  );
}

// Helper chọn minh chứng rồi báo hoàn thành.
export function ProofSubmit({ onSubmit }) {
  const [files, setFiles] = useState([]);

  const add = async (fromCamera) => {
    if (files.length >= MAX_FILES) return toast(`Tối đa ${MAX_FILES} file`);
    try {
      if (fromCamera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return toast("Bạn chưa cấp quyền camera");
      const options = { mediaTypes: ["images", "videos"], quality: 0.7, videoMaxDuration: MAX_SECONDS };
      const res = fromCamera
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync({ ...options, allowsMultipleSelection: true, selectionLimit: MAX_FILES - files.length });
      if (res.canceled) return;
      // videoMaxDuration không chặn video chọn từ thư viện nên phải kiểm tra lại (duration tính bằng ms)
      const ok = res.assets.filter((a) => (a.fileSize || 0) <= MAX_MB * 1024 * 1024 && (a.duration || 0) <= MAX_SECONDS * 1000);
      if (ok.length < res.assets.length) toast(`Đã bỏ file quá ${MAX_MB}MB hoặc video quá ${MAX_SECONDS} giây`);
      const picked = ok.map((a) => ({ uri: a.uri, type: a.type === "video" ? "video" : "image" }));
      setFiles((old) => [...old, ...picked.filter((p) => !old.some((o) => o.uri === p.uri))].slice(0, MAX_FILES));
    } catch {
      toast("Không mở được camera hoặc thư viện");
    }
  };

  return (
    <View style={{ marginBottom: 14 }}>
      <Meta>Minh chứng hoàn thành ({files.length}/{MAX_FILES})</Meta>
      <ProofList files={files} onRemove={(uri) => setFiles((old) => old.filter((f) => f.uri !== uri))} />
      <Btn kind="sec" t="Chụp ảnh / quay video" onPress={() => add(true)} />
      <Btn kind="sec" t="Chọn từ thư viện" onPress={() => add(false)} />
      <Btn t="Báo đã xong" onPress={() => (files.length ? onSubmit(files) : toast("Thêm ít nhất 1 ảnh hoặc video"))} />
    </View>
  );
}
