
const coinList = document.getElementById("coin-list");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");

let allCoins = [];
let currentView = "home";

let watchlist = JSON.parse(
    localStorage.getItem("watchlist") || "[]"
);

// Fetch API Data
async function getCoins() {

    try {

        coinList.innerHTML = `
            <tr>
                <td colspan="6" class="p-6 text-center">
                    Loading Coins...
                </td>
            </tr>
        `;

        const response = await fetch(
            "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false"
        );

        if (!response.ok) {
            throw new Error("API Error");
        }

        const coins = await response.json();

        allCoins = coins;

        document.getElementById("total-coins").innerText =
            allCoins.length;

        updateWatchCount();
        renderCoins();

    } catch (error) {

        console.log(error);

        coinList.innerHTML = `
            <tr>
                <td colspan="6" class="p-6 text-center text-red-400">
                    Unable to load data. Try again later.
                </td>
            </tr>
        `;

    }

}

// Display Coins
function displayCoins(coins) {

    coinList.innerHTML = "";

    if (coins.length === 0) {

        coinList.innerHTML = `
            <tr>
                <td colspan="6" class="p-6 text-center">
                    No coins found!
                </td>
            </tr>
        `;

        return;
    }

    // {
    //     {
    //         coinname: "Bitcoin",
    //             price: 20000,
    //             price_change_percentage_24h: "100",
                    IMAGE: "url: https/....",
                    symbol: "hdkjs"
    //     }
    //     {
    //         coinname: "Bitcoin",
    //             price: 20000,
    //     }
    //     {
    //         coinname: "Bitcoin",
    //             price: 20000,
    //     }
    // }

    coins.forEach((coin, index) => {

        const change =
            coin.price_change_percentage_24h || 0;

        const isSaved = watchlist.includes(coin.id);

        coinList.innerHTML += `
            <tr class="border-t border-gray-700 hover:bg-[#171e3d]">

                <td class="p-4">${index + 1}</td>

                <td class="p-4">
                    <div class="flex items-center gap-3">
                        <img src="${coin.image}"
                        class="w-8 h-8" alt="${coin.name}">

                        <div>
                            <p class="font-bold">${coin.name}</p>
                            <p class="text-gray-400 text-sm">
                                ${coin.symbol.toUpperCase()}
                            </p>
                        </div>
                    </div>
                </td>

                <td class="p-4">
                    $${coin.current_price.toLocaleString()}
                </td>

                <td class="p-4 ${change >= 0 ? 'text-green-400' : 'text-red-400'}">
                    ${change.toFixed(2)}%
                </td>

                <td class="p-4">
                    $${coin.market_cap.toLocaleString()}
                </td>

                <td class="p-4">
                    <button onclick="toggleWatchlist('${coin.id}')"
                    class="text-2xl">
                        ${isSaved ? "⭐" : "☆"}
                    </button>
                </td>

            </tr>
        `;

    });

}

// Search + Sort + View
function renderCoins() {

    let filteredCoins = [...allCoins];

    // Watchlist Filter
    if (currentView === "watchlist") {

        filteredCoins = filteredCoins.filter(coin =>
            watchlist.includes(coin.id)
        );

    }

    // Search Filter
    const searchValue = searchInput.value.toLowerCase();

    filteredCoins = filteredCoins.filter(coin =>
        coin.name.toLowerCase().includes(searchValue) ||
        coin.symbol.toLowerCase().includes(searchValue)
    );

    // Sorting
    const sortValue = sortSelect.value;

    if (sortValue === "price") {
        filteredCoins.sort((a, b) =>
            b.current_price - a.current_price
        );
    }

    else if (sortValue === "change") {
        filteredCoins.sort((a, b) =>
            (b.price_change_percentage_24h || 0) -
            (a.price_change_percentage_24h || 0)
        );
    }

    else {
        filteredCoins.sort((a, b) =>
            b.market_cap - a.market_cap
        );
    }

    displayCoins(filteredCoins);

}

// Watchlist Toggle
function toggleWatchlist(id) {

    if (watchlist.includes(id)) {

        watchlist = watchlist.filter(
            coinId => coinId !== id
        );

    } else {

        watchlist.push(id);

    }

    localStorage.setItem(
        "watchlist",
        JSON.stringify(watchlist)
    );

    updateWatchCount();
    renderCoins();

}

// Update Watchlist Count
function updateWatchCount() {

    document.getElementById("watch-count").innerText =
        watchlist.length;

}

// Change View
function showView(view) {

    currentView = view;

    document.getElementById("section-title").innerText =
        view === "home" ?
            "Top 20 Cryptocurrencies" :
            "My Watchlist";

    renderCoins();

}

// Search Event
searchInput.addEventListener("input", renderCoins);

// Sort Event
sortSelect.addEventListener("change", renderCoins);

// Start Application
getCoins();

// Refresh Data Every 60 Seconds
setInterval(getCoins, 60000);

