const APP_CONFIG = {
  GOOGLE_CLIENT_ID: "658869192868-1qhlhjnoc86l9l22hjbol8ej7sdmk5eb.apps.googleusercontent.com",
  GATEWAY_API_URL: "https://script.google.com/macros/s/AKfycbzMcddtwKeQFXniE6V7vRvCUVNNpg1I6I7e77D62E6chl-A-tauPXGmKcdN3lwt1BtERA/exec",
  FIREBASE_CONFIG: {
    apiKey: "AIzaSyDALsHmngjCeYG0-wBVlb5XndegbigM81k",
    authDomain: "kelakon-edu-v2.firebaseapp.com",
    projectId: "kelakon-edu-v2",
    storageBucket: "kelakon-edu-v2.firebasestorage.app",
    messagingSenderId: "658869192868",
    appId: "1:658869192868:web:25f838862c56c18aa53e31"
  },
  SCOPES: [
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
    "https://www.googleapis.com/auth/drive.file",
    "https://www.googleapis.com/auth/drive.metadata.readonly",
    "https://www.googleapis.com/auth/calendar"
  ].join(" ")
};
// Inisialisasi Layanan Firebase
if (typeof firebase !== "undefined" && !firebase.apps.length) {
  firebase.initializeApp(APP_CONFIG.FIREBASE_CONFIG);
}
const fbAuth = typeof firebase !== "undefined" ? firebase.auth() : null;
const fbDb = typeof firebase !== "undefined" ? firebase.firestore() : null;