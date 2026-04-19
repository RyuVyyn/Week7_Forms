import * as Yup from 'yup';

export const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email('Format email tidak valid')
    .required('Email wajib diisi'),
  password: Yup.string()
    .min(8, 'Password minimal 8 karakter')
    .required('Password wajib diisi'),
});

export const RegisterSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, 'Nama minimal 3 karakter')
    .max(50, 'Nama maksimal 50 karakter')
    .required('Nama wajib diisi'),
  email: Yup.string()
    .email('Format email tidak valid')
    .required('Email wajib diisi'),
  phone: Yup.string()
    .matches(
      /^(\+62|08)[0-9]{8,11}$/,
      'Format nomor HP tidak valid (contoh: 08123456789 atau +628123456789)'
    )
    .required('Nomor HP wajib diisi'),
  password: Yup.string()
    .min(8, 'Password minimal 8 karakter')
    .matches(/[A-Z]/, 'Password harus mengandung huruf kapital')
    .matches(/[0-9]/, 'Password harus mengandung angka')
    .required('Password wajib diisi'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Konfirmasi password tidak sama')
    .required('Konfirmasi password wajib diisi'),
});
