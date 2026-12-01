
"use strict";

// ======================================
// 1. GET HTML ELEMENTS
// ======================================

const budgetInput = document.getElementById("budget");
const itemsContainer = document.getElementById("items-container");
const addItemButton = document.getElementById("add-item");
const solveButton = document.getElementById("solve-btn");
const errorMessage = document.getElementById("error-message");
const resultSection = document.getElementById("result");

let selectedAlgorithm = "Brute Force";

// ======================================
// 2. ADD NEW ITEM
// ======================================

addItemButton.addEventListener("click", function () {

    const row = document.createElement("div");

    row.className = "item-row";

    row.innerHTML = `
        <input type="text" placeholder="Item Name" class="item-name">
        <input type="number" placeholder="Cost" class="item-cost">
        <input type="number" placeholder="Value" class="item-value">
    `;

    itemsContainer.appendChild(row);
});

// ======================================
// 3. VALIDATE INPUT
// ======================================

function getItems() {

    const budgetText = budgetInput.value;
    const budget = Number(budgetText);

    const rows = document.querySelectorAll(".item-row");

    if (
        budgetText === "" ||
        !Number.isSafeInteger(budget) ||
        budget <= 0
    ) {
        showError("Please enter a valid positive whole-number budget!");
        return null;
    }

    if (rows.length === 0) {
        showError("Please add at least one item!");
        return null;
    }

    if (budget * rows.length > 2000000) {
        showError("Budget is too large for this demonstration. Enter a smaller budget.");
        return null;
    }

    const items = [];

    for (const row of rows) {

        const name = row.querySelector(".item-name").value.trim();

        const costText = row.querySelector(".item-cost").value;
        const valueText = row.querySelector(".item-value").value;

        const cost = Number(costText);
        const value = Number(valueText);

        if (
            name === "" ||
            costText === "" ||
            valueText === "" ||
            !Number.isSafeInteger(cost) ||
            !Number.isSafeInteger(value) ||
            cost <= 0 ||
            value <= 0
        ) {
            showError("Please enter valid details for every item!");
            return null;
        }

        items.push({
            name: name,
            cost: cost,
            value: value
        });
    }

    errorMessage.textContent = "";

    return {
        budget: budget,
        items: items
    };
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.color = "red";
}

// ======================================
// 4. BRUTE FORCE ALGORITHM
// ======================================

function bruteForce(items, budget) {

    let bestValue = 0;
    let bestItems = [];

    function explore(index, cost, value, chosen) {

        if (cost > budget) {
            return;
        }

        if (value > bestValue) {
            bestValue = value;
            bestItems = [...chosen];
        }

        if (index === items.length) {
            return;
        }

        // Exclude current item
        explore(index + 1, cost, value, chosen);

        // Include current item
        chosen.push(items[index]);

        explore(
            index + 1,
            cost + items[index].cost,
            value + items[index].value,
            chosen
        );

        chosen.pop();
    }

    explore(0, 0, 0, []);

    return {
        bestValue,
        bestItems
    };
}

// ======================================
// 5. GREEDY ALGORITHM
// ======================================

function greedy(items, budget) {

    const sortedItems = [...items].sort(
        (a, b) => (b.value / b.cost) - (a.value / a.cost)
    );

    let totalCost = 0;
    let totalValue = 0;

    const selectedItems = [];

    for (const item of sortedItems) {

        if (totalCost + item.cost <= budget) {

            totalCost += item.cost;
            totalValue += item.value;

            selectedItems.push(item);
        }
    }

    return {
        bestValue: totalValue,
        bestItems: selectedItems
    };
}

// ======================================
// 6. DYNAMIC PROGRAMMING ALGORITHM
// ======================================

function dynamicProgramming(items, budget) {

    const n = items.length;

    const dp = Array.from(
        { length: n + 1 },
        () => Array(budget + 1).fill(0)
    );

    for (let i = 1; i <= n; i++) {

        for (let w = 0; w <= budget; w++) {

            dp[i][w] = dp[i - 1][w];

            if (items[i - 1].cost <= w) {

                const includeValue =
                    items[i - 1].value +
                    dp[i - 1][w - items[i - 1].cost];

                dp[i][w] = Math.max(
                    dp[i][w],
                    includeValue
                );
            }
        }
    }

    let remainingBudget = budget;

    const selectedItems = [];

    for (let i = n; i > 0; i--) {

        if (dp[i][remainingBudget] !== dp[i - 1][remainingBudget]) {

            selectedItems.push(items[i - 1]);

            remainingBudget -= items[i - 1].cost;
        }
    }

    return {
        bestValue: dp[n][budget],
        bestItems: selectedItems
    };
}

// ======================================
// 7. BACKTRACKING ALGORITHM
// ======================================

