
/* ========================================
   BITAR REAL ESTATE CONSULTANTS
   MAIN JAVASCRIPT FILE
   ======================================== */

"use strict";


// ========================================
// SELECT HTML ELEMENTS
// ========================================

const $ = (selector) => document.querySelector(selector);

const $$ = (selector) =>
    [...document.querySelectorAll(selector)];

const form = $("#search-form");

const price = $("#price");

const grid = $("#property-grid");

const count = $("#results-count");

const clearButton = $("#clear-filters");

const fullSearch = $("#full-search");

const agentLists = $("#agent-listings");


// ========================================
// CURRENCY FORMATTING
// ========================================

const currencies = new Intl.NumberFormat("en-US", {

    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0

});


// ========================================
// PROPERTY TYPE LABELS
// ========================================

const typeLabels = {

    house: "Single-family",

    townhouse: "Townhouse / condo",

    acreage: "Country / acreage"

};


// ========================================
// BUY AND RENT PRICE OPTIONS
// ========================================

const priceOptions = {

    buy: [
        400000,
        600000,
        1000000,
        2000000,
        4000000
    ],

    rent: [
        1500,
        2000,
        2500,
        3000,
        4000,
        5000
    ]

};


// ========================================
// HAR LINKS
// ========================================

const harSearch = {

    buy: "https://www.har.com/search/single_family_homes",

    rent: "https://www.har.com/rentals"

};

const harAgent = {

    buy: "https://www.har.com/realestatepro/forsale-by-agent/SOMAR",

    rent: "https://www.har.com/realestatepro/rent-by-agent/somar"

};


// Default search settings

let mode = "buy";

let filters = {};


// ========================================
// READ SEARCH FILTERS
// ========================================

function readFilters() {

    return {

        query: $("#query").value.trim(),

        maxPrice: Number(price.value) || 0,

        beds: Number($("#beds").value) || 0,

        baths: Number($("#baths").value) || 0,

        type: $("#type").value

    };

}


// ========================================
// NORMALIZE SEARCH TEXT
// ========================================

function normalize(value) {

    return String(value)

        .toLowerCase()

        .replace(/[^a-z0-9]+/g, " ")

        .trim();

}


// ========================================
// CHECK WHETHER A PROPERTY MATCHES
// THE USER'S SEARCH
// ========================================

function matches(property, criteria) {

    const searchable = normalize([

        property.address,

        property.city,

        "TX Texas",

        property.zip,

        property.county,

        "County",

        property.mls

    ].join(" "));


    const words = normalize(criteria.query || "")

        .split(" ")

        .filter(Boolean);


    return property.mode === mode &&

        words.every(word => searchable.includes(word)) &&

        (
            !criteria.maxPrice ||
            property.price <= criteria.maxPrice
        ) &&

        (
            !criteria.beds ||
            property.beds >= criteria.beds
        ) &&

        (
            !criteria.baths ||
            property.baths >= criteria.baths
        ) &&

        (
            !criteria.type ||
            property.type === criteria.type
        );

}


// ========================================
// CREATE HTML ELEMENTS
// ========================================

function makeElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {

        element.className = className;

    }

    if (text !== undefined) {

        element.textContent = text;

    }

    return element;

}


// ========================================
// CREATE PROPERTY CARDS
// ========================================

function makePropertyCard(property) {

    const card = makeElement(

        "article",

        "property-card"

    );


    const top = makeElement(

        "div",

        "property-top"

    );


    const label = makeElement(

        "span",

        "property-status",

        property.mode === "buy"

            ? "FOR SALE"

            : "FOR RENT"

    );


    const city = makeElement(

        "span",

        "property-city",

        property.city + ", TX"

    );


    top.append(label, city);


    const body = makeElement(

        "div",

        "property-body"

    );


    // Property type

    body.append(

        makeElement(

            "p",

            "property-type",

            typeLabels[property.type]

        )

    );


    // Property price

    body.append(

        makeElement(

            "p",

            "property-price",

            currencies.format(property.price) +

            (
                property.mode === "rent"

                ? " / mo"

                : ""
            )

        )

    );


    // Property address

    body.append(

        makeElement(

            "h3",

            "",

            property.address

        )

    );


    // City and ZIP code

    body.append(

        makeElement(

            "p",

            "property-location",

            property.city + ", TX " + property.zip

        )

    );


    // Bedrooms, bathrooms, and square footage

    const specs = makeElement(

        "div",

        "property-specs"

    );


    [

        [property.beds, "Beds"],

        [property.baths, "Baths"],

        [
            property.sqft.toLocaleString("en-US"),

            "Sq. ft."
        ]

    ].forEach(([number, label]) => {

        const item = makeElement("div");

        item.append(

            makeElement("strong", "", number),

            makeElement("span", "", label)

        );

        specs.append(item);

    });


    // Link to full HAR listing

    const link = makeElement(

        "a",

        "property-link",

        "Photos & details on HAR"

    );


    link.href = property.url;

    link.target = "_blank";

    link.rel = "noopener";


    link.setAttribute(

        "aria-label",

        "View photos and details for " +

        property.address +

        " on HAR"

    );


    body.append(specs, link);

    card.append(top, body);


    return card;

}


// ========================================
// DISPLAY SEARCH RESULTS
// ========================================

