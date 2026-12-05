/*
Program name: patient-form.js
Author: Rana Bitar
Date created: 10/22/2026
Date last edited: 12/04/2026
Version: 3.0
Description: JavaScript functions for Maré Skin patient registration,
including validation, Fetch API, cookies, local storage, dynamic time,
session timeout, countdown timer, and dynamic skincare content.
*/

"use strict";

document.addEventListener("DOMContentLoaded", async function () {

    const form = document.getElementById("patientForm");

    const byId = id => document.getElementById(id);

    const rememberMe = byId("rememberMe");

    const cookieName = "mareSkinFirstName";

    const storageKey = "mareSkinPatientData";

    const expirationHours = 48;

    const expirationTime = expirationHours * 60 * 60 * 1000;


    // TIME-BASED EVENT

    function updateDateTime() {

        const now = new Date();

        byId("today").textContent =
            now.toLocaleDateString() +
            " | " +
            now.toLocaleTimeString();

    }

    // Display the date and time immediately

    updateDateTime();

    // Update the clock every second

    setInterval(updateDateTime, 1000);


    // SESSION TIMEOUT AND COUNTDOWN TIMER

    // Set session duration to 10 minutes

    const sessionDuration = 10 * 60 * 1000;

    // Set the session expiration time

    let sessionEnd = Date.now() + sessionDuration;

    // Track whether the warning has appeared

    let warningShown = false;

    const countdown = byId("countdown");

    const timeoutModal = byId("timeoutModal");

    const continueSession = byId("continueSession");


    // Update the countdown timer

    function updateCountdown() {

        const timeRemaining = Math.max(
            0,
            Math.ceil((sessionEnd - Date.now()) / 1000)
        );

        const minutes = Math.floor(timeRemaining / 60);

        const seconds = timeRemaining % 60;

        // Display minutes and seconds

        countdown.textContent =
            String(minutes).padStart(2, "0") +
            ":" +
            String(seconds).padStart(2, "0");


        // Warn the user when one minute remains

        if (timeRemaining <= 60 && timeRemaining > 0) {

            countdown.classList.add("warning");

            if (!warningShown) {

                timeoutModal.hidden = false;

                warningShown = true;

            }

        }


        // Reset the form when time expires

        if (timeRemaining <= 0) {

            timeoutModal.hidden = true;

            form.reset();

            alert(
                "Your session has expired. " +
                "Your form has been cleared. " +
                "Please start again."
            );

            restartSession();

        }

    }


    // Restart the session

    function restartSession() {

        sessionEnd = Date.now() + sessionDuration;

        warningShown = false;

        timeoutModal.hidden = true;

        countdown.classList.remove("warning");

        updateCountdown();

    }


    // Allow the user to continue their session

    continueSession.addEventListener("click", function () {

        restartSession();

    });


    // DYNAMIC SKINCARE CONTENT

    const skinTips = [

        "Remember to apply sunscreen daily to protect your skin.",

        "Use a gentle facial cleanser to avoid irritating your skin.",

        "Apply moisturizer regularly to help maintain your skin barrier.",

        "Choose skincare products that are suitable for your skin type.",

        "Avoid picking at acne to reduce the risk of scarring.",

        "Remember to schedule regular skin examinations with your dermatologist.",

        "Remove your makeup before going to bed.",

        "Use a broad-spectrum sunscreen with SPF 30 or higher."

    ];

    let tipIndex = 0;


    // Change the displayed skincare tip

    function updateSkinTip() {

        byId("skinTip").textContent =
            skinTips[tipIndex];

        tipIndex++;

        // Return to the first tip after the last tip

        if (tipIndex >= skinTips.length) {

            tipIndex = 0;

        }

    }


    // Display the first tip immediately

    updateSkinTip();

    // Change the tip every 15 seconds

    setInterval(updateSkinTip, 15000);


    // DATE OF BIRTH LIMITS

    const today = new Date();

    function localDate(date) {

        return [

            date.getFullYear(),

            String(date.getMonth() + 1)
                .padStart(2, "0"),

            String(date.getDate())
                .padStart(2, "0")

        ].join("-");

    }


    const oldest = new Date(

        today.getFullYear() - 120,

        today.getMonth(),

        today.getDate()

    );

    byId("dob").min = localDate(oldest);

    byId("dob").max = localDate(today);


    // FETCH API WITH TRY AND CATCH

    async function loadStates() {

        const stateSelect = byId("state");

        try {

            const response = await fetch("states.json");

            if (!response.ok) {

                throw new Error("Unable to load state list.");

            }

            const states = await response.json();

            stateSelect.innerHTML =
                '<option value="" selected disabled>Select State</option>';

            states.forEach(function (state) {

                const option =
                    document.createElement("option");

                option.value = state.code;

                option.textContent = state.name;

                stateSelect.appendChild(option);

            });

            byId("stateError").textContent = "";

        } catch (error) {

            console.error("Fetch API error:", error);

            stateSelect.innerHTML =
                '<option value="" selected disabled>Unable to load states</option>';

            byId("stateError").textContent =
                "State list could not be loaded. Please refresh the page.";

        }

    }


    // COOKIE FUNCTIONS

    function setCookie(name, value) {

        const expires = new Date(
            Date.now() + expirationTime
        ).toUTCString();

        const secure =
            location.protocol === "https:"
            ? "; Secure"
            : "";

        document.cookie =
            name + "=" + encodeURIComponent(value) +
            "; expires=" + expires +
            "; path=/" +
            "; SameSite=Lax" +
            secure;

    }


    function getCookie(name) {

        const cookies = document.cookie.split(";");

        for (const cookie of cookies) {

            const item = cookie.trim();

            if (item.startsWith(name + "=")) {

                try {

                    return decodeURIComponent(
                        item.substring(name.length + 1)
                    );

                } catch (error) {

                    return "";

                }

            }

        }

        return "";

    }


    function deleteCookie(name) {

        const secure =
            location.protocol === "https:"
            ? "; Secure"
            : "";

        document.cookie =
            name +
            "=; Max-Age=0; path=/; SameSite=Lax" +
            secure;

    }


    // LOCAL STORAGE

    // Only basic non-medical information is saved.
    // Passwords, SSNs, health information,
    // dates of birth, and contact details are excluded.

    const storageFields = [

        "middleInitial",
        "lastName",
        "city",
        "state",
        "zip"

    ];


    function removeSavedData() {

        deleteCookie(cookieName);

        try {

            localStorage.removeItem(storageKey);

        } catch (error) {

            console.error("Local storage error:", error);

        }

    }


    function saveLocalData() {

        if (!rememberMe.checked) {

            removeSavedData();

            return;

        }

        const firstName = byId("firstName").value.trim();

        if (!/^[A-Za-z'-]{1,30}$/.test(firstName)) {

            removeSavedData();

            return;

        }


        // Save first name in the cookie

        setCookie(cookieName, firstName);


        // Save permitted fields in local storage

        const patientData = {

            firstName: firstName,

            expires: Date.now() + expirationTime

        };


        storageFields.forEach(function (id) {

            patientData[id] = byId(id).value;

        });


        try {

            localStorage.setItem(

                storageKey,

                JSON.stringify(patientData)

            );

        } catch (error) {

            console.error("Unable to save local data:", error);

            byId("rememberStatus").textContent =
                "Browser storage is unavailable.";

        }

    }


    function restoreLocalData(firstName) {

        try {

            const savedData =
                localStorage.getItem(storageKey);

            if (!savedData) {

                return;

            }

            const patientData = JSON.parse(savedData);


            // Check that saved data belongs to this user
            // and has not expired

            if (

                patientData.firstName !== firstName ||

                !patientData.expires ||

                Date.now() >= patientData.expires

            ) {

                localStorage.removeItem(storageKey);

                return;

            }


            storageFields.forEach(function (id) {

                if (typeof patientData[id] === "string") {

                    byId(id).value = patientData[id];

                }

            });


            byId("rememberStatus").textContent =
                "Your previously saved information has been restored.";

        } catch (error) {

            console.error("Unable to restore local data:", error);

        }

    }


    // DYNAMIC WELCOME MESSAGE

    function displayWelcome(firstName) {

        if (firstName) {

            byId("welcomeMessage").textContent =
                "Welcome back, " + firstName + "!";

            byId("newUserText").textContent =
                "Not " + firstName +
                "? Click here to start as a new user.";

            byId("newUserLabel").hidden = false;

        } else {

            byId("welcomeMessage").textContent =
                "Welcome, New User!";

            byId("newUserLabel").hidden = true;

            byId("newUser").checked = false;

        }

    }


    // REMEMBER ME CHECKBOX

    rememberMe.addEventListener("change", function () {

        if (rememberMe.checked) {

            saveLocalData();

            byId("rememberStatus").textContent =
                "Your basic non-medical information will be remembered for up to 48 hours.";

        } else {

            removeSavedData();

            displayWelcome("");

            byId("rememberStatus").textContent =
                "Remember Me is disabled. Previously saved information has been removed.";

        }

    });


    // NEW USER CHECKBOX

    byId("newUser").addEventListener("change", function () {

        if (this.checked) {

            // Remove previous user's saved information

            removeSavedData();

            // Clear the entire form

            form.reset();

            // Display new user greeting

            displayWelcome("");

            // Enable Remember Me by default

            rememberMe.checked = true;

            // Restart the countdown timer

            restartSession();

            byId("rememberStatus").textContent =
                "Previous user information has been removed. You may now start a new form.";

        }

    });


    // ALL FIELDS TO VALIDATE

    const ids = [

        "firstName",
        "middleInitial",
        "lastName",
        "dob",
        "ssn",
        "address1",
        "address2",
        "city",
        "state",
        "zip",
        "email",
        "phone",
        "symptoms",
        "visitReason",
        "gender",
        "vaccinated",
        "insurance",
        "healthRating",
        "userID",
        "password",
        "confirmPassword"

    ];


    const touched = new Set();

    let submitReady = false;

    const submit = byId("submitBtn");

    const status = byId("formStatus");


    // VALIDATION RULES FOR EACH FIELD

    function messageFor(id) {

        const val = byId(id)?.value ?? "";

        const value = val.trim();

        function required(name) {

            return name + " is required.";

        }


        switch (id) {


            // FIRST AND LAST NAME

            case "firstName":
            case "lastName":

                if (!value) {

                    return required(

                        id === "firstName"
                        ? "First name"
                        : "Last name"

                    );

                }

                if (!/^[A-Za-z'-]{1,30}$/.test(value)) {

                    return "Use 1 to 30 letters, apostrophes, or hyphens only.";

                }

                return "";


            // MIDDLE INITIAL

            case "middleInitial":

                if (value && !/^[A-Za-z]$/.test(value)) {

                    return "Enter one letter only, or leave blank.";

                }

                return "";


            // DATE OF BIRTH

            case "dob":

                if (!value) {

                    return required("Date of birth");

                }

                if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {

                    return "Choose a valid date.";

                }

                const [year, month, day] =
                    value.split("-").map(Number);

                const date = new Date(year, month - 1, day);

                if (

                    date.getFullYear() !== year ||

                    date.getMonth() !== month - 1 ||

                    date.getDate() !== day

                ) {

                    return "Enter a real calendar date.";

                }

                if (

                    date > new Date(

                        today.getFullYear(),

                        today.getMonth(),

                        today.getDate()

                    )

                ) {

                    return "Date of birth cannot be in the future.";

                }

                if (date < oldest) {

                    return "Date of birth cannot be more than 120 years ago.";

                }

                return "";


            // SOCIAL SECURITY NUMBER (OPTIONAL)

            case "ssn":

                if (

                    value &&

                    !/^\d{3}-\d{2}-\d{4}$/.test(value)

                ) {

                    return "Enter exactly 9 digits (000-00-0000), or leave blank.";

                }

                return "";


            // ADDRESS

            case "address1":
            case "address2":

                if (!value && id === "address1") {

                    return required("Address line 1");

                }

                if (!value) {

                    return "";

                }

                if (

                    value.length < 2 ||

                    value.length > 30 ||

                    !/^[A-Za-z0-9 .,'#\/-]+$/.test(value)

                ) {

                    return "Use 2 to 30 valid address characters.";

                }

                return "";


            // CITY

            case "city":

                if (!value) {

                    return required("City");

                }

                if (!/^[A-Za-z .'-]{2,30}$/.test(value)) {

                    return "Use 2 to 30 letters, spaces, apostrophes, or hyphens.";

                }

                return "";


            // STATE

            case "state":

                if (

                    !value ||

                    !Array.from(byId("state").options).some(

                        option =>
                            option.value === value &&
                            value !== ""

                    )

                ) {

                    return "Please select a state, DC, or PR.";

                }

                return "";


            // ZIP CODE

            case "zip":

                if (!value) {

                    return required("ZIP code");

                }

                if (!/^\d{5}$/.test(value)) {

                    return "ZIP code must contain exactly 5 digits.";

                }

                return "";


            // EMAIL

            case "email":

                if (!value) {

                    return required("Email address");

                }

                if (

                    !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(value) ||

                    value.length > 254

                ) {

                    return "Enter a valid email in the format name@domain.tld.";

                }

                return "";


            // PHONE NUMBER

            case "phone":

                if (!value) {

                    return required("Phone number");

                }

                if (!/^\d{3}-\d{3}-\d{4}$/.test(value)) {

                    return "Enter 10 digits in the format 000-000-0000.";

                }

                return "";


            // SYMPTOMS

            case "symptoms":

                if (!value) {

                    return "";

                }

                if (

                    value.length > 500 ||

                    /[<>]/.test(value) ||

                    /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value)

                ) {

                    return "Use up to 500 normal text characters without HTML tags.";

                }

                return "";


            // CHECKBOXES AND RADIO BUTTONS

            case "visitReason":
            case "gender":
            case "vaccinated":
            case "insurance":

                const selected = Array.from(

                    form.querySelectorAll(
                        `[name="${id}"]:checked`
                    )

                );

                const options = Array.from(

                    form.querySelectorAll(
                        `[name="${id}"]`
                    )

                );

                if (

                    selected.some(
                        item => !options.includes(item)
                    )

                ) {

                    return "Please select an available option.";

                }

                return "";


            // HEALTH RATING SLIDER

            case "healthRating":

                if (

                    /^\d+$/.test(value) &&

                    Number(value) >= 0 &&

                    Number(value) <= 10 &&

                    Number.isInteger(Number(value))

                ) {

                    return "";

                }

                return "Choose a whole number between 0 and 10.";


            // USER ID

            case "userID":

                if (!value) {

                    return required("User ID");

                }

                if (

                    value.length < 5 ||

                    value.length > 20

                ) {

                    return "User ID must contain 5 to 20 characters.";

                }

                if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(value)) {

                    return "Start with a letter. Only letters, numbers, underscores, and dashes are allowed.";

                }

                return "";


            // PASSWORD

            case "password":

                if (!val) {

                    return required("Password");

                }

                if (val.length < 8 || val.length > 30) {

                    return "Password must contain 8 to 30 characters.";

                }

                if (

                    !/[A-Z]/.test(val) ||

                    !/[a-z]/.test(val) ||

                    !/[0-9]/.test(val)

                ) {

                    return "Include an uppercase letter, lowercase letter, and number.";

                }

                if (!/[!@#%^&*()_+=.,`~<>/\\-]/.test(val)) {

                    return "Include at least one special character.";

                }

                if (!/^[A-Za-z0-9!@#%^&*()_+=.,`~<>/\\-]+$/.test(val)) {

                    return "Spaces, quotes, or unsupported characters are not allowed.";

                }

                if (

                    val.toLowerCase() ===

                    byId("userID").value.trim().toLowerCase()

                ) {

                    return "Password cannot be the same as your User ID.";

                }

                return "";


            // CONFIRM PASSWORD

            case "confirmPassword":

                if (!val) {

                    return required("Password confirmation");

                }

                if (val !== byId("password").value) {

                    return "Passwords do not match.";

                }

                return "";


            default:

                return "";

        }

    }


    // DISPLAY ERROR MESSAGES

    function showValidation(id) {

        const message = messageFor(id);

        byId(id + "Error").textContent = message;

        const field = byId(id);

        if (field) {

            field.setAttribute(

                "aria-invalid",

                message ? "true" : "false"

            );

        }

        return message === "";

    }


    // HIDE SUBMIT WHEN DATA CHANGES

    function invalidateApproval() {

        if (!submitReady) {

            return;

        }

        submitReady = false;

        submit.hidden = true;

        submit.disabled = true;

        status.textContent =
            "Information changed. Click Validate again before submitting.";

        status.className = "";

    }


    // AUTOMATIC NUMBER FORMATTING

    function formatDigits(id, chunks, limit) {

        const field = byId(id);

        const digits = field.value

            .replace(/\D/g, "")

            .slice(0, limit);

        let cursor = 0;

        let formatted = "";


        for (const size of chunks) {

            const portion =
                digits.slice(cursor, cursor + size);

            if (!portion) {

                break;

            }

            if (formatted) {

                formatted += "-";

            }

            formatted += portion;

            cursor += size;

        }

        field.value = formatted;

    }


    // LIVE VALIDATION

    const fieldIds = ids.filter(id => byId(id));


    for (const id of fieldIds) {

        const field = byId(id);


        function checkLive() {

            invalidateApproval();

            touched.add(id);


            // Force email and User ID to lowercase

            if (id === "email" || id === "userID") {

                field.value = field.value.toLowerCase();

            }


            // Automatically format Social Security Number

            if (id === "ssn") {

                formatDigits("ssn", [3, 2, 4], 9);

            }


            // Automatically format phone number

            if (id === "phone") {

                formatDigits("phone", [3, 3, 4], 10);

            }


            // Restrict ZIP code to numbers

            if (id === "zip") {

                field.value = field.value
                    .replace(/\D/g, "")
                    .slice(0, 5);

            }


            // Update slider value

            if (id === "healthRating") {

                byId("ratingValue").textContent =
                    field.value;

            }


            // Validate current field

            showValidation(id);


            // Recheck password if User ID changes

            if (

                id === "userID" &&

                touched.has("password")

            ) {

                showValidation("password");

            }


            // Recheck password confirmation

            if (

                id === "password" &&

                touched.has("confirmPassword")

            ) {

                showValidation("confirmPassword");

            }

        }


        // Validate while typing

        field.addEventListener("input", checkLive);


        // Validate and save when a field changes

        field.addEventListener("change", function () {

            checkLive();

            if (

                id === "firstName" ||

                storageFields.includes(id)

            ) {

                saveLocalData();

            }

        });


        // Validate and save when leaving a field

        field.addEventListener("blur", function () {

            touched.add(id);

            showValidation(id);

            if (

                id === "firstName" ||

                storageFields.includes(id)

            ) {

                saveLocalData();

            }

        });

    }


    // CHECKBOX AND RADIO VALIDATION

    for (const name of [

        "visitReason",
        "gender",
        "vaccinated",
        "insurance"

    ]) {

        const options = form.querySelectorAll(

            `[name="${name}"]`

        );


        for (const item of options) {

            item.addEventListener("change", function () {

                invalidateApproval();

                touched.add(name);

                showValidation(name);

            });

        }

    }


    // VALIDATE ENTIRE FORM

    function validateAll() {

        let errorCount = 0;

        let firstBad = null;


        // Check every field

        for (const id of ids) {

            touched.add(id);

            if (!showValidation(id)) {

                errorCount++;

                if (!firstBad) {

                    firstBad =

                        byId(id) ||

                        form.querySelector(
                            `[name="${id}"]`
                        );

                }

            }

        }


        // Only allow Submit when there are no errors

        submitReady = errorCount === 0;

        submit.disabled = !submitReady;

        submit.hidden = !submitReady;

        status.className =
            submitReady ? "success" : "error";


        if (submitReady) {

            status.textContent =
                "All fields passed JavaScript validation. You can now click Submit.";

        } else {

            status.textContent =

                errorCount +

                " field(s) need attention. Please correct the errors and click Validate again.";

        }


        if (firstBad) {

            firstBad.focus();

        }


        if (rememberMe.checked) {

            saveLocalData();

        }

        return submitReady;

    }


    // VALIDATE BUTTON

    byId("validateBtn").addEventListener(

        "click",

        validateAll

    );


    // SUBMIT BUTTON

    form.addEventListener("submit", function (event) {

        event.preventDefault();


        // Validate again before submitting

        if (!validateAll()) {

            return;

        }


        // Save or remove remembered information

        if (rememberMe.checked) {

            saveLocalData();

        } else {

            removeSavedData();

        }


        // Open thank-you page

        window.location.assign("thankyou.html");

    });


    // RESET BUTTON

    form.addEventListener("reset", function () {

        // Immediately disable the Submit button

        submitReady = false;

        submit.hidden = true;

        submit.disabled = true;


        // Remove previously saved information

        removeSavedData();

        displayWelcome("");


        // Restart the countdown timer

        restartSession();


        setTimeout(function () {

            touched.clear();


            // Reset slider display

            byId("ratingValue").textContent =
                byId("healthRating").value;


            // Remove all validation errors

            ids.forEach(function (id) {

                byId(id + "Error").textContent = "";

                const field = byId(id);

                if (field) {

                    field.removeAttribute("aria-invalid");

                }

            });


            status.className = "";

            status.textContent =
                "Complete the form, then click Validate.";

            byId("rememberStatus").textContent =
                "The form and previously saved information have been cleared.";

        }, 0);

    });


    // INITIALIZE PAGE AND RETURNING USER

    // Load states before restoring saved information

    await loadStates();


    // Check whether a first-name cookie exists

    const savedFirstName = getCookie(cookieName);


    if (/^[A-Za-z'-]{1,30}$/.test(savedFirstName)) {

        displayWelcome(savedFirstName);

        byId("firstName").value = savedFirstName;

        rememberMe.checked = true;


        // Confirm returning user's identity

        const sameUser = window.confirm(

            "Welcome back, " + savedFirstName + "!\n\n" +

            "Are you " + savedFirstName + "?\n\n" +

            "Click OK to restore your saved information.\n" +

            "Click Cancel to start as a new user."

        );


        if (sameUser) {

            restoreLocalData(savedFirstName);

        } else {

            removeSavedData();

            form.reset();

            displayWelcome("");

        }

    } else {

        removeSavedData();

        displayWelcome("");

    }


    // START SESSION COUNTDOWN TIMER

    // Start the timer after the page has finished loading
    // and the returning user has been identified

    restartSession();

    // Update the countdown every second

    setInterval(updateCountdown, 1000);

});
