
const composerForm = document.querySelector("#composer-form");
const concernText = document.querySelector("#concern-text");
const concernPhoto = document.querySelector("#concern-photo");
const newPosts = document.querySelector("#new-posts");
const samplePost = document.querySelector("#concern-sample");
let postSequence = 0;

composerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = concernText.value.trim();
    if (!text) return;

    const post = samplePost.cloneNode(true);
    post.id = `concern-${Date.now()}-${++postSequence}`;
    post.querySelector(".meta").textContent = "Posted just now · Community concern";
    post.querySelector(".post-text").textContent = text;
    post.querySelectorAll(".count").forEach((count) => count.textContent = "0");
    post.querySelector(".cm").hidden = true;
    post.querySelector(".cl").replaceChildren();
    post.querySelector(".msg").textContent = "";
    post.querySelector('[data-action="react"]').setAttribute("aria-pressed", "false");
    post.querySelector('[data-action="comment"]').setAttribute("aria-expanded", "false");

    const image = post.querySelector("#image");
    image.removeAttribute("id");
    image.className = "image";
    image.replaceChildren();

    if (concernPhoto.files.length > 0) {
        const uploadedImage = document.createElement("img");
        uploadedImage.src = URL.createObjectURL(concernPhoto.files[0]);
        uploadedImage.alt = "Uploaded concern";
        image.appendChild(uploadedImage);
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

    switch (button.dataset.action) {
        case "react": {
            const hasReacted = button.getAttribute("aria-pressed") === "true";
            button.setAttribute("aria-pressed", String(!hasReacted));
            count.textContent = String(Number(count.textContent) + (hasReacted ? -1 : 1));
            status.textContent = hasReacted ? "Reaction removed." : "You reacted to this concern.";
            break;
        }
        case "comment": {
            const comments = post.querySelector(".cm");
            const isOpening = comments.hidden;
            comments.hidden = !isOpening;
            button.setAttribute("aria-expanded", String(isOpening));
            if (isOpening) comments.querySelector("textarea").focus();
            break;
        }
        case "share": {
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
            break;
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
