/**
 * Social Authentication Service
 * Handles Sign in with Apple and Google
 */

import * as AppleAuthentication from 'expo-apple-authentication';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  provider: 'apple' | 'google';
  profilePicture?: string;
  createdAt: number;
}

export interface AuthResult {
  success: boolean;
  user?: AuthUser;
  error?: string;
  token?: string;
}

/**
 * Check if Apple authentication is available
 */
export async function isAppleAuthenticationAvailable(): Promise<boolean> {
  try {
    return await AppleAuthentication.isAvailableAsync();
  } catch (error) {
    console.error('Error checking Apple authentication availability:', error);
    return false;
  }
}

/**
 * Sign in with Apple
 */
export async function signInWithApple(): Promise<AuthResult> {
  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    if (!credential.email) {
      return {
        success: false,
        error: 'Email not provided by Apple',
      };
    }

    const user: AuthUser = {
      id: credential.user,
      email: credential.email,
      name: `${credential.fullName?.givenName || ''} ${credential.fullName?.familyName || ''}`.trim(),
      provider: 'apple',
      createdAt: Date.now(),
    };

    return {
      success: true,
      user,
      token: credential.identityToken || undefined,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Apple authentication error:', error);
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * Sign in with Google
 */
export async function signInWithGoogle(
  clientId: string,
  redirectUri: string
): Promise<AuthResult> {
  try {
    const [request, response, promptAsync] = Google.useAuthRequest({
      clientId,
      redirectUri,
    });

    if (!request) {
      return {
        success: false,
        error: 'Google authentication not configured',
      };
    }

    const result = await promptAsync();

    if (result?.type !== 'success') {
      return {
        success: false,
        error: 'Authentication cancelled',
      };
    }

    if (!result.authentication?.accessToken) {
      return {
        success: false,
        error: 'No access token received',
      };
    }

    // Fetch user info from Google
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${result.authentication.accessToken}` },
    });

    if (!userInfoResponse.ok) {
      return {
        success: false,
        error: 'Failed to fetch user info',
      };
    }

    const userInfo = await userInfoResponse.json();

    const user: AuthUser = {
      id: userInfo.id,
      email: userInfo.email,
      name: userInfo.name,
      provider: 'google',
      profilePicture: userInfo.picture,
      createdAt: Date.now(),
    };

    return {
      success: true,
      user,
      token: result.authentication.accessToken,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Google authentication error:', error);
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * Sign out user
 */
export async function signOut(): Promise<void> {
  try {
    // TODO: Revoke tokens if needed
    console.log('[Auth] User signed out');
  } catch (error) {
    console.error('Error signing out:', error);
  }
}

/**
 * Refresh authentication token
 */
export async function refreshAuthToken(token: string): Promise<AuthResult> {
  try {
    // TODO: Implement token refresh logic
    return {
      success: true,
      token,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * Verify authentication token
 */
export async function verifyAuthToken(token: string): Promise<boolean> {
  try {
    // TODO: Implement token verification logic
    return !!token;
  } catch (error) {
    console.error('Error verifying token:', error);
    return false;
  }
}
