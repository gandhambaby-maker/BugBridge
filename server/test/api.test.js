const test = require("node:test");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
  assert,
  createBug,
  createLegacyBug,
  newCredentials,
  registerUser,
  request,
  User
} = require("./helpers");

test("registration validates input, hashes passwords, rejects duplicates, and supports login", async () => {
  const missingFields = await request("/api/auth/register", {
    method: "POST",
    body: { email: "missing@bugbridge.test" }
  });
  assert.equal(missingFields.status, 400);

  const shortPassword = await request("/api/auth/register", {
    method: "POST",
    body: { name: "Test", email: "short@bugbridge.test", password: "12345" }
  });
  assert.equal(shortPassword.status, 400);

  const registration = await registerUser();
  assert.equal(registration.status, 201);
  assert.ok(registration.data.token);
  assert.equal("password" in registration.data.user, false);
  assert.equal(jwt.verify(registration.data.token, process.env.JWT_SECRET).id, registration.data.user.id);

  const storedUser = await User.findById(registration.data.user.id).select("+password");
  assert.ok(storedUser.password);
  assert.notEqual(storedUser.password, registration.credentials.password);
  assert.equal(await bcrypt.compare(registration.credentials.password, storedUser.password), true);

  const duplicate = await request("/api/auth/register", {
    method: "POST",
    body: registration.credentials
  });
  assert.equal(duplicate.status, 409);

  const login = await request("/api/auth/login", {
    method: "POST",
    body: {
      email: registration.credentials.email.toUpperCase(),
      password: registration.credentials.password
    }
  });
  assert.equal(login.status, 200);
  assert.ok(login.data.token);

  const invalidLogin = await request("/api/auth/login", {
    method: "POST",
    body: { email: registration.credentials.email, password: "wrong-password" }
  });
  assert.equal(invalidLogin.status, 401);
});

test("bug routes require a valid bearer token", async () => {
  assert.equal((await request("/api/bugs")).status, 401);
  assert.equal((await request("/api/bugs", { token: "invalid-token" })).status, 401);
});

test("bug CRUD supports create, read, update, resolve, and owner deletion", async () => {
  const user = await registerUser();
  const created = await createBug(user.data.token);
  assert.equal(created.status, 201);
  assert.equal(created.data.createdBy, user.data.user.id);

  const list = await request("/api/bugs", { token: user.data.token });
  assert.equal(list.status, 200);
  assert.ok(list.data.some((bug) => bug._id === created.data._id));

  const updated = await request(`/api/bugs/${created.data._id}`, {
    method: "PUT",
    token: user.data.token,
    body: { title: "Updated test bug" }
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.title, "Updated test bug");

  const resolved = await request(`/api/bugs/${created.data._id}`, {
    method: "PUT",
    token: user.data.token,
    body: { status: "Resolved" }
  });
  assert.equal(resolved.status, 200);
  assert.equal(resolved.data.status, "Resolved");

  const deleted = await request(`/api/bugs/${created.data._id}`, {
    method: "DELETE",
    token: user.data.token
  });
  assert.equal(deleted.status, 200);
});

test("bug create and update enforce field validation and ignore protected fields", async () => {
  const user = await registerUser();
  const invalidTitle = await createBug(user.data.token, { title: "No" });
  assert.equal(invalidTitle.status, 400);

  const invalidDescription = await createBug(user.data.token, { description: "Too short" });
  assert.equal(invalidDescription.status, 400);

  const invalidSeverity = await createBug(user.data.token, { severity: "Urgent" });
  assert.equal(invalidSeverity.status, 400);

  const created = await createBug(user.data.token);
  assert.equal(created.status, 201);

  const invalidUpdate = await request(`/api/bugs/${created.data._id}`, {
    method: "PUT",
    token: user.data.token,
    body: { title: "x" }
  });
  assert.equal(invalidUpdate.status, 400);

  const protectedFieldUpdate = await request(`/api/bugs/${created.data._id}`, {
    method: "PUT",
    token: user.data.token,
    body: { createdBy: "000000000000000000000001", title: "Still owned" }
  });
  assert.equal(protectedFieldUpdate.status, 200);
  assert.equal(protectedFieldUpdate.data.createdBy, user.data.user.id);
});

test("users cannot mutate another user's bugs", async () => {
  const owner = await registerUser();
  const otherUser = await registerUser();
  const created = await createBug(owner.data.token);

  const otherUserUpdate = await request(`/api/bugs/${created.data._id}`, {
    method: "PUT",
    token: otherUser.data.token,
    body: { title: "Unauthorized update" }
  });
  assert.equal(otherUserUpdate.status, 403);

  const otherUserResolve = await request(`/api/bugs/${created.data._id}`, {
    method: "PUT",
    token: otherUser.data.token,
    body: { status: "Resolved" }
  });
  assert.equal(otherUserResolve.status, 403);

  const otherUserDelete = await request(`/api/bugs/${created.data._id}`, {
    method: "DELETE",
    token: otherUser.data.token
  });
  assert.equal(otherUserDelete.status, 403);

  const stillOwned = await request(`/api/bugs/${created.data._id}`, {
    method: "PUT",
    token: owner.data.token,
    body: { title: "Owner can still update" }
  });
  assert.equal(stillOwned.status, 200);
});

test("legacy bugs remain readable, can be atomically claimed, and cannot be deleted unclaimed", async () => {
  const firstUser = await registerUser();
  const secondUser = await registerUser();
  const legacyBug = await createLegacyBug();

  const secondUsersList = await request("/api/bugs", { token: secondUser.data.token });
  assert.equal(secondUsersList.status, 200);
  assert.ok(secondUsersList.data.some((bug) => bug._id === legacyBug._id.toString()));

  const unclaimedDelete = await request(`/api/bugs/${legacyBug._id}`, {
    method: "DELETE",
    token: secondUser.data.token
  });
  assert.equal(unclaimedDelete.status, 403);

  const claim = await request(`/api/bugs/${legacyBug._id}`, {
    method: "PUT",
    token: firstUser.data.token,
    body: { status: "Resolved" }
  });
  assert.equal(claim.status, 200);
  assert.equal(claim.data.createdBy, firstUser.data.user.id);

  const secondUserUpdate = await request(`/api/bugs/${legacyBug._id}`, {
    method: "PUT",
    token: secondUser.data.token,
    body: { title: "Cannot change claimed legacy bug" }
  });
  assert.equal(secondUserUpdate.status, 403);

  const firstUserDelete = await request(`/api/bugs/${legacyBug._id}`, {
    method: "DELETE",
    token: firstUser.data.token
  });
  assert.equal(firstUserDelete.status, 200);
});

test("malformed and missing bug IDs return client errors", async () => {
  const user = await registerUser();

  const malformedUpdate = await request("/api/bugs/not-an-object-id", {
    method: "PUT",
    token: user.data.token,
    body: { title: "Valid title" }
  });
  assert.equal(malformedUpdate.status, 400);

  const malformedDelete = await request("/api/bugs/not-an-object-id", {
    method: "DELETE",
    token: user.data.token
  });
  assert.equal(malformedDelete.status, 400);

  const missingBug = await request("/api/bugs/000000000000000000000001", {
    method: "PUT",
    token: user.data.token,
    body: { title: "Valid title" }
  });
  assert.equal(missingBug.status, 404);
});
