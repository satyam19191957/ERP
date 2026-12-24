import { SetMetadata } from '@nestjs/common';

export const REQUIRED_GRANTS_KEY = 'required_grants';

export const RequireGrants = (...grants: string[]) =>
  SetMetadata(REQUIRED_GRANTS_KEY, grants);