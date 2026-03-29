import algosdk from 'algosdk';

export type RoleAffiliation = {
  orgId: string;
  type: 'programAdmin' | 'agency' | 'employer';
  role: 'member' | 'owner';
};

export type UserRoles = {
  isCitizen: boolean; // Always true for authenticated passkey users
  affiliations: RoleAffiliation[];
};

export class RoleService {
  private appId: number;

  constructor(appId: number) {
    this.appId = appId;
  }

  /**
   * Resolves the full Delegated RBAC profile for an Algorand Address.
   * This operates synchronously via the Algorand Node by relying on
   * box-prefix matching enabled by our compound key architecture.
   * 
   * @param userAddress The passkey-derived wallet address.
   * @param algodClient The Algorand v2 client.
   * @returns Hydrated UserRoles object detailing organizations and roles.
   */
  async resolveRoles(userAddress: string, algodClient: algosdk.Algodv2): Promise<UserRoles> {
    const roles: UserRoles = {
      isCitizen: true,
      affiliations: []
    };

    try {
      // Decode the base32 address into its raw 32-byte public key representation
      const pkBytes = algosdk.decodeAddress(userAddress).publicKey;
      
      // TealScript BoxMaps map their prefix + the provided key.
      // We declared: orgMembers = BoxMap<bytes, OrgMember>({ prefix: 'omem' })
      // We key'd via: concat(userAddress, orgId)
      // Thus, prefix = 'omem' (4 bytes) + pkBytes (32 bytes)
      const prefixStr = 'omem';
      const prefixBytes = new Uint8Array(prefixStr.length + 32);
      prefixBytes.set(new TextEncoder().encode(prefixStr), 0);
      prefixBytes.set(pkBytes, prefixStr.length);

      // 1. Fetch all boxes for the application
      const boxesResponse = await algodClient.getApplicationBoxes(this.appId).do();
      
      // Filter locally because algodClient.getApplicationBoxes doesn't support .prefix()
      const matchingBoxes = boxesResponse.boxes.filter(box => {
        if (box.name.length < prefixBytes.length) return false;
        for (let i = 0; i < prefixBytes.length; i++) {
          if (box.name[i] !== prefixBytes[i]) return false;
        }
        return true;
      });

      for (const box of matchingBoxes) {
        // Calculate where the dynamic orgId string begins: 4 + 32 = 36
        const boxNameBytes = box.name;
        const orgIdBytes = boxNameBytes.slice(36);
        const orgId = new TextDecoder().decode(orgIdBytes);
        
        // 2. Fetch the specific OrgMember box value to get the roleLevel
        // OrgMember struct: { roleLevel: uint8 }
        const memberBox = await algodClient.getApplicationBoxByName(this.appId, boxNameBytes).do();
        const roleLevel = memberBox.value[0]; // First byte represents uint8

        // 3. Hydrate the root Organization payload
        // Key: 'orgs' (4 bytes) + orgIdBytes
        const orgPrefix = new TextEncoder().encode('orgs');
        const orgBoxName = new Uint8Array(orgPrefix.length + orgIdBytes.length);
        orgBoxName.set(orgPrefix, 0);
        orgBoxName.set(orgIdBytes, orgPrefix.length);

        try {
          // Organization struct: { orgType: uint8, isActive: boolean }
          const orgBox = await algodClient.getApplicationBoxByName(this.appId, orgBoxName).do();
          
          const orgTypeByte = orgBox.value[0];
          const isActiveByte = orgBox.value[1];

          if (isActiveByte === 0) {
            console.debug(`Skipping inactive organization: ${orgId}`);
            continue;
          }

          let orgTypeStr: 'programAdmin' | 'agency' | 'employer' = 'programAdmin';
          if (orgTypeByte === 1) orgTypeStr = 'agency';
          if (orgTypeByte === 2) orgTypeStr = 'employer';

          const roleStr: 'member' | 'owner' = roleLevel === 0 ? 'owner' : 'member';

          roles.affiliations.push({
            orgId: orgId,
            type: orgTypeStr,
            role: roleStr
          });
          
        } catch (orgErr) {
          console.warn(`Organization ${orgId} payload failed to hydrate, ignoring.`);
        }
      }
    } catch (err) {
      console.error("Failed to resolve user roles via Box Storage:", err);
    }

    return roles;
  }
}
