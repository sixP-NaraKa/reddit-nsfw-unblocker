unblock();

/**
 * On further page navigation, in some cases needed, in others not:
 *  - when navigating from a /r/subreddit to a post, the content is loaded dynamically (and vice versa) -> extension "content_scripts" is not executed
 *  - when jumping from a post to a recommended post, then a page load is executed
 */
var observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
        if (mutation.target.nodeName.toLowerCase() === "shreddit-app") {
            unblock();
        }
    });
});

observer.observe(document.querySelector("shreddit-app"), {
    childList: true,
});

function unblock() {
    /**
     * This blur element is dynamically added when navigating into a post or from a post to the subreddit.
     * This element is not added when navigating to recommended posts.
     * Just in case, always locate it and remove it.
     */
    document.querySelector("div[style*='blur(4px)']")?.remove();

    /**
     * Remove new element(s). These have now a dynamic ID attached, so we can't go with direct access.
     * On desktop the suffix "_desktop" is attached to this ID.
     * We search for the generic base so it removes all elements regardless of the device type.
     */
    document.querySelectorAll("div[id*='configured-xpromo-blocking_xpromo_nsfw_blocking']")?.forEach(element => element?.remove());

    /**
     * Possibly outdated:
     * New elements to also remove.
     * As the IDs of the elements suggest, this seems to be desktop only.
     * On mobile/smaller screens these elements are not present.
     */
    document.getElementById("nsfw-qr-dialog")?.remove();
    document.getElementById("blocking-modal")?.remove();
    document.getElementById("nsfw-desktop-auth-blocking-modal-overlay-element")?.remove();
    document.getElementById("nsfw-desktop-auth-blocking-modal-dialog")?.remove();
    document.getElementById("nsfw-desktop-auth-blocking-modal")?.remove();

    /**
     * On navigating into a post or from a post into a cross-post,
     * wait a minimum amount before trying to delete the post overlay prompt,
     * because at first the element we are looking for does not seem to be loaded/present yet
     */
    setTimeout(() => {
        var blockingContainers = document.getElementsByTagName("xpromo-nsfw-blocking-container");
        for (var container of blockingContainers) {
            container?.shadowRoot.children[1]?.remove();
        }
    }, 1);    
    
    document.body.style = "";
    document.body.classList.remove("rpl-scroll-lock");

    /**
     * Remove the "untagged blocking" modal, that warns that the content is not reviewed
     * and it prompts the user to use the Reddit app or go to the home page.
     * This popup seems to only appear on smaller screen sizes, e.g. on mobile.
     * This can be replicated by using the browsers devtools and emulating a mobile device.
     */
    if (document.documentElement.getAttribute("device") === "mobile") {
        document.querySelector("div[id*='configured-xpromo-unrated_block']")?.remove();
    }
}
