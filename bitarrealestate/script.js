/* ========================================
   BITAR REAL ESTATE CONSULTANTS
   MAIN JAVASCRIPT FILE
   ======================================== */

"use strict";


// ========================================
// SELECT HTML ELEMENTS
// ========================================

const $ = selector => document.querySelector(selector);

const $$ = selector => [
    ...document.querySelectorAll(selector)
];

const form = $("#search-form");
const price = $("#price");
const priceValue = $("#price-value");
const grid = $("#property-grid");
const count = $("#results-count");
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
// MAXIMUM PRICE SLIDER OPTIONS
// ========================================

// The slider uses realistic housing prices.
// Null represents no maximum price.

const priceOptions = {

    buy: [

        100000,
        150000,
        200000,
        250000,
        300000,
        350000,
        400000,
        450000,
        500000,
        550000,
        600000,
        650000,
        700000,
        750000,
        800000,
        900000,
        1000000,
        1250000,
        1500000,
        2000000,
        2500000,
        3000000,
        4000000,
        5000000,
        7500000,
        10000000,
        null

    ],

    rent: [

        500,
        750,
        1000,
        1250,
        1500,
        1750,
        2000,
        2250,
        2500,
        2750,
        3000,
        3500,
        4000,
        4500,
        5000,
        6000,
        7500,
        10000,
        15000,
        20000,
        null

    ]

};


// ========================================
// OMAR'S HAR LISTING LINKS
// ========================================

const harAgent = {

    buy: "https://www.har.com/realestatepro/forsale-by-agent/SOMAR",

    rent: "https://www.har.com/realestatepro/rent-by-agent/somar"

};


// ========================================
// DEFAULT SETTINGS
// ========================================

// The main HAR search and featured property
// tabs operate independently.

let searchMode = "buy";

let listingMode = "buy";

const selectedPrice = {

    buy: null,
    rent: null

};


// ========================================
// UPDATE MAXIMUM PRICE DISPLAY
// ========================================

function updatePrice() {

    const values = priceOptions[searchMode];

    const index = Number(price.value);

    const amount = values[index] ?? null;

    selectedPrice[searchMode] = amount;


    // Format selected price as dollar amount

    const display = amount === null

        ? "Any price"

        : currencies.format(amount) +
          (searchMode === "rent" ? "/mo" : "");


    // Update the visible amount

    priceValue.textContent = display;


    // Accessibility label

    price.setAttribute(

        "aria-valuetext",
        display

    );


    // Update the colored portion of the slider

    price.style.setProperty(

        "--progress",

        (index / (values.length - 1) * 100) + "%"

    );

}


// ========================================
// CONFIGURE BUY OR RENT PRICE SLIDER
// ========================================

function configureSlider() {

    const values = priceOptions[searchMode];

    price.min = "0";

    price.max = String(values.length - 1);

    price.step = "1";


    const index = values.indexOf(

        selectedPrice[searchMode]

    );


    price.value = String(

        index < 0

            ? values.length - 1

            : index

    );

    updatePrice();

}


// Update the price continuously as the user
// moves the slider.

price.addEventListener("input", updatePrice);

price.addEventListener("change", updatePrice);


// ========================================
// BUILD A DIRECT HAR SEARCH URL
// ========================================

const HAR_ORIGIN = "https://www.har.com";


// These parameters are based on publicly available
// HAR search links. Confirm filter behavior in your
// browser before publishing the website.

