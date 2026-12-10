// Firebase Firestore 設定（省エネ・週次1ドキュメント方式）
// ノーマル編: weekly_rankings_paintings_normal/{weekId}
// ダンジョン編: weekly_rankings_paintings_dungeon/{weekId}
// 国旗編と同じ Firebase プロジェクトを共用できます。コレクション名のみで分離されています。
// プレースホルダー（YOUR_...）のままの場合は自動でローカルデモモードで動作します。
window.IRO_FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  normalCollectionName: "weekly_rankings_paintings_normal",
  dungeonCollectionName: "weekly_rankings_paintings_dungeon",
  collectionName: "weekly_rankings_paintings_dungeon",
};
