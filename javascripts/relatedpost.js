
const composerForm = document.querySelector("#composer-form");
const concernText = document.querySelector("#concern-text");
const concernPhoto = document.querySelector("#concern-photo");
const newPosts = document.querySelector("#new-posts");
const samplePost = document.querySelector("#concern-sample");
let postSequence = 0;

composerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const post = samplePost.cloneNode(true);
    post.id = `concern-${Date.now()}-${++postSequence}`;
    post.querySelector(".meta").textContent = "Posted just now · Community concern";
    post.querySelector(".post-text").textContent = concernText.value.trim();

    post.querySelectorAll(".count").forEach((count) => {
        count.textContent = "0";
    });

    const comments = post.querySelector(".cm");
    comments.hidden = true;
    comments.querySelector(".cl").replaceChildren();
    comments.querySelector(".msg").textContent = "";

    const imageContainer = post.querySelector("#image");
    imageContainer.removeAttribute("id");
    imageContainer.className = "image";
    imageContainer.replaceChildren();

    const reactionButton = post.querySelector('[data-action="react"]');
    reactionButton.setAttribute("aria-pressed", "false");

    const commentButton = post.querySelector('[data-action="comment"]');
    commentButton.setAttribute("aria-expanded", "false");

    post.querySelectorAll(".int-action").forEach((button) => {
        button.disabled = false;
    });

    if (concernPhoto.files.length > 0) {
        const image = document.createElement("img");
        image.src = URL.createObjectURL(concernPhoto.files[0]);
        image.alt = "Uploaded concern";
        imageContainer.appendChild(image);
    }

    newPosts.prepend(post);
    composerForm.reset();
});

document.addEventListener("click", async (event) => {
    const button = event.target.closest(".int-action");
    if (!button) {
        return;
    }

    const post = button.closest(".content");
    const status = post.querySelector(".msg");
    const count = button.querySelector(".count");

    if (button.dataset.action === "react") {
        const hasReacted = button.getAttribute("aria-pressed") === "true";
        button.setAttribute("aria-pressed", String(!hasReacted));
        count.textContent = String(Number(count.textContent) + (hasReacted ? -1 : 1));
        status.textContent = hasReacted ? "Reaction removed." : "You reacted to this concern.";
        return;
    }

    if (button.dataset.action === "comment") {
        const comments = post.querySelector(".cm");
        const isOpening = comments.hidden;
        comments.hidden = !isOpening;
        button.setAttribute("aria-expanded", String(isOpening));
        if (isOpening) {
            comments.querySelector("textarea").focus();
        }
        return;
    }

    if (button.dataset.action === "share") {
        button.disabled = true;
        try {
            const postUrl = new URL(window.location.href);
            postUrl.hash = post.id;
            await copyToClipboard(postUrl.href);
            count.textContent = String(Number(count.textContent) + 1);
            status.textContent = "Concern link copied.";
        } catch {
            status.textContent = "Could not copy the link. Check your browser clipboard permissions.";
        } finally {
            button.disabled = false;
        }
    }
});

document.addEventListener("submit", (event) => {
    if (!event.target.matches(".cf")) {
        return;
    }

    event.preventDefault();
    const form = event.target;
    const post = form.closest(".content");
    const textarea = form.querySelector("textarea");
    const comment = textarea.value.trim();
    if (!comment) {
        textarea.value = "";
        textarea.focus();
        return;
    }

    const item = document.createElement("li");
    item.className = "ci";
    item.innerHTML = `
        <img class="cava" src="../images/navigation/account.jpg" alt="">
        <div class="cbody">
            <strong class="cby">Earl James Manhinamon</strong>
            <p class="ctext"></p>
        </div>
    `;
    item.querySelector(".ctext").textContent = comment;
    post.querySelector(".cl").appendChild(item);

    const count = post.querySelector('[data-action="comment"] .count');
    count.textContent = String(Number(count.textContent) + 1);
    post.querySelector(".msg").textContent = "Comment added.";
    form.reset();
});

async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }

    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    const copied = document.execCommand("copy");
    input.remove();

    if (!copied) {
        throw new Error("Clipboard copy failed.");
    }
}