function render() {

    const results = window.properties.filter(

        property => matches(property, filters)

    );


    // Remove existing property cards

    grid.replaceChildren();


    // Display number of matching properties

    count.textContent = results.length +

        (
            results.length === 1

            ? " property"

            : " properties"
        );


    clearButton.hidden = !Object.values(filters).some(Boolean);


    // Display a message if there are no matching properties

    if (!results.length) {

        const empty = makeElement(

            "div",

            "empty"

        );


        empty.append(

            makeElement(

                "h3",

                "",

                "No featured listings match your search."

            ),

            makeElement(

                "p",

                "",

                "Try different filters, or search the full live inventory on HAR."

            )

        );


        const link = makeElement(

            "a",

            "button outline",

            mode === "buy"

                ? "Search homes for sale on HAR"

                : "Search rentals on HAR"

        );


        link.href = harSearch[mode];

        link.target = "_blank";

        link.rel = "noopener";


        empty.append(link);

        grid.append(empty);

    } else {

        results.forEach(property => {

            grid.append(makePropertyCard(property));

        });

    }

}


// ========================================
// SWITCH BETWEEN BUY AND RENT
// ========================================

function setMode(nextMode) {

    const changed = nextMode !== mode;

    mode = nextMode;


    // Update price options when the search mode changes

    if (changed) {

        price.replaceChildren(

            new Option("Any price", "")

        );


        priceOptions[mode].forEach(value => {

            price.add(

                new Option(

                    currencies.format(value),

                    String(value)

                )

            );

        });

    }


    // Update selected search tab

    $$(".tab[data-mode], .listing-tab[data-mode]")

        .forEach(button => {

            const active = button.dataset.mode === mode;

            button.classList.toggle("active", active);

            button.setAttribute(

                "aria-pressed",

                String(active)

            );

        });


    // Update links and search button

    fullSearch.href = harSearch[mode];


    $(".search-button").textContent =

        mode === "buy"

            ? "Search homes"

            : "Search rentals";


    agentLists.href = harAgent[mode];


    agentLists.textContent =

        mode === "buy"

            ? "View all Omar's listings"

            : "View all Omar's rentals";


    filters = readFilters();

    render();

}


// ========================================
// CLEAR SEARCH FILTERS
// ========================================

function resetFilters() {

    $("#query").value = "";

    price.value = "";

    $("#beds").value = "";

    $("#baths").value = "";

    $("#type").value = "";


    filters = {};


    render();

}


// ========================================
// SMOOTH SCROLLING
// ========================================

function jumpTo(id) {

    document.getElementById(id).scrollIntoView({

        behavior: window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        ).matches

            ? "auto"

            : "smooth",

        block: "start"

    });

}


// ========================================
// SEARCH FORM SUBMISSION
// ========================================

form.addEventListener("submit", event => {

    event.preventDefault();

    filters = readFilters();

    render();

    jumpTo("listings");

});


// ========================================
// BUY AND RENT TAB BUTTONS
// ========================================

$$(".tab[data-mode], .listing-tab[data-mode]")

    .forEach(button => {

        button.addEventListener("click", () => {

            setMode(button.dataset.mode);

        });

    });


// ========================================
// CLEAR FILTERS BUTTON
// ========================================

clearButton.addEventListener(

    "click",

    resetFilters

);


// ========================================
// NAVIGATION BAR SEARCH LINKS
// ========================================

$(".nav-search").addEventListener("click", () => {

    setMode("buy");

});


$$("[data-nav-mode]").forEach(link => {

    link.addEventListener("click", () => {

        setMode(link.dataset.navMode);

    });

});


// ========================================
// REAL ESTATE SERVICES BUTTONS
// ========================================

$$("[data-jump-mode]").forEach(button => {

    button.addEventListener("click", () => {

        setMode(button.dataset.jumpMode);

        jumpTo("search");

        $("#query").focus({

            preventScroll: true

        });

    });

});


// ========================================
// SEARCH BY CITY
// ========================================

$$("[data-city]").forEach(button => {

    button.addEventListener("click", () => {

        resetFilters();

        $("#query").value = button.dataset.city;

        filters = readFilters();

        render();

        jumpTo("listings");

    });

});


// ========================================
// MOBILE NAVIGATION MENU
// ========================================

const menu = $("#menu-toggle");

const nav = $("#nav");


function closeMenu() {

    menu.setAttribute(

        "aria-expanded",

        "false"

    );

    menu.setAttribute(

        "aria-label",

        "Open navigation"

    );

    nav.classList.remove("open");

}


menu.addEventListener("click", () => {

    const open =

        menu.getAttribute("aria-expanded") === "true";


    if (open) {

        closeMenu();

    } else {

        menu.setAttribute(

            "aria-expanded",

            "true"

        );

        menu.setAttribute(

            "aria-label",

            "Close navigation"

        );

        nav.classList.add("open");

    }

});


// Close mobile menu when a link is selected

nav.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", closeMenu);

});


// Close mobile menu when Escape is pressed

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeMenu();

    }

});


// ========================================
// AUTOMATIC COPYRIGHT YEAR
// ========================================

$("#year").textContent = new Date().getFullYear();


// ========================================
// INITIALIZE WEBSITE
// ========================================

setMode("buy");
