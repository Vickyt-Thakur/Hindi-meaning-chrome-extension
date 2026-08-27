let style = document.createElement("style");

style.textContent = `
.hindi-meaning-popup {
    position: fixed;

    z-index: 2147483647;

    min-width: 170px;
    max-width: 300px;

    padding: 14px 17px;

    background: linear-gradient(135deg, #ffffff, #f5f3ff);

    color: #1f2937;

    border: 1px solid #ddd6fe;

    border-radius: 14px;

    box-shadow:
        0 10px 30px rgba(79, 70, 229, 0.18),
        0 3px 8px rgba(0, 0, 0, 0.08);

    font-family: Arial, sans-serif;

    animation: hindiPopupShow 0.18s ease-out;

    backdrop-filter: blur(8px);
}

.popup-word {
    font-size: 17px;

    font-weight: 700;

    color: #4f46e5;

    word-break: break-word;
}

.popup-divider {
    height: 2px;

    width: 35px;

    background: linear-gradient(
        90deg,
        #4f46e5,
        #9333ea
    );

    border-radius: 5px;

    margin: 8px 0;
}

.popup-meaning {
    font-size: 17px;

    font-weight: 600;

    line-height: 1.5;

    color: #111827;

    word-break: break-word;
}

@keyframes hindiPopupShow {

    from {
        opacity: 0;
        transform: translateY(6px) scale(0.96);
    }

    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }

}
`;

document.head.appendChild(style);



let popup = null;

document.addEventListener("mouseup", async () => {

    let result = await chrome.storage.local.get(["extensionEnabled"]);

    let enabled = result.extensionEnabled ?? true;

    if (!enabled) {
        return;
    }

    let selectedText = window.getSelection().toString().trim();
    if (!selectedText) {
        return;
    }

    showPopup(selectedText, "Loading...");

    try {

        let response = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(selectedText)}&langpair=en|hi`
        );

        if (!response.ok) {
            throw new Error("API request failed");
        }

        let data = await response.json();

        let meaning = data.responseData.translatedText;

        showPopup(selectedText, meaning);

    } catch (error) {

        console.log("Error:", error);

        showPopup(selectedText, "Meaning not found ❌");

    }

});

function showPopup(word, meaning) {

    if (popup) {
        popup.remove();
    }

    popup = document.createElement("div");

    popup.className = "hindi-meaning-popup";

    popup.innerHTML = `
        <div class="popup-word">${word}</div>
        <div class="popup-divider"></div>
        <div class="popup-meaning">${meaning}</div>
    `;

    document.body.appendChild(popup);

    let selection = window.getSelection();

    if (selection.rangeCount > 0) {

        let range = selection.getRangeAt(0);
        let rect = range.getBoundingClientRect();

        let popupRect = popup.getBoundingClientRect();

        
        let left = rect.left + (rect.width / 2) - (popupRect.width / 2);

        let top = rect.bottom + 12;

        
        if (left < 10) {
            left = 10;
        }

        
        if (left + popupRect.width > window.innerWidth - 10) {
            left = window.innerWidth - popupRect.width - 10;
        }

        if (top + popupRect.height > window.innerHeight - 10) {
            top = rect.top - popupRect.height - 12;
        }

        if (top < 10) {
            top = 10;
        }

        popup.style.left = `${left}px`;
        popup.style.top = `${top}px`;
    }
}

document.addEventListener("mousedown", (event) => {

    if (popup && !popup.contains(event.target)) {

        popup.remove();
        popup = null;

    }

});