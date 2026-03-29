import algosdk from 'algosdk';

// Ensure tweetnacl types are resolved loosely if needed, though they exist in mostly JS.
// @ts-ignore
import nacl from 'tweetnacl';

// A static, application-specific salt used to derive the PRF seed.
// In production, this should be a stable Uint8Array specific to the CRTR protocol.
const CRTR_SALT = new TextEncoder().encode("crtr-protocol-algorand-seed-v1".padEnd(32, '0'));

/**
 * Creates a new Passkey and derives a standard Algorand EOA (Externally Owned Account)
 * from the PRF extension via FaceID/TouchID.
 * 
 * @param username The display name for the new identity.
 * @returns The instantiated algosdk.Account
 */
export async function createVolunteerWallet(username: string): Promise<algosdk.Account> {
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const userId = crypto.getRandomValues(new Uint8Array(16));

  const createOptions: PublicKeyCredentialCreationOptions = {
    challenge,
    rp: {
      name: "CRTR Oregon",
      id: window.location.hostname, // Must match the domain (e.g., app.crtr.gov)
    },
    user: {
      id: userId,
      name: username,
      displayName: username,
    },
    pubKeyCredParams: [{ alg: -7, type: "public-key" }], // ES256
    authenticatorSelection: {
      authenticatorAttachment: "platform", // Forces FaceID/TouchID/Windows Hello
      requireResidentKey: true,
      userVerification: "required",
    },
    // Request the PRF extension using our static salt
    extensions: {
      prf: {
        eval: { first: CRTR_SALT },
      },
    } as AuthenticationExtensionsClientInputs,
  };

  try {
    const credential = (await navigator.credentials.create({
      publicKey: createOptions,
    })) as PublicKeyCredential;

    // Extract the deterministic PRF seed from the authenticator
    const extensionResults = credential.getClientExtensionResults() as any;
    
    if (!extensionResults.prf || !extensionResults.prf.results.first) {
      throw new Error("Device does not support the WebAuthn PRF extension.");
    }

    const prfSeed = new Uint8Array(extensionResults.prf.results.first);

    // Map the 32-byte PRF seed directly to an Algorand Ed25519 Keypair
    const keyPair = nacl.sign.keyPair.fromSeed(prfSeed);
    
    // Convert to algosdk Account
    // Assuming v3 allows encoding via normal byte handling or encodeAddress.
    const account: algosdk.Account = {
      addr: new algosdk.Address(keyPair.publicKey),
      sk: keyPair.secretKey,
    };

    // Store the credential.id locally so we know WHICH passkey to invoke when they return.
    // IndexedDB wrapper or subtle crypto should be used here if persistent, but for now
    // as per transcript, we store standard base64 representation.
    // DO NOT store the `sk` private key anywhere.
    const b64 = btoa(String.fromCharCode(...new Uint8Array(credential.rawId)));
    // In actual implementation we use indexedDB instead of localstorage for credential ID.
    // Example: await idb.put('credentials', b64);
    console.debug('Stored credential ID:', b64);
    
    return account;

  } catch (error) {
    console.error("Passkey generation failed:", error);
    // Legacy generic fallback would be invoked here.
    throw error;
  }
}

/**
 * Re-authenticates using an existing Passkey, leveraging the PRF extension 
 * to re-derive the Account entirely in volatile memory.
 * 
 * @param credentialId - (Optional) The specific credential to use for evaluation.
 * @returns The reconstituted algosdk.Account.
 */
export async function authenticateVolunteer(credentialId?: Uint8Array): Promise<algosdk.Account> {
  const challenge = crypto.getRandomValues(new Uint8Array(32));

  const getOptions: PublicKeyCredentialRequestOptions = {
    challenge,
    rpId: window.location.hostname,
    userVerification: "required",
    // Add known credential ID if we have it pinned in local db, else it prompts user choice
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    allowCredentials: credentialId ? [{ id: credentialId as any, type: "public-key" }] : [],
    
    // Evaluate the same logic
    extensions: {
      prf: {
        eval: { first: CRTR_SALT },
      },
    } as AuthenticationExtensionsClientInputs,
  };

  try {
    const assertion = (await navigator.credentials.get({
      publicKey: getOptions,
    })) as PublicKeyCredential;

    const extensionResults = assertion.getClientExtensionResults() as any;

    if (!extensionResults.prf || !extensionResults.prf.results.first) {
      throw new Error("Device does not support the WebAuthn PRF extension.");
    }

    const prfSeed = new Uint8Array(extensionResults.prf.results.first);
    const keyPair = nacl.sign.keyPair.fromSeed(prfSeed);
    
    const account: algosdk.Account = {
      addr: new algosdk.Address(keyPair.publicKey),
      sk: keyPair.secretKey,
    };

    return account;
  } catch (error) {
    console.error("Passkey authentication failed:", error);
    throw error;
  }
}
