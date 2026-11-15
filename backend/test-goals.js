async function testGoals() {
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

        // Create a savings goal
        const createResponse = await fetch(
            "http://localhost:3000/api/goals",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Cookie": cookie
                },
                body: JSON.stringify({
                    goal_name: "New Laptop",
                    target_amount: 60000,
                    saved_amount: 5000,
                    target_date: "2027-06-01"
                })
            }
        );

        const createdData = await createResponse.json();

        console.log("CREATE status:", createResponse.status);
        console.log("Created goal:", createdData);

        if (!createResponse.ok) {
            return;
        }

        const goalId = createdData.goal.goal_id;

        // Retrieve savings goals
        const getResponse = await fetch(
            "http://localhost:3000/api/goals",
            {
                headers: {
                    "Cookie": cookie
                }
            }
        );

        console.log("GET status:", getResponse.status);
        console.log("All goals:", await getResponse.json());

        // Update savings progress
        const updateResponse = await fetch(
            `http://localhost:3000/api/goals/${goalId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Cookie": cookie
                },
                body: JSON.stringify({
                    saved_amount: 10000
                })
            }
        );

        console.log("UPDATE status:", updateResponse.status);
        console.log("Updated goal:", await updateResponse.json());

    } catch (error) {
        console.error("Error:", error.message);
    }
}

testGoals();