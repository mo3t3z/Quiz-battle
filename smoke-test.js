import http from "http";

const PORT = process.env.SMOKE_PORT || 8080;
const HOST = "localhost";
const BASE_URL = `http://${HOST}:${PORT}`;

const tests = [];

function makeRequest(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    }).on("error", reject);
  });
}

async function runTests() {
  console.log("\n🧪 Starting Smoke Tests...\n");
  console.log(`Testing: ${BASE_URL}\n`);

  try {
    // Test 1: Server is running
    console.log("1️⃣  Testing if server is running...");
    const test1 = await makeRequest(BASE_URL);
    const serverRunning = test1.status === 200;
    tests.push({
      name: "Server is running",
      passed: serverRunning,
      status: test1.status,
    });
    console.log(serverRunning ? "   ✅ Server is running (200)" : `   ❌ Server returned ${test1.status}`);

    // Test 2: index.html is served
    console.log("2️⃣  Testing if index.html is served...");
    const indexHtml = test1.body.includes("<!DOCTYPE html") || test1.body.includes("<html");
    tests.push({
      name: "index.html is served",
      passed: indexHtml,
      size: test1.body.length,
    });
    console.log(indexHtml ? `   ✅ HTML served (${test1.body.length} bytes)` : "   ❌ HTML not found");

    // Test 3: React app is loaded
    console.log("3️⃣  Testing if React app is loaded...");
    const reactLoaded = test1.body.includes("root") || test1.body.includes("main.jsx");
    tests.push({
      name: "React app is loaded",
      passed: reactLoaded,
    });
    console.log(reactLoaded ? "   ✅ React app detected" : "   ❌ React app not found");

    // Test 4: CSS assets
    console.log("4️⃣  Testing if CSS assets are served...");
    const cssMatch = test1.body.match(/\/assets\/[^"]*\.css/);
    tests.push({
      name: "CSS assets are served",
      passed: !!cssMatch,
      file: cssMatch ? cssMatch[0] : "none",
    });
    console.log(cssMatch ? `   ✅ CSS found: ${cssMatch[0]}` : "   ❌ CSS not found");

    // Test 5: JavaScript assets
    console.log("5️⃣  Testing if JS assets are served...");
    const jsMatch = test1.body.match(/\/assets\/[^"]*\.js/);
    tests.push({
      name: "JavaScript assets are served",
      passed: !!jsMatch,
      file: jsMatch ? jsMatch[0] : "none",
    });
    console.log(jsMatch ? `   ✅ JS found: ${jsMatch[0]}` : "   ❌ JS not found");

    // Test 6: SPA routing - /login
    console.log("6️⃣  Testing SPA routing (/login)...");
    const test6 = await makeRequest(`${BASE_URL}/login`);
    const routingLogin = test6.status === 200;
    tests.push({
      name: "SPA routing works (/login)",
      passed: routingLogin,
      status: test6.status,
    });
    console.log(routingLogin ? "   ✅ /login route works" : `   ❌ /login returned ${test6.status}`);

    // Test 7: SPA routing - /play
    console.log("7️⃣  Testing SPA routing (/play)...");
    const test7 = await makeRequest(`${BASE_URL}/play`);
    const routingPlay = test7.status === 200;
    tests.push({
      name: "SPA routing works (/play)",
      passed: routingPlay,
      status: test7.status,
    });
    console.log(routingPlay ? "   ✅ /play route works" : `   ❌ /play returned ${test7.status}`);

    // Test 8: SPA routing - /register
    console.log("8️⃣  Testing SPA routing (/register)...");
    const test8 = await makeRequest(`${BASE_URL}/register`);
    const routingRegister = test8.status === 200;
    tests.push({
      name: "SPA routing works (/register)",
      passed: routingRegister,
      status: test8.status,
    });
    console.log(routingRegister ? "   ✅ /register route works" : `   ❌ /register returned ${test8.status}`);

    // Summary
    const passedCount = tests.filter((t) => t.passed).length;
    const totalTests = tests.length;

    console.log("\n" + "=".repeat(50));
    console.log(` Summary: ${passedCount}/${totalTests} tests passed`);
    console.log("=".repeat(50) + "\n");

    if (passedCount === totalTests) {
      console.log("✅ All tests passed! Application is working correctly.\n");
      process.exit(0);
    } else {
      console.log("⚠️  Some tests failed. Please check the application.\n");
      process.exit(1);
    }
  } catch (error) {
    console.error("❌ Fatal error during testing:", error.message);
    process.exit(1);
  }
}

runTests();