function buildHarUrl(mode, criteria = {}) {

    const buying = mode === "buy";

    const query = (criteria.query || "").trim();

    const normalized = query

        .replace(/,\s*(TX|Texas)$/i, "")

        .trim();


    // Detect a five-digit ZIP code

    const zip = /^\d{5}$/.test(normalized)

        ? normalized

        : null;


    // Choose the correct HAR search page

    const path = zip

        ? (

            buying

                ? "/zipcode_" + zip +
                  "/realestate/for_sale"

                : "/houses-for-rent-" + zip

        )

        : "/search/dosearch";


    const url = new URL(path, HAR_ORIGIN);


    // Buy or rent search

    url.searchParams.set(

        "for_sale",

        buying ? "1" : "0"

    );


    // Display listing results in list format

    url.searchParams.set("view", "list");



    // ========================================
    // LOCATION, ADDRESS OR MLS SEARCH
    // ========================================

    if (query && !zip) {

        // MLS number

        if (/^(?:MLS\s*#?\s*)?\d{6,12}$/i.test(normalized)) {

            url.searchParams.set(

                "mls_number",

                normalized.replace(

                    /^MLS\s*#?\s*/i,

                    ""

                )

            );

        }

        // Street address

        else if (/\d/.test(normalized)) {

            url.searchParams.set(

                "address",

                query

            );

        }

        // Fort Bend County

        else if (/^fort bend(?: county)?$/i.test(normalized)) {

            url.searchParams.set(

                "fips_code",

                "48157"

            );

        }

        // Harris County

        else if (/^harris county$/i.test(normalized)) {

            url.searchParams.set(

                "fips_code",

                "48201"

            );

        }

        // City

        else {

            url.searchParams.set(

                "city",

                normalized

            );

        }

    }



    // ========================================
    // MAXIMUM PRICE FILTER
    // ========================================

    if (criteria.maxPrice != null) {

        url.searchParams.set(

            buying

                ? "listing_price_max"

                : "lease_price_max",

            String(criteria.maxPrice)

        );

    }



    // ========================================
    // BEDROOM FILTER
    // ========================================

    if (criteria.beds) {

        url.searchParams.set(

            "bedroom_min",

            String(criteria.beds)

        );

    }



    // ========================================
    // BATHROOM FILTER
    // ========================================

    if (criteria.baths) {

        url.searchParams.set(

            "full_bath_min",

            String(criteria.baths)

        );

    }



    // ========================================
    // PROPERTY TYPE FILTER
    // ========================================

    if (buying) {

        const propertyClasses = {

            house: "1",

            townhouse: "2",

            acreage: "5"

        };


        if (propertyClasses[criteria.type]) {

            url.searchParams.set(

                "property_class_id",

                propertyClasses[criteria.type]

            );

        }

    }

    else {

        const rentalTypes = {

            house: "SGL",

            townhouse: "THC"

        };


        if (rentalTypes[criteria.type]) {

            url.searchParams.set(

                "prop_type",

                rentalTypes[criteria.type]

            );

        }

    }


    return url.href;

}


// ========================================
// READ SEARCH FILTERS
// ========================================

function readFilters() {

    return {

        query: $("#query").value.trim(),

        maxPrice: selectedPrice[searchMode],

        beds: $("#beds").value,

        baths: $("#baths").value,

        type: $("#type").value

    };

}


// ========================================
// OPEN HAR SEARCH RESULTS
// ========================================

function openHar(criteria) {

    const searchUrl = buildHarUrl(

        searchMode,

        criteria

    );


    window.open(

        searchUrl,

        "_blank",

        "noopener,noreferrer"

    );

}


// ========================================
// SEARCH FORM SUBMISSION
// ========================================

form.addEventListener("submit", event => {

    event.preventDefault();

    openHar(readFilters());

});


// ========================================
// UPDATE ACTIVE TAB STYLING
// ========================================

function updateTabs(selector, mode) {

    $$(selector).forEach(button => {

        const active = button.dataset.mode === mode;


        button.classList.toggle(

            "active",

            active

        );


        button.setAttribute(

            "aria-pressed",

            String(active)

        );

    });

}


// ========================================
// SWITCH BETWEEN BUY AND RENT
// ========================================

function setSearchMode(mode) {

    searchMode = mode;


    // Change active search tab

    updateTabs(

        ".tab[data-mode]",

        searchMode

    );


    // Adjust price slider for buying or renting

    configureSlider();


    // Disable acreage option for rental search

    const acreage = $(

        "#type option[value='acreage']"

    );

    acreage.disabled = searchMode === "rent";

    acreage.hidden = searchMode === "rent";


    if (

        searchMode === "rent" &&

        $("#type").value === "acreage"

    ) {

        $("#type").value = "";

    }


    // Update unfiltered HAR link

    fullSearch.href = buildHarUrl(searchMode);


    // Update search button text

    $(".search-button").textContent =

        searchMode === "buy"

            ? "Search homes"

            : "Search rentals";

}


// Buy and Rent buttons on main search bar

$$(".tab[data-mode]").forEach(button => {

    button.addEventListener("click", () => {

        setSearchMode(button.dataset.mode);

    });

});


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
// CREATE FEATURED PROPERTY CARDS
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



    // Bedrooms, bathrooms and square footage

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



    // Link to full property listing on HAR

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
// DISPLAY OMAR'S FEATURED PROPERTIES
// ========================================

// This section remains independent from the
// main property search.

function renderFeatured() {

    const results = (window.properties || []).filter(

        property => property.mode === listingMode

    );


    // Remove previous cards

    grid.replaceChildren();


    // Display number of featured properties

    count.textContent = results.length +

        (

            results.length === 1

                ? " featured property"

                : " featured properties"

        );



    // Display a message if featured properties
    // are unavailable.

    if (!results.length) {

        const empty = makeElement(

            "div",

            "empty"

        );


        empty.append(

            makeElement(

                "h3",

                "",

                "No featured properties to display."

            ),

            makeElement(

                "p",

                "",

                "Browse current listings on HAR."

            )

        );


        const link = makeElement(

            "a",

            "button outline",

            "Search all on HAR"

        );


        link.href = buildHarUrl(listingMode);

        link.target = "_blank";

        link.rel = "noopener";


        empty.append(link);

        grid.append(empty);


        return;

    }



    // Display each featured property

    results.forEach(property => {

        grid.append(

            makePropertyCard(property)

        );

    });

}


// ========================================
// FEATURED PROPERTY BUY / RENT TABS
// ========================================

function setListingMode(mode) {

    listingMode = mode;


    updateTabs(

        ".listing-tab[data-mode]",

        listingMode

    );


    agentLists.href = harAgent[listingMode];


    agentLists.textContent =

        listingMode === "buy"

            ? "View all Omar's listings"

            : "View all Omar's rentals";


    renderFeatured();

}


$$(".listing-tab[data-mode]").forEach(button => {

    button.addEventListener("click", () => {

        setListingMode(button.dataset.mode);

    });

});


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
// NAVIGATION BAR SEARCH LINKS
// ========================================

$(".nav-search").addEventListener("click", () => {

    setSearchMode("buy");

});


$$("[data-nav-mode]").forEach(link => {

    link.addEventListener("click", () => {

        setSearchMode(link.dataset.navMode);

    });

});


// ========================================
// REAL ESTATE SERVICES BUTTONS
// ========================================

$$("[data-jump-mode]").forEach(button => {

    button.addEventListener("click", () => {

        setSearchMode(button.dataset.jumpMode);

        jumpTo("search");

        $("#query").focus({

            preventScroll: true

        });

    });

});


// ========================================
// SERVICE AREA BUTTONS
// ========================================

// These buttons open HAR directly rather than
// filtering Omar's personal listings.

$$("[data-city]").forEach(button => {

    button.addEventListener("click", () => {

        openHar({

            query: button.dataset.city

        });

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

    }

    else {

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


// Close mobile menu when a link is selected.

nav.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", closeMenu);

});


// Close mobile menu when Escape is pressed.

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

setSearchMode("buy");

setListingMode("buy");
