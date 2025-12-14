import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where,
  serverTimestamp 
} from 'firebase/firestore';

export const submitReview = async (userId, userName, mangaId, rating, reviewText) => {
  try {
    const reviewRef = collection(db, 'mangaReviews');
    await addDoc(reviewRef, {
      userId,
      userName,
      mangaId,
      rating,
      reviewText,
      createdAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error submitting review:', error);
    return { success: false, error: error.message };
  }
};

export const getMangaReviews = async (mangaId) => {
  try {
    const reviewsRef = collection(db, 'mangaReviews');
    const q = query(
      reviewsRef,
      where('mangaId', '==', mangaId)
    );
    const querySnapshot = await getDocs(q);
    const reviews = [];
    querySnapshot.forEach((doc) => {
      reviews.push({
        id: doc.id,
        ...doc.data()
      });
    });
    reviews.sort((a, b) => {
      if (!a.createdAt || !b.createdAt) return 0;
      return b.createdAt.toMillis() - a.createdAt.toMillis();
    });
    return { success: true, data: reviews };
  } catch (error) {
    console.error('Error getting reviews:', error);
    return { success: false, error: error.message, data: [] };
  }
};
