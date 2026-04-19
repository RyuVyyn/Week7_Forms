import { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFormik } from 'formik';
import FormInput from '../components/FormInput';
import { LoginSchema } from '../utils/validationSchemas';

const KEYBOARD_BEHAVIOR = Platform.OS === 'ios' ? 'padding' : 'height';

export default function LoginScreen({ navigation }) {
  // Ref untuk auto-fokus: email → password
  const passwordRef = useRef(null);

  const formik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema: LoginSchema,
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values, { setSubmitting, setFieldError }) => {
      try {
        await new Promise((r) => setTimeout(r, 1500)); // simulasi API

        // Baca akun yang tersimpan dari Register
        const raw = await AsyncStorage.getItem('registeredUser');
        const savedUser = raw ? JSON.parse(raw) : null;

        const isValid =
          savedUser &&
          savedUser.email === values.email &&
          savedUser.password === values.password;

        if (isValid) {
          // Simpan sesi login terakhir
          await AsyncStorage.setItem(
            'lastLogin',
            JSON.stringify({ email: values.email, loginAt: new Date().toISOString() })
          );
          Alert.alert('Berhasil', `Selamat datang, ${savedUser.name}!`, [
            { text: 'OK', onPress: () => navigation.navigate('Home') },
          ]);
        } else {
          setFieldError('email', 'Email atau password salah');
        }
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        behavior={KEYBOARD_BEHAVIOR}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.formContainer}>
            <Text style={styles.title}>Selamat Datang</Text>

            {/* Email → fokus ke password saat tekan Next */}
            <FormInput
              label="Email"
              placeholder="contoh@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              blurOnSubmit={false}
              value={formik.values.email}
              onChangeText={formik.handleChange('email')}
              onBlur={formik.handleBlur('email')}
              error={formik.errors.email}
              touched={formik.touched.email}
            />

            <FormInput
              ref={passwordRef}
              label="Password"
              placeholder="Masukkan password"
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={formik.handleSubmit}
              value={formik.values.password}
              onChangeText={formik.handleChange('password')}
              onBlur={formik.handleBlur('password')}
              error={formik.errors.password}
              touched={formik.touched.password}
            />

            <TouchableOpacity
              style={[styles.button, formik.isSubmitting && { opacity: 0.7 }]}
              onPress={formik.handleSubmit}
              disabled={formik.isSubmitting}
            >
              <Text style={styles.buttonText}>
                {formik.isSubmitting ? 'Loading...' : 'Login'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.linkText}>Belum punya akun? Daftar di sini</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  formContainer: {
    width: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
    color: '#333',
  },
  button: {
    backgroundColor: '#007BFF',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  linkText: {
    color: '#007BFF',
    fontSize: 14,
  },
});
