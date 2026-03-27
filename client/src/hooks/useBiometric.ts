import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { BiometricService } from '../services/biometric.service';

export const useBiometric = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    const checkAvailability = async () => {
      const available = await BiometricService.isAvailable();
      setIsAvailable(available);
    };
    checkAvailability();
  }, []);

  // Proposer d'activer la biométrie (à appeler juste après une connexion classique réussie)
  const setupBiometric = async (token: string) => {
    if (!isAvailable) return false;
    return await BiometricService.setupBiometricSession(token);
  };

  // Tenter de se connecter via biométrie (à appeler sur la page de Login)
  const loginWithBiometric = async (): Promise<string | null> => {
    if (!isAvailable) return null;
    
    return await BiometricService.authenticate(
      t('auth.biometricReason', 'Utilisez la biométrie pour vous connecter de façon sécurisée.'),
      t('auth.biometricLogin', 'Connexion biométrique')
    );
  };

  // Nettoyer la session biométrique
  const removeBiometric = async () => {
    if (!isAvailable) return;
    await BiometricService.clearSession();
  };

  return {
    isAvailable,
    setupBiometric,
    loginWithBiometric,
    removeBiometric
  };
};