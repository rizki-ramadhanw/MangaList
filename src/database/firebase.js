import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBNw9KoCHyk3BFXMty7YWNKvpEU-dqnppI",
    authDomain: "webdesign-project-e7f75.firebaseapp.com",
    projectId: "webdesign-project-e7f75",
    storageBucket: "webdesign-project-e7f75.firebasestorage.app",
    messagingSenderId: "858411237780",
    appId: "1:858411237780:web:72653b7d23c59b8bdf0f81",
    measurementId: "G-H3Q4CLLW36"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


export { auth, db };
export default app;