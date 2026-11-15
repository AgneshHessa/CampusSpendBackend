async function testCategoryBudget() {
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

        // Save Food budget
        const foodResponse = await fetch(
            "http://localhost:3000/api/budgets/category",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Cookie": cookie
                },
                body: JSON.stringify({
                    month_start: "2026-11-01",
                    category: "Food",
                    amount: 1500
                })
            }
        );

        console.log("Food budget status:", foodResponse.status);
        console.log("Food budget:", await foodResponse.json());

        // Save Transport budget
        const transportResponse = await fetch(
            "http://localhost:3000/api/budgets/category",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Cookie": cookie
                },
                body: JSON.stringify({
                    month_start: "2026-11-01",
                    category: "Transport",
                    amount: 1000
                })
            }
        );

        console.log("Transport budget status:", transportResponse.status);
        console.log("Transport budget:", await transportResponse.json());

        // Retrieve all category budgets
        const getResponse = await fetch(
            "http://localhost:3000/api/budgets/category?month_start=2026-11-01",
            {
                headers: {
                    "Cookie": cookie
                }
            }
        );

        console.log("GET status:", getResponse.status);
        console.log("All category budgets:", await getResponse.json());

    } catch (error) {
        console.error("Error:", error.message);
    }
}

testCategoryBudget();