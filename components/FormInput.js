import { forwardRef } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';

const FormInput = forwardRef(({ label, error, touched, style, ...rest }, ref) => {
  const hasError = touched && error;

  return (
    <View style={[styles.wrapper, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        ref={ref}
        style={[styles.input, hasError ? styles.inputError : null]}
        placeholderTextColor="#999"
        {...rest}
      />
      {hasError ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
});

FormInput.displayName = 'FormInput';

export default FormInput;

export { FormInput };

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    backgroundColor: '#fff',
    color: '#222',
  },
  inputError: {
    borderColor: '#E53E3E',
    backgroundColor: '#FFF5F5',
  },
  errorText: {
    marginTop: 4,
    fontSize: 12,
    color: '#E53E3E',
  },
});
