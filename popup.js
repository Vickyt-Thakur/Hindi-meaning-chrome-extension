let toggleBtn = document.querySelector("#toggleBtn");
let statusText = document.querySelector("#statusText");


chrome.storage.local.get(["extensionEnabled"], (result) => {

    let enabled = result.extensionEnabled ?? true;

    updateUI(enabled);

});



toggleBtn.addEventListener("click", () => {

    chrome.storage.local.get(["extensionEnabled"], (result) => {

        let currentStatus = result.extensionEnabled ?? true;

        let newStatus = !currentStatus;

        chrome.storage.local.set({
            extensionEnabled: newStatus
        });

        updateUI(newStatus);

    });

});


function updateUI(enabled) {

    if (enabled) {

        statusText.innerText = "Extension Active";
        toggleBtn.innerText = "Turn Off";

    } else {

        statusText.innerText = "Extension Disabled";
        toggleBtn.innerText = "Turn On";

    }

}