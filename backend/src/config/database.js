import mongoose from 'mongoose';
import { MongoClient } from 'mongodb';
import { env } from './env.js';
import { logger } from './logger.js';

function normalizeMongoUri(uri) {
  let parsed;
  let driverHost;
  try {
    parsed = new URL(uri);
    driverHost = new MongoClient(uri).options.srvHost;
  } catch {
    throw new Error('MONGO_URI is invalid; verify the Atlas connection string format');
  }

  if (parsed.protocol !== 'mongodb+srv:' || driverHost === parsed.hostname) return uri;

  // Atlas passwords sometimes contain URI-reserved characters. Encode the existing
  // user info in memory so the driver sees the intended SRV hostname; never rewrite .env.
  const schemeEnd = uri.indexOf('://') + 3;
  const hostMarker = `@${parsed.hostname}`;
  const hostStart = uri.lastIndexOf(hostMarker);
  const rawAuth = hostStart >= schemeEnd ? uri.slice(schemeEnd, hostStart) : '';
  const credentialSeparator = rawAuth.indexOf(':');
  if (!rawAuth || credentialSeparator < 1 || parsed.port) {
    throw new Error('MONGO_URI is invalid; URL-encode Atlas credentials and omit ports from mongodb+srv URIs');
  }

  const encodeCredential = (value) => encodeURIComponent(value).replace(/%25([0-9a-f]{2})/gi, '%$1');
  const normalized = `${uri.slice(0, schemeEnd)}${encodeCredential(rawAuth.slice(0, credentialSeparator))}:${encodeCredential(rawAuth.slice(credentialSeparator + 1))}@${parsed.hostname}${uri.slice(hostStart + hostMarker.length)}`;
  try {
    if (new MongoClient(normalized).options.srvHost !== parsed.hostname) throw new Error();
  } catch {
    throw new Error('MONGO_URI credentials could not be parsed safely; URL-encode the username and password');
  }
  return normalized;
}

export async function connectDatabase(uri = env.MONGO_URI, { dbName = 'cloudops', serverSelectionTimeoutMS = 10000 } = {}) {
  if (!uri) throw new Error('MONGO_URI is required to connect to MongoDB');
  mongoose.connection.on('connected', () => logger.info('MongoDB connection established'));
  mongoose.connection.on('error', (error) => logger.error('MongoDB connection error', { errorType: error.name, code: error.code }));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB connection disconnected'));
  await mongoose.connect(normalizeMongoUri(uri), { dbName, serverSelectionTimeoutMS });
  await mongoose.connection.db.admin().ping();
  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
