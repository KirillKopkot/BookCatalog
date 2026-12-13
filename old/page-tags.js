const allTags = document.querySelectorAll("body *");

allTags.forEach(function (el, i) {
    let ownText = "";
    el.childNodes.forEach(function (node) {
        if (node.nodeType === Node.TEXT_NODE) {
            ownText += node.textContent;
        }
    });
    ownText = ownText.trim();

    console.log((i + 1) + ". <" + el.tagName.toLowerCase() + ">", ownText || "(no text contain)");
});