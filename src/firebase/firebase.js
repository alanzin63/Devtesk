import { initializeApp } from "firebase/app";

import { getAuth } from "firebase/auth";

import { getFirestore } from "firebase/firestore";

const firebaseConfig = {

  apiKey: "AIzaSyANkgN2WDbH2KSyHoW_-VHj3jxDOC2Z1AA",

  authDomain: "devtask-pro-64cc9.firebaseapp.com",

  projectId: "devtask-pro-64cc9",

  storageBucket: "devtask-pro-64cc9.firebasestorage.app",

  messagingSenderId: "925662538532",

  appId: "1:925662538532:web:2798ad4ec43492203621b1"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);