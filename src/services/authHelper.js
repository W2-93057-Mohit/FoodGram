import AsyncStorage from '@react-native-async-storage/async-storage'
import { setAuthToken } from './api'

export const loadToken = async () => {
  const token = await AsyncStorage.getItem('token')
  if (token) {
    await setAuthToken(token)
  }
}
