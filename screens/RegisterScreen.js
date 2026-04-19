import { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useFormik } from 'formik';
import { FormInput } from '../components/FormInput';
import { RegisterSchema } from '../utils/validationSchemas';

const PASSWORD_LEVELS = {
  weak:   { label: 'Lemah',  color: '#E53E3E', bars: 1 },
  medium: { label: 'Sedang', color: '#ECC94B', bars: 2 },
  strong: { label: 'Kuat',   color: '#38A169', bars: 3 },
};

function getStrength(password) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score++;
  if (score <= 1) return 'weak';
  if (score === 2) return 'medium';
  return 'strong';
}

function PasswordStrengthBar({ password }) {
  const level = getStrength(password);
  if (!level) return null;
  const { label, color, bars } = PASSWORD_LEVELS[level];
  return (
    <View style={pStyles.row}>
      <View style={pStyles.barsRow}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={[pStyles.bar, { backgroundColor: i <= bars ? color : '#E2E8F0' }]} />
        ))}
      </View>
      <Text style={[pStyles.label, { color }]}>{label}</Text>
    </View>
  );
}

const pStyles = StyleSheet.create({
  row:     { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 4, gap: 8 },
  barsRow: { flexDirection: 'row', gap: 4, flex: 1 },
  bar:     { flex: 1, height: 5, borderRadius: 3 },
  label:   { fontSize: 12, fontWeight: '600', minWidth: 42, textAlign: 'right' },
});

const KEYBOARD_BEHAVIOR = Platform.OS === 'ios' ? 'padding' : 'height';

export default function RegisterScreen() {
  const [profileImage, setProfileImage] = useState(null);

  // Refs untuk auto-fokus: name → email → phone → password → confirmPassword
  const emailRef        = useRef(null);
  const phoneRef        = useRef(null);
  const passwordRef     = useRef(null);
  const confirmPassRef  = useRef(null);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Ditolak', 'Izinkan akses galeri untuk memilih foto.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) setProfileImage(result.assets[0].uri);
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Ditolak', 'Izinkan akses kamera untuk mengambil foto.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) setProfileImage(result.assets[0].uri);
  };

  const showOptions = () =>
    Alert.alert('Foto Profil', 'Pilih sumber foto', [
      { text: 'Kamera', onPress: takePhoto },
      { text: 'Galeri', onPress: pickImage },
      { text: 'Batal', style: 'cancel' },
    ]);

  const formik = useFormik({
    initialValues: { name: '', email: '', phone: '', password: '', confirmPassword: '' },
    validationSchema: RegisterSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await new Promise((r) => setTimeout(r, 1500));

        // Simpan data registrasi ke AsyncStorage
        await AsyncStorage.setItem(
          'registeredUser',
          JSON.stringify({
            name: values.name,
            email: values.email,
            phone: values.phone,
            password: values.password,
            profileImage,
            registeredAt: new Date().toISOString(),
          })
        );

        Alert.alert('Berhasil', 'Registrasi sukses!');
        console.log({ ...values, profileImage });
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        behavior={KEYBOARD_BEHAVIOR}
        style={{ flex: 1, backgroundColor: '#fff' }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.container}
        >
          <Text style={styles.title}>Daftar Akun Baru</Text>

          {/* Bagian Image Picker */}
          <View style={styles.imagePickerContainer}>
            <TouchableOpacity onPress={showOptions}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.avatar} />
              ) : (
                <View style={styles.placeholder}>
                  <Text style={styles.placeholderText}>Pilih Foto</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Nama Lengkap → fokus ke Email */}
          <FormInput
            label="Nama Lengkap"
            placeholder="Masukkan nama lengkap"
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            blurOnSubmit={false}
            value={formik.values.name}
            onChangeText={formik.handleChange('name')}
            onBlur={formik.handleBlur('name')}
            error={formik.errors.name}
            touched={formik.touched.name}
          />

          {/* Email → fokus ke Nomor HP */}
          <FormInput
            ref={emailRef}
            label="Email"
            placeholder="contoh@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => phoneRef.current?.focus()}
            blurOnSubmit={false}
            value={formik.values.email}
            onChangeText={formik.handleChange('email')}
            onBlur={formik.handleBlur('email')}
            error={formik.errors.email}
            touched={formik.touched.email}
          />

          {/* Nomor HP → fokus ke Password */}
          <FormInput
            ref={phoneRef}
            label="Nomor HP"
            placeholder="08123456789"
            keyboardType="phone-pad"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            blurOnSubmit={false}
            value={formik.values.phone}
            onChangeText={formik.handleChange('phone')}
            onBlur={formik.handleBlur('phone')}
            error={formik.errors.phone}
            touched={formik.touched.phone}
          />

          {/* Password → tampilkan PasswordStrength → fokus ke Konfirmasi */}
          <FormInput
            ref={passwordRef}
            label="Password"
            placeholder="Minimal 8 karakter"
            secureTextEntry
            returnKeyType="next"
            onSubmitEditing={() => confirmPassRef.current?.focus()}
            blurOnSubmit={false}
            value={formik.values.password}
            onChangeText={formik.handleChange('password')}
            onBlur={formik.handleBlur('password')}
            error={formik.errors.password}
            touched={formik.touched.password}
          />

          {/* Indikator kekuatan password */}
          <PasswordStrengthBar password={formik.values.password} />

          {/* Konfirmasi Password → submit */}
          <FormInput
            ref={confirmPassRef}
            label="Konfirmasi Password"
            placeholder="Ulangi password"
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={formik.handleSubmit}
            value={formik.values.confirmPassword}
            onChangeText={formik.handleChange('confirmPassword')}
            onBlur={formik.handleBlur('confirmPassword')}
            error={formik.errors.confirmPassword}
            touched={formik.touched.confirmPassword}
          />

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.btn, formik.isSubmitting && { opacity: 0.7 }]}
            onPress={formik.handleSubmit}
            disabled={formik.isSubmitting}
          >
            <Text style={styles.btnText}>
              {formik.isSubmitting ? 'Memproses...' : 'Daftar'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  imagePickerContainer: { alignItems: 'center', marginBottom: 20 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#eee' },
  placeholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  placeholderText: { color: '#666', fontSize: 12 },
  btn: {
    backgroundColor: '#007BFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});