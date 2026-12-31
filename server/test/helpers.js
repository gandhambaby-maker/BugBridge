require("dotenv").config();

const assert = require("node:assert/strict");
const { after, afterEach, before } = require("node:test");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");

const TEST_DATABASE_NAME = "bugbridge_test";
const testMongoUri = process.env.TEST_MONGO_URI;

function parseMongoUri(uri, envName) {
  let parsed;

  try {
    parsed = new URL(uri);
  } catch {
    throw new Error(`${envName} must be a valid MongoDB connection URI`);
  }

  if (!["mongodb:", "mongodb+srv:"].includes(parsed.protocol)) {
    throw new Error(`${envName} must use mongodb:// or mongodb+srv://`);
  }

  const databaseName = decodeURIComponent(parsed.pathname.replace(/^\/+/, "").split("/")[0]);

  return {
    identity: `${parsed.protocol}//${parsed.host}/${databaseName}`,
    databaseName
  };
}

if (!testMongoUri) {
  throw new Error(
    `TEST_MONGO_URI is required and must point to the dedicated ${TEST_DATABASE_NAME} database`
  );
}

const testDatabase = parseMongoUri(testMongoUri, "TEST_MONGO_URI");

if (testDatabase.databaseName !== TEST_DATABASE_NAME) {
  throw new Error(`TEST_MONGO_URI must use the ${TEST_DATABASE_NAME} database`);
}

process.env.JWT_SECRET = "bugbridge-automated-tests-only-secret";

const app = require("../server");
const User = require("../models/User");
const Bug = require("../models/Bug");

if (process.env.MONGO_URI) {
  const applicationDatabase = parseMongoUri(process.env.MONGO_URI, "MONGO_URI");

  if (applicationDatabase.identity === testDatabase.identity) {
    throw new Error("TEST_MONGO_URI must not point to the application MONGO_URI database");
  }
}

const createdUserIds = new Set();
const createdBugIds = new Set();
let server;
let baseUrl;

before(async () => {
  await mongoose.connect(testMongoUri);
  server = await new Promise((resolve, reject) => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
    listener.once("error", reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterEach(async () => {
  if (createdBugIds.size) {
    await Bug.deleteMany({ _id: { $in: [...createdBugIds] } });
    createdBugIds.clear();
  }

  if (createdUserIds.size) {
    await User.deleteMany({ _id: { $in: [...createdUserIds] } });
    createdUserIds.clear();
  }
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

async function request(path, { token, method = "GET", body } = {}) {
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const responseText = await response.text();
  let data;

  try {
    data = responseText ? JSON.parse(responseText) : null;
  } catch {
    data = responseText;
  }

  return { status: response.status, data };
}

function newCredentials() {
  return {
    name: "BugBridge Test User",
    email: `test-${randomUUID()}@bugbridge.test`,
    password: "assessment-test-password"
  };
}

async function registerUser(credentials = newCredentials()) {
  const result = await request("/api/auth/register", {
    method: "POST",
    body: credentials
  });

  if (result.status === 201 && result.data.user?.id) {
    createdUserIds.add(result.data.user.id);
  }

  return { ...result, credentials };
}

async function createBug(token, overrides = {}) {
  const result = await request("/api/bugs", {
    method: "POST",
    token,
    body: {
      title: "Test bug report",
      description: "A test description long enough for validation.",
      severity: "Medium",
      ...overrides
    }
  });

  if (result.status === 201 && result.data?._id) {
    createdBugIds.add(result.data._id);
  }

  return result;
}

async function createLegacyBug(overrides = {}) {
  const bug = await Bug.create({
    title: "Legacy bug report",
    description: "A legacy description long enough for validation.",
    severity: "Low",
    ...overrides
  });
  createdBugIds.add(bug._id.toString());
  return bug;
}

module.exports = {
  assert,
  createBug,
  createLegacyBug,
  newCredentials,
  registerUser,
  request,
  User
};
