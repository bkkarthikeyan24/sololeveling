export function getFirebaseErrorMessage(error: any): string {
  if (!error) return 'An unknown authentication error occurred.';
  
  // Extract error code if it's a FirebaseError object
  const errorCode = typeof error === 'string' 
    ? error 
    : (error.code || error.message || '');

  switch (errorCode) {
    case 'auth/invalid-email':
      return 'Invalid Email: Please check your email address format.';
    case 'auth/user-not-found':
      return 'User Not Found: No hunter is registered under this email.';
    case 'auth/wrong-password':
      return 'Incorrect Password: Check your credentials and try again.';
    case 'auth/invalid-credential':
      return 'Invalid Credentials: The credentials provided are incorrect or expired.';
    case 'auth/too-many-requests':
      return 'System Locked: Too many failed login attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network Failure: Connection timed out. Please check your internet connectivity.';
    case 'auth/internal-error':
      return 'System Error: Internal server error. Please try again.';
    case 'auth/email-already-in-use':
      return 'Account Exists: A hunter is already registered with this email.';
    case 'auth/weak-password':
      return 'Weak Password: Password must be at least 6 characters.';
    case 'auth/api-key-not-valid':
    case 'auth/invalid-api-key':
      return 'Firebase Configuration Error: The Firebase API key is invalid. Please verify the environment variables in your mobile/.env configuration.';
    case 'auth/operation-not-allowed':
      return 'Authentication Disabled: Email/Password or Google Sign-In is disabled in the Firebase Console. Please enable them.';
    default:
      // Fallback to error message, cleaning up any Firebase prefix
      const rawMsg = error.message || String(error);
      return rawMsg.replace(/^Firebase:\s*/, '');
  }
}
