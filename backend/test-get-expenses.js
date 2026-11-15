
async function testGetExpenses() {
    try {
        // Login first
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

        if (!loginResponse.ok) {
            console.log("Login failed:", loginData);
            return;
        }

        const cookie = loginResponse.headers.get("set-cookie");

        // Retrieve transactions
        const response = await fetch(
            "http://localhost:3000/api/expenses",
            {
                headers: {
                    "Cookie": cookie.split(";")[0]
                }
            }
        );

        const data = await response.json();

        console.log("GET status:", response.status);
        console.log("Transactions:", data);

    } catch (error) {
        console.error("Error:", error.message);
    }
}

testGetExpenses();