function backtracking(items, budget) {

    let bestValue = 0;
    let bestItems = [];

    function search(index, cost, value, chosen) {

        if (cost > budget) {
            return;
        }

        if (value > bestValue) {

            bestValue = value;
            bestItems = [...chosen];
        }

        if (index === items.length) {
            return;
        }

        // Exclude item
        search(index + 1, cost, value, chosen);

        // Include item
        chosen.push(items[index]);

        search(
            index + 1,
            cost + items[index].cost,
            value + items[index].value,
            chosen
        );

        chosen.pop();
    }

    search(0, 0, 0, []);

    return {
        bestValue,
        bestItems
    };
}

// ======================================
// 8. ALGORITHM EXPLANATIONS
// ======================================

const algorithmInfo = {

    "Brute Force": {
        time: "O(2^n)",
        space: "O(n)",
        explanation:
            "Step 1: Start with an empty selection. Step 2: Try including and excluding each item. Step 3: Reject combinations exceeding the budget. Step 4: Select the valid combination with maximum value."
    },

    "Greedy": {
        time: "O(n log n)",
        space: "O(n)",
        explanation:
            "Step 1: Calculate each item's value-to-cost ratio. Step 2: Sort items by highest ratio. Step 3: Select each item if it fits the remaining budget. Step 4: Display the selected items. Greedy is a heuristic and is not guaranteed to find the optimal 0/1 Knapsack solution."
    },

    "Dynamic Programming": {
        time: "O(n × W)",
        space: "O(n × W)",
        explanation:
            "Step 1: Create a DP table. Step 2: Consider each item and budget capacity. Step 3: Compare including and excluding the item. Step 4: Reconstruct the combination with maximum value."
    },

    "Backtracking": {
        time: "O(2^n)",
        space: "O(n)",
        explanation:
            "Step 1: Start with the first item. Step 2: Explore including or excluding it. Step 3: Stop branches that exceed the budget. Step 4: Remember the best valid combination."
    }
};

// ======================================
// 9. DISPLAY RESULTS
// ======================================

function displayResults(result, budget, algorithm) {

    const totalCost = result.bestItems.reduce(
        (sum, item) => sum + item.cost,
        0
    );

    const info = algorithmInfo[algorithm];

    const itemList = result.bestItems.length > 0
        ? result.bestItems.map(item =>
            `<li>${escapeHTML(item.name)} - Cost: ₹${item.cost}, Value: ₹${item.value}</li>`
        ).join("")
        : "<li>No items selected</li>";

    resultSection.innerHTML = `
        <h2>${algorithm} Results</h2>

        <h1>Maximum Value: ₹${result.bestValue}</h1>

        <p><strong>Total Cost:</strong> ₹${totalCost}</p>

        <p><strong>Remaining Budget:</strong> ₹${budget - totalCost}</p>

        <h3>Selected Items</h3>

        <ul style="list-style-position: inside;">
            ${itemList}
        </ul>

        <hr>

        <h3>How This Algorithm Works</h3>

        <p>${info.explanation}</p>

        <h3>Time Complexity</h3>

        <p>${info.time}</p>

        <h3>Space Complexity</h3>

        <p>${info.space}</p>
    `;

    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// ======================================
// 10. PROTECT ITEM NAMES
// ======================================

function escapeHTML(text) {

    return text.replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"

    })[character]);
}

// ======================================
// 11. SOLVE PROBLEM
// ======================================

function solveProblem() {

    try {

        const data = getItems();

        if (!data) {
            return;
        }

        const { budget, items } = data;

        let result;

        if (selectedAlgorithm === "Brute Force") {
            result = bruteForce(items, budget);
        }

        else if (selectedAlgorithm === "Greedy") {
            result = greedy(items, budget);
        }

        else if (selectedAlgorithm === "Dynamic Programming") {
            result = dynamicProgramming(items, budget);
        }

        else if (selectedAlgorithm === "Backtracking") {
            result = backtracking(items, budget);
        }

        displayResults(result, budget, selectedAlgorithm);

        errorMessage.textContent = "";

    } catch (error) {

        console.error("SmartPack Error:", error);

        showError("Something went wrong. Please check your inputs and try again.");
    }
}

// ======================================
// 12. SOLVE BUTTON
// ======================================

solveButton.addEventListener("click", solveProblem);

// ======================================
// 13. ALGORITHM SELECTION BUTTONS
// ======================================

const algorithmButtons = document.querySelectorAll(
    ".algorithm-buttons button"
);

algorithmButtons.forEach(button => {

    button.addEventListener("click", function () {

        selectedAlgorithm = this.textContent.trim();

        solveProblem();

    });
});

console.log("SmartPack JavaScript loaded successfully!");
