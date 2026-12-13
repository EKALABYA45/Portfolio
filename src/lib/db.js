import dns from 'node:dns';
import mongoose from 'mongoose';

const globalCache =
  globalThis.__mongooseCache ||
  (globalThis.__mongooseCache = { conn: null, promise: null });

function sanitizeMongoError(err) {
  const raw = err?.message || 'Unable to connect to MongoDB.';
  const cleaned = raw
    .replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, '[redacted-uri]')
    .replace(/\/\/[^@\s]+@/g, '//[redacted]@');

  if (/authentication failed|bad auth/i.test(cleaned)) {
    return 'Authentication failed. Check database username or password.';
  }
  if (/ENOTFOUND|querySrv|ECONNREFUSED/i.test(cleaned)) {
    return 'DNS SRV lookup failed for MongoDB cluster host.';
  }
  if (/timed out|Server selection/i.test(cleaned)) {
    return 'Connection timed out. Check Atlas Network Access / IP whitelist.';
  }
  return cleaned.length > 140 ? `${cleaned.slice(0, 140)}...` : cleaned;
}

async function openMongooseConnection(uri) {
  const opts = {
    bufferCommands: false,
    serverSelectionTimeoutMS: 6000,
    connectTimeoutMS: 6000,
  };

  try {
    return await mongoose.connect(uri, opts);
  } catch (err) {
    const isSrvLookupFailure =
      uri.startsWith('mongodb+srv://') &&
      (err?.syscall === 'querySrv' || /querySrv/i.test(err?.message || ''));

    if (!isSrvLookupFailure) {
      throw err;
    }

    // Some local Windows/ISP resolvers refuse UDP SRV queries; retry with public DNS
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    return mongoose.connect(uri, opts);
  }
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    const err = new Error('Missing environment variable: MONGODB_URI');
    err.missingVars = ['MONGODB_URI'];
    throw err;
  }

  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  if (!globalCache.promise) {
    globalCache.promise = openMongooseConnection(uri)
      .then((m) => m)
      .catch((err) => {
        globalCache.promise = null;
        throw err;
      });
  }

  globalCache.conn = await globalCache.promise;
  return globalCache.conn;
}

export async function pingMongoDB() {
  if (!process.env.MONGODB_URI) {
    return {
      ok: false,
      status: 'Failed',
      message: 'Missing required environment variable: MONGODB_URI',
      missingVars: ['MONGODB_URI'],
    };
  }

  const startedAt = Date.now();
  try {
    const conn = await connectDB();
    await conn.connection.db.admin().ping();
    return {
      ok: true,
      status: 'Connected',
      message: `Ping succeeded (${Date.now() - startedAt} ms)`,
      missingVars: [],
    };
  } catch (err) {
    globalCache.conn = null;
    globalCache.promise = null;
    return {
      ok: false,
      status: 'Failed',
      message: sanitizeMongoError(err),
      missingVars: err?.missingVars || [],
    };
  }
}
