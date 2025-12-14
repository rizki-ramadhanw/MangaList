import { db } from './firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  where,
  serverTimestamp 
} from 'firebase/firestore';

export const addMangaToList = async (userId, mangaData) => {
  try {
    const mangaRef = doc(db, 'userMangaLists', `${userId}_${mangaData.mal_id}`);
    await setDoc(mangaRef, {
      userId,
      mangaId: mangaData.mal_id,
      title: mangaData.title,
      imageUrl: mangaData.images?.jpg?.large_image_url || mangaData.images?.jpg?.image_url,
      score: mangaData.score || null,
      status: mangaData.status || null,
      synopsis: mangaData.synopsis || '',
      author: mangaData.authors?.[0]?.name || 'N/A',
      addedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error adding manga to list:', error);
    return { success: false, error: error.message };
  }
};

export const removeMangaFromList = async (userId, mangaId) => {
  try {
    const mangaRef = doc(db, 'userMangaLists', `${userId}_${mangaId}`);
    await deleteDoc(mangaRef);
    return { success: true };
  } catch (error) {
    console.error('Error removing manga from list:', error);
    return { success: false, error: error.message };
  }
};

export const isMangaInList = async (userId, mangaId) => {
  try {
    const q = query(
      collection(db, 'userMangaLists'),
      where('userId', '==', userId),
      where('mangaId', '==', mangaId)
    );
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Error checking manga in list:', error);
    return false;
  }
};

export const getUserMangaList = async (userId) => {
  try {
    const q = query(
      collection(db, 'userMangaLists'),
      where('userId', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    const mangaList = [];
    querySnapshot.forEach((doc) => {
      mangaList.push({
        id: doc.id,
        ...doc.data()
      });
    });
    mangaList.sort((a, b) => {
      if (!a.addedAt || !b.addedAt) return 0;
      return b.addedAt.toMillis() - a.addedAt.toMillis();
    });
    return { success: true, data: mangaList };
  } catch (error) {
    console.error('Error getting user manga list:', error);
    return { success: false, error: error.message, data: [] };
  }
};
