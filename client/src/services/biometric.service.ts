import { NativeBiometric } from 'capacitor-native-biometric';

// Identifiants pour le coffre-fort sécurisé (Keychain / Keystore)
const SERVER_KEY = 'quantum_bluff_secure_storage';
const USERNAME_KEY = 'session_token';

export const BiometricService = {
  /**
   * Vérifie si la biométrie est disponible et configurée sur l'appareil
   */
  isAvailable: async (): Promise<boolean> => {
    try {
      const result = await NativeBiometric.isAvailable();
      return result.isAvailable;
    } catch (e) {
      console.warn("Biométrie non disponible sur cet appareil", e);
      return false;
    }
  },

  /**
   * Enregistre le token de manière sécurisée (après une vérification biométrique optionnelle)
   */
  setupBiometricSession: async (token: string): Promise<boolean> => {
    try {
      // Stocke le token en toute sécurité dans l'enclave matérielle de l'appareil
      await NativeBiometric.setCredentials({
        username: USERNAME_KEY,
        password: token,
        server: SERVER_KEY,
      });
      return true;
    } catch (error) {
      console.error("Erreur lors de l'enregistrement biométrique", error);
      return false;
    }
  },

  /**
   * Lance le prompt biométrique (Empreinte/FaceID) et récupère le token de session si succès
   */
  authenticate: async (reason: string, title: string): Promise<string | null> => {
    try {
      const verified = await NativeBiometric.verifyIdentity({
        reason: reason,
        title: title,
      });

      if (verified) {
        const credentials = await NativeBiometric.getCredentials({
          server: SERVER_KEY,
        });
        return credentials.password; // Le token est retourné
      }
      return null;
    } catch (error: any) {
      // Ne pas polluer la console si l'utilisateur a simplement annulé l'opération
      const userCancelledErrors = ['BIOMETRIC_CANCELLED_BY_USER', 'BIOMETRIC_DISMISSED', 'BIOMETRIC_PIN_FALLBACK_CANCELLED'];
      if (!userCancelledErrors.includes(error?.code)) {
        console.error("Échec de l'authentification biométrique", error);
      }
      return null;
    }
  },

  /**
   * Supprime le token sécurisé (à appeler lors d'une déconnexion manuelle)
   */
  clearSession: async () => {
    try {
      await NativeBiometric.deleteCredentials({ server: SERVER_KEY });
    } catch (error) {
      console.error("Erreur lors de la suppression des credentials biométriques", error);
    }
  }
};