async function testProfile() {
    try {
        // 1. Login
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

        const cookie = loginResponse.headers.get("set-cookie");

        if (!loginResponse.ok || !cookie) {
            throw new Error("Login failed");
        }

        console.log("Login successful!");

        // 2. Retrieve profile
        const getResponse = await fetch(
            "http://localhost:3000/api/profile",
            {
                headers: {
                    "Cookie": cookie
                }
            }
        );

        console.log("GET status:", getResponse.status);
        console.log("Current profile:", await getResponse.json());

        // 3. Update profile
        const updateResponse = await fetch(
            "http://localhost:3000/api/profile",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Cookie": cookie
                },
                body: JSON.stringify({
                    full_name: "Test Student",
                    email: "teststudent@example.com",
                    college: "Lovely Professional University",
                    course: "BCA",
                    currency: "INR",
                    budget_reminder: true,
                    savings_reminder: true
                })
            }
        );

        console.log("UPDATE status:", updateResponse.status);
        console.log("Update response:", await updateResponse.json());

        // 4. Retrieve updated profile
        const verifyResponse = await fetch(
            "http://localhost:3000/api/profile",
            {
                headers: {
                    "Cookie": cookie
                }
            }
        );

        console.log("VERIFY status:", verifyResponse.status);
        console.log("Updated profile:", await verifyResponse.json());

    } catch (error) {
        console.error("Error:", error.message);
    }
}

testProfile();