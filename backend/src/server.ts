import cron from 'node-cron';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { databaseHealthy, prisma } from './lib/prisma.js';
import { getAnalytics } from './routes/github.routes.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(`Portfolio API listening on http://localhost:${env.PORT}${env.API_PREFIX}`);
  void (async () => {
    const db = await databaseHealthy();
    logger.info(db ? 'PostgreSQL connected' : 'PostgreSQL unavailable — serving bundled seed content');
    if (!env.githubTokenEnabled)
      logger.info('GITHUB_TOKEN not set — GitHub reads use the 60 req/h anonymous limit');
    if (!env.aiEnabled)
      logger.info('AI_API_KEY not set — career matching uses the deterministic local engine');
  })();
});

if (env.GITHUB_SYNC_CRON && cron.validate(env.GITHUB_SYNC_CRON)) {
  cron.schedule(env.GITHUB_SYNC_CRON, () => {
    void (async () => {
      try {
        const analytics = await getAnalytics(true);
        if (await databaseHealthy()) {
          await prisma.githubSnapshot.create({
            data: {
              username: analytics.username,
              followers: analytics.followers,
              following: analytics.following,
              publicRepos: analytics.publicRepos,
              totalStars: analytics.totalStars,
              totalForks: analytics.totalForks,
              languages: analytics.languages as never,
              specializations: analytics.specializations as never,
              activity: analytics.activity as never,
              streak: analytics.cadence as never,
              score: analytics.score as never,
            },
          });
        }
        logger.info(
          { repos: analytics.repos.length, source: analytics.source },
          'Scheduled GitHub sync complete',
        );
      } catch (err) {
        logger.warn({ err }, 'Scheduled GitHub sync failed');
      }
    })();
  });
}

async function shutdown(signal: string) {
  logger.info({ signal }, 'Shutting down gracefully');
  server.close(async () => {
    await prisma.$disconnect().catch(() => undefined);
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => logger.error({ reason }, 'Unhandled rejection'));
