# Week7 Forms

## Informasi Mahasiswa

- **Nama** : Muhammad Kevin
- **NIM** : 2410501040

## Deskripsi Aplikasi

Week7 Forms adalah aplikasi authentication dan form management berbasis React Native. Pengembangan aplikasi ini difokuskan pada implementasi form validation menggunakan Formik + Yup, state management dengan AsyncStorage untuk persistence, serta optimalisasi UX melalui keyboard handling dan auto-focus navigation antar input field.

## Fitur yang Diimplementasikan

- **Login Form dengan Validation**: Menggunakan hook `useFormik` dari Formik dengan schema `LoginSchema` (Yup) di `utils/validationSchemas.js`. Email dan password divalidasi real-time, error ditampilkan di component `FormInput` melalui conditional styling. Credential diverifikasi dengan membaca `registeredUser` yang tersimpan di AsyncStorage, apabila cocok akan disimpan `lastLogin` session data untuk tracking login terakhir.

- **Register Form dengan Advanced Validation**: Menggunakan `useFormik` dengan schema `RegisterSchema` (Yup) di `screens/RegisterScreen.js`. Validasi mencakup nama (min 3, max 50 karakter), email format, nomor HP dengan regex pattern (`^(\+62|08)[0-9]{8,11}$`), password dengan requirement capital letter + digit (min 8), dan confirm password matching via `Yup.ref('password')`. Data registrasi disimpan ke AsyncStorage dengan key `registeredUser`.

- **Password Strength Indicator**: Custom function `getStrength()` di `RegisterScreen.js` menghitung strength berdasarkan length ≥ 8, mengandung capital + digit, dan karakter special. Component `PasswordStrengthBar` menampilkan visual 3-level bars dengan color coding (Weak/red, Medium/yellow, Strong/green) yang ter-update real-time saat user mengetik.

- **Image Picker (Camera & Gallery)**: Menggunakan `expo-image-picker` di `RegisterScreen.js`. Menyediakan dual source: `launchCameraAsync()` untuk ambil foto langsung, `launchImageLibraryAsync()` untuk pilih dari galeri. Setiap proses request permission, image di-compress dengan quality 0.7 dan AspectRatio 1:1, preview ditampilkan dengan `Image` component.

- **Keyboard Management & Auto-Focus Chain**: Menggunakan `useRef` di `LoginScreen.js` dan `RegisterScreen.js` untuk auto-focus navigation. `KeyboardAvoidingView` dengan platform-specific behavior (iOS: `padding`, Android: `height`), `TouchableWithoutFeedback` untuk dismiss keyboard. Input dichain dengan `returnKeyType="next"` + `onSubmitEditing` callback untuk navigate email → password → confirmPassword secara otomatis.

- **Reusable FormInput Component**: Component `FormInput.js` menggunakan `forwardRef` pattern agar parent component bisa mengakses TextInput methods (`focus()`). Conditional styling untuk error state (red border + light red background), dynamic label/error text rendering berdasarkan props `touched` dan `error` dari Formik.

- **Persistent Storage & Session Tracking**: Menggunakan `@react-native-async-storage/async-storage`. Key `registeredUser` menyimpan profile lengkap (name, email, phone, password, profileImage, timestamp), sedangkan `lastLogin` mencatat session login terakhir (email + ISO timestamp) untuk audit trail.

- **Stack Navigation**: Menggunakan `@react-navigation/native-stack` di `App.js`. Flow: Login → Register (opsional) → Home. Customization header: Login screen `headerShown: false`, Register screen dengan back button, Home screen `headerBackVisible: false` untuk prevent user back ke login.

## Screenshot

### 1. Login Screen
<img src="assets/SS1.png" width="300">

### 2. Login Screen Gagal
<img src="assets/SS2.png" width="300">

### 3. Register Screen
<img src="assets/SS3.png" width="300">

### 4. Register Screen Gagal
<img src="assets/SS4.png" width="300">

### 5. Home Screen
<img src="assets/SS5.png" width="300">

## Cara Menjalankan

npm install && npx expo start
