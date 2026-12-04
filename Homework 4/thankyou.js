/*
Program name: thankyou.js
Author: Rana Bitar
Date created: 12/03/2026
Date last edited: 12/03/2026
Version: 1.0
Description: Displays the current date and time on the thank-you page.
*/

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    function updateDateTime() {

        const now = new Date();

        document.getElementById("today").textContent =

            now.toLocaleDateString() +

            " | " +

            now.toLocaleTimeString();

    }

    // Display date and time immediately

    updateDateTime();

    // Update every second

    setInterval(updateDateTime, 1000);

});
