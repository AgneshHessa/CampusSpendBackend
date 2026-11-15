
async function testExpense() {
    try {
        // Step 1: Login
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

        if (!cookie) {
            console.log("Session cookie not received.");
            return;
        }

        // Step 2: Add transaction
        const expenseResponse = await fetch(
            "http://localhost:3000/api/expenses",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Cookie": cookie.split(";")[0]
                },
                body: JSON.stringify({
                    title: "College Canteen",
                    amount: 120,
                    transaction_type: "expense",
                    category: "Food",
                    expense_date: "2026-11-02",
                    notes: "Lunch"
                })
            }
        );

        const expenseData = await expenseResponse.json();

        console.log("Expense status:", expenseResponse.status);
        console.log("Expense response:", expenseData);

    } catch (error) {
        console.error("Test error:", error.message);
    }
}

testExpense();
