import {
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  collection,
  query,
  onSnapshot,
  serverTimestamp,
  getDocs
} from "firebase/firestore";
import { db } from "../database/firebase";

export const addToList = async (user, manga) => {
  if (!user) throw new Error("Not authenticated");
  const docRef = doc(db, "users", user.uid, "list", String(manga.mal_id));
  const payload = {
    mangaId: manga.mal_id,
    title: manga.title,
    images: manga.images || manga.images?.jpg || manga.image_url || null,
    score: manga.score ?? null,
    type: manga.type ?? null,
    addedAt: serverTimestamp(),
  };
  await setDoc(docRef, payload);
};

export const removeFromList = async (user, mangaId) => {
  if (!user) throw new Error("Not authenticated");
  const docRef = doc(db, "users", user.uid, "list", String(mangaId));
  await deleteDoc(docRef);
};

export const isInUserList = async (user, mangaId) => {
  if (!user) return false;
  const docRef = doc(db, "users", user.uid, "list", String(mangaId));
  const snap = await getDoc(docRef);
  return snap.exists();
};

export const getUserListOnce = async (user) => {
  if (!user) return [];
  const col = collection(db, "users", user.uid, "list");
  const snaps = await getDocs(col);
  return snaps.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const subscribeToUserList = (user, onChange) => {
  if (!user) return () => {};
  const col = collection(db, "users", user.uid, "list");
  const q = query(col);
  const unsub = onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    onChange(items);
  });
  return unsub;
};