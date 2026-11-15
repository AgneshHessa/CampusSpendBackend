async function testDeleteExpense() {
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

        // Delete transaction with ID 1
        const deleteResponse = await fetch(
            "http://localhost:3000/api/expenses/1",
            {
                method: "DELETE",
                headers: {
                    "Cookie": cookie
                }
            }
        );

        const data = await deleteResponse.json();

        console.log("DELETE status:", deleteResponse.status);
        console.log("Delete response:", data);

    } catch (error) {
        console.error("Error:", error.message);
    }
}

testDeleteExpense();