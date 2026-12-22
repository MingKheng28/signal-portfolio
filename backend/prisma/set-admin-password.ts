/**
 * Sets the owner's stored password to ADMIN_PASSWORD and signs out every session.
 * The seed only hashes the password when it first creates the owner, so run this
 * after rotating ADMIN_PASSWORD:  npm run admin:password --workspace backend
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const DEFAULT_ADMIN_PASSWORD = 'ChangeMe!2026';

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!email) throw new Error('ADMIN_EMAIL is not set');
  if (password === DEFAULT_ADMIN_PASSWORD || password.length < 12)
    throw new Error('ADMIN_PASSWORD must be changed from the default and be at least 12 characters');

  const prisma = new PrismaClient();
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error(`No user ${email}: run db:seed first`);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(password, 12) },
    });
    const revoked = await prisma.refreshToken.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    console.log(`Password updated for ${email}; ${revoked.count} session(s) signed out.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
