import { Alert, Platform } from 'react-native';

/**
 * Cross-platform alert helper
 * On web: uses window.alert/confirm
 * On mobile: uses native Alert API
 */
export const showAlert = (title: string, message?: string) => {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
  } else {
    Alert.alert(title, message);
  }
};

export const showConfirm = (
  title: string,
  message: string,
  onConfirm: () => void,
  onCancel?: () => void,
  options?: { confirmText?: string; cancelText?: string; destructive?: boolean }
) => {
  const confirmText = options?.confirmText || 'Confirmar';
  const cancelText = options?.cancelText || 'Cancelar';

  if (Platform.OS === 'web') {
    const result = window.confirm(`${title}\n\n${message}`);
    if (result) {
      onConfirm();
    } else if (onCancel) {
      onCancel();
    }
  } else {
    Alert.alert(title, message, [
      { text: cancelText, style: 'cancel', onPress: onCancel },
      {
        text: confirmText,
        style: options?.destructive ? 'destructive' : 'default',
        onPress: onConfirm,
      },
    ]);
  }
};
