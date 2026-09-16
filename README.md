# To-Do List App 📝

Aplikasi To-Do List mobile dengan fitur local storage untuk menyimpan data secara offline.

## Fitur Utama ✨

- ✅ **Add Tasks** - Tambah tugas baru dengan mudah
- ✔️ **Mark Complete** - Tandai tugas yang sudah selesai
- 📋 **View Completed** - Lihat daftar tugas yang sudah selesai
- 💾 **Local Storage** - Semua data tersimpan di device
- 🔄 **Real-time Sync** - Update otomatis ke local storage
- 🗑️ **Delete Tasks** - Hapus tugas yang tidak diperlukan
- ⚙️ **Settings** - Pengaturan dan info penyimpanan

## Tech Stack 🛠️

- **React Native** - Framework mobile
- **Expo** - Platform untuk build & deploy
- **AsyncStorage** - Local storage untuk device
- **React Navigation** - Navigation antar screen

## Instalasi 📦

### Prasyarat
- Node.js v16+
- npm atau yarn
- Expo CLI

### Langkah Setup

1. **Clone repository**
```bash
git clone https://github.com/Fadlirinaldi98/todo-list-app.git
cd todo-list-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Install Expo CLI**
```bash
npm install -g expo-cli
```

## Cara Menjalankan 🚀

### Opsi 1: Expo Go (Paling Mudah)

```bash
# Mulai development server
npm start

# atau untuk Android langsung
npm run android
```

**Yang terjadi:**
- Expo server akan berjalan
- Scan QR code dengan **Expo Go app**
- Aplikasi langsung berjalan di device Anda

### Opsi 2: Android Emulator

```bash
# Pastikan Android Emulator sudah berjalan
npm run android
```

### Opsi 3: iOS Simulator (Mac)

```bash
npm run ios
```

### Opsi 4: Web Browser

```bash
npm run web
```

## Struktur Folder 📁

```
todo-list-app/
├── src/
│   └── screens/
│       ├── HomeScreen.js       - Main tasks screen
│       ├── CompletedScreen.js  - Completed tasks
│       └── SettingsScreen.js   - Settings & info
├── App.js                       - Navigation setup
├── app.json                     - Expo config
├── package.json                 - Dependencies
└── README.md                    - Documentation
```

## Fitur Screens 📱

### 1. **Home Screen** 🏠
- Tambah tugas baru
- Lihat daftar tugas aktif
- Tandai tugas selesai
- Hapus tugas
- Counter tugas aktif

### 2. **Completed Screen** ✅
- Lihat semua tugas yang sudah selesai
- Kembalikan tugas ke aktif
- Hapus tugas selesai
- Clear all completed tasks

### 3. **Settings Screen** ⚙️
- Toggle notifications
- View storage info
- Export data
- Delete all tasks
- Info aplikasi

## Local Storage 💾

Semua data disimpan menggunakan **AsyncStorage**:

```javascript
// Struktur data
[
  {
    id: "unique-id",
    text: "Task description",
    completed: false,
    createdAt: "2024-01-01T10:00:00Z"
  }
]
```

## API Endpoints (Local) 🔌

```javascript
// Save todos
AsyncStorage.setItem('todos', JSON.stringify(todos));

// Load todos
const todos = await AsyncStorage.getItem('todos');
```

## Troubleshooting 🔧

| Problem | Solusi |
|---------|--------|
| **App crashes** | Clear cache: `npm cache clean --force` |
| **Data tidak tersimpan** | Restart app dan emulator |
| **Dependencies error** | Delete node_modules, run `npm install` |
| **Expo won't start** | Update: `expo@latest` |

## Performance Tips ⚡

- Data disimpan secara automatic setiap kali ada perubahan
- Loading data hanya sekali saat app pertama dibuka
- Menggunakan FlatList untuk render list yang efisien

## Future Features 🎯

- [ ] Dark mode
- [ ] Push notifications
- [ ] Recurring tasks
- [ ] Priority levels
- [ ] Categories/Tags
- [ ] Cloud sync
- [ ] Due dates & reminders

## License 📄

MIT License

## Support 💬

Untuk bantuan:
- Open issue di GitHub
- Email: support@todoapp.com

---

**Created with ❤️ by Fadli Rinaldi**
