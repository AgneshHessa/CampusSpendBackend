async function testUpdateExpense() {
    try {
        // Login first
        const loginResponse = await fetch("http://localhost:3000/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: "teststudent@example.com",
                password: "Student@123456"
            })
        });

        const cookie = loginResponse.headers.get("set-cookie");

        if (!loginResponse.ok || !cookie) {
            throw new Error("Login failed");
        }

        // Update transaction
        const updateResponse = await fetch(
            "http://localhost:3000/api/expenses/1",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Cookie": cookie
                },
                body: JSON.stringify({
                    title: "College Canteen Lunch",
                    amount: 150,
                    transaction_type: "expense",
                    category: "Food",
                    expense_date: "2026-11-02",
                    notes: "Updated lunch amount"
                })
            }
        );

        const data = await updateResponse.json();

        console.log("UPDATE status:", updateResponse.status);
        console.log("Updated transaction:", data);

    } catch (error) {
        console.error("Error:", error.message);
    }
}

testUpdateExpense();