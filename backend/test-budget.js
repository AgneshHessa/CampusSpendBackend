async function testBudget() {
    try {
        // Login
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

        // Save monthly budget
        const saveResponse = await fetch(
            "http://localhost:3000/api/budgets/monthly",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Cookie": cookie
                },
                body: JSON.stringify({
                    month_start: "2026-11-01",
                    amount: 5000
                })
            }
        );

        const savedData = await saveResponse.json();

        console.log("SAVE status:", saveResponse.status);
        console.log("Saved budget:", savedData);

        // Retrieve monthly budget
        const getResponse = await fetch(
            "http://localhost:3000/api/budgets/monthly?month_start=2026-11-01",
            {
                method: "GET",
                headers: {
                    "Cookie": cookie
                }
            }
        );

        const retrievedData = await getResponse.json();

        console.log("GET status:", getResponse.status);
        console.log("Retrieved budget:", retrievedData);

    } catch (error) {
        console.error("Error:", error.message);
    }
}

testBudget();