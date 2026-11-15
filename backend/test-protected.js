
async function testProtectedRoute() {
    try {
        // First, log in
        const loginResponse = await fetch(
            "http://localhost:3000/api/auth/login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: "teststudent@example.com",
                    password: "Student@123456"
                })
            }
        );

        const loginData = await loginResponse.json();

        console.log("Login status:", loginResponse.status);
        console.log("Login response:", loginData);

        if (!loginResponse.ok) {
            return;
        }

        // Get the session cookie
        const cookie = loginResponse.headers.get("set-cookie");

        if (!cookie) {
            console.log("No session cookie received.");
            return;
        }

        // Access protected route using the cookie
        const protectedResponse = await fetch(
            "http://localhost:3000/api/protected",
            {
                headers: {
                    "Cookie": cookie.split(";")[0]
                }
            }
        );

        const protectedData = await protectedResponse.json();

        console.log("Protected route status:", protectedResponse.status);
        console.log("Protected route response:", protectedData);

    } catch (error) {
        console.error("Test error:", error.message);
    }
}

testProtectedRoute();
