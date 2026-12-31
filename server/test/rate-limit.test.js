const test = require("node:test");
const { assert, request } = require("./helpers");

test("login is limited to ten requests per fifteen minutes without limiting registration", async () => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const response = await request("/api/auth/login", {
      method: "POST",
      body: {}
    });
    assert.equal(response.status, 400, `login attempt ${attempt + 1} should reach validation`);
  }

  const blockedLogin = await request("/api/auth/login", {
    method: "POST",
    body: {}
  });
  assert.equal(blockedLogin.status, 429);
  assert.match(blockedLogin.data.message, /Too many login attempts/i);

  const registration = await request("/api/auth/register", {
    method: "POST",
    body: {}
  });
  assert.equal(registration.status, 400);
});